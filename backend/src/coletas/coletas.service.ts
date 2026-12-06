import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CriarColetaDto } from './dto/criar-coleta.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ConcluirColetaDto } from './dto/concluir-coleta.dto.js';
import { calcularPontos } from '../pontos/pontos.js';

@Injectable()
export class ColetasService {
  constructor(private readonly prisma: PrismaService) { }

  async criar(dto: CriarColetaDto, moradorId: number) {
    const dataHora = new Date(dto.dataHoraPreferida);

    if (dataHora <= new Date()) {
      throw new BadRequestException(
        'A data/hora preferida deve ser no futuro',
      );
    }

    return this.prisma.coleta.create({
      data: {
        moradorId,
        logradouro: dto.logradouro,
        numero: dto.numero,
        complemento: dto.complemento,
        bairro: dto.bairro.trim(),
        dataHoraPreferida: dataHora,
        observacoes: dto.observacoes,
        materiais: {
          create: dto.materiais.map((codigo) => ({
            material: { connect: { codigo } },
          })),
        },
      },
      include: {
        materiais: { include: { material: true } },
      },
    });
  }

  async listarDoMorador(moradorId: number) {
    return this.prisma.coleta.findMany({
      where: { moradorId },
      orderBy: { criadaEm: 'desc' },
      include: {
        materiais: { include: { material: true } },
      },
    });
  }

  async cancelar(id: number, moradorId: number) {
    const coleta = await this.prisma.coleta.findUnique({ where: { id } });

    if (!coleta) {
      throw new NotFoundException('Coleta não encontrada');
    }

    if (coleta.moradorId !== moradorId) {
      throw new ForbiddenException('Você não pode cancelar a coleta de outro morador');
    }

    if (coleta.status !== 'PENDENTE') {
      throw new ConflictException('Só é possível cancelar coletas pendentes');
    }

    const { count } = await this.prisma.coleta.updateMany({
      where: { id, status: 'PENDENTE' },
      data: { status: 'CANCELADA' },
    });

    if (count === 0) {
      throw new ConflictException('Só é possível cancelar coletas pendentes');
    }

    return this.prisma.coleta.findUnique({
      where: { id },
      include: { materiais: { include: { material: true } } },
    });
  }


  async listarDisponiveis(bairro?: string) {
    const filtroBairro = bairro?.trim();

    return this.prisma.coleta.findMany({
      where: {
        status: 'PENDENTE',
        ...(filtroBairro && { bairro: filtroBairro }),
      },
      orderBy: { dataHoraPreferida: 'asc' },
      include: {
        materiais: { include: { material: true } },
      },
    });
  }

  async aceitar(id: number, catadorId: number) {
    const { count } = await this.prisma.coleta.updateMany({
      where: { id, status: 'PENDENTE' },
      data: { status: 'ACEITA', catadorId, aceitaEm: new Date() },
    });

    if (count === 0) {
      const coleta = await this.prisma.coleta.findUnique({ where: { id } });

      if (!coleta) {
        throw new NotFoundException('Coleta não encontrada');
      }
      if (coleta.status === 'CANCELADA') {
        throw new ConflictException('Esta coleta foi cancelada pelo morador');
      }
      throw new ConflictException('Esta coleta já foi aceita por outro catador');
    }

    return this.prisma.coleta.findUnique({
      where: { id },
      include: { materiais: { include: { material: true } } },
    });
  }

  async listarAceitasDoCatador(catadorId: number) {
    return this.prisma.coleta.findMany({
      where: { catadorId, status: 'ACEITA' },
      orderBy: { dataHoraPreferida: 'asc' },
      include: {
        materiais: { include: { material: true } },
        morador: { select: { nome: true } },
      },
    });
  }

    async historicoDoCatador(catadorId: number) {
    const coletas = await this.prisma.coleta.findMany({
      where: { catadorId, status: 'CONCLUIDA' },
      orderBy: { concluidaEm: 'desc' },
      include: {
        materiais: { include: { material: true } },
        morador: { select: { nome: true } },
      },
    });

    let pesoTotalKg = 0;
    let pontosTotal = 0;
    const porMaterial = new Map<string, { nome: string; pesoKg: number }>();

    for (const coleta of coletas) {
      pontosTotal += coleta.pontos; 

      for (const item of coleta.materiais) {
        const peso = Number(item.pesoKg ?? 0);
        pesoTotalKg += peso;     

        const atual = porMaterial.get(item.material.codigo) ?? { nome: item.material.nome, pesoKg: 0 };
        atual.pesoKg += peso;    

        porMaterial.set(item.material.codigo, atual);
      }
    }

    return {
      totais: {
        coletas: coletas.length,
        pesoKg: pesoTotalKg,
        pontos: pontosTotal,
        porMaterial: [...porMaterial.values()],
      },
      coletas,
    };
  }

  async concluir(id: number, dto: ConcluirColetaDto, catadorId: number) {
    const coleta = await this.prisma.coleta.findUnique({
      where: { id },
      include: { materiais: { include: { material: true } } },
    });

    if (!coleta) {
      throw new NotFoundException('Coleta não encontrada');
    }
    if (coleta.catadorId !== catadorId) {
      throw new ForbiddenException('Só o catador que aceitou a coleta pode concluí-la');
    }
    if (coleta.status !== 'ACEITA') {
      throw new ConflictException('Só é possível concluir coletas aceitas');
    }

    const materiaisDaColeta = new Set(coleta.materiais.map((cm) => cm.materialId));
    const todosPertencem = dto.pesos.every((p) => materiaisDaColeta.has(p.materialId));

    if (dto.pesos.length !== materiaisDaColeta.size || !todosPertencem) {
      throw new BadRequestException('Informe o peso de cada material da coleta, e somente deles');
    }

    const pesoPorMaterial = new Map(dto.pesos.map((p) => [p.materialId, p.pesoKg]));
    const itens = coleta.materiais.map((cm) => ({
      codigo: cm.material.codigo,
      pesoKg: pesoPorMaterial.get(cm.materialId)!,
    }));
    const pontos = Math.max(0, Math.round(calcularPontos(itens)));

    return this.prisma.$transaction(async (tx) => {
      const { count } = await tx.coleta.updateMany({
        where: { id, catadorId, status: 'ACEITA' },
        data: { status: 'CONCLUIDA', concluidaEm: new Date(), pontos },
      });

      if (count === 0) {
        throw new ConflictException('Esta coleta não está mais em andamento');
      }

      for (const p of dto.pesos) {
        await tx.coletaMaterial.update({
          where: { coletaId_materialId: { coletaId: id, materialId: p.materialId } },
          data: { pesoKg: p.pesoKg },
        });
      }

      return tx.coleta.findUnique({
        where: { id },
        include: { materiais: { include: { material: true } } },
      });
    });
  }
}
