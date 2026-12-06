import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CriarColetaDto } from './dto/criar-coleta.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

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
}
