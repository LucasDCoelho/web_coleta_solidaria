import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ImpactoService {
  constructor(private readonly prisma: PrismaService) {}

  // RF12: para cada material, CO2 evitado = peso reciclado (kg) x fator_co2 do material
  // (kg de CO2 por kg, tabela materiais). Só conta coletas CONCLUIDAS do morador.
  async doMorador(moradorId: number) {
    const [itens, pontos] = await Promise.all([
      this.prisma.coletaMaterial.findMany({
        where: {
          pesoKg: { not: null },
          coleta: { moradorId, status: 'CONCLUIDA' },
        },
        select: {
          pesoKg: true,
          material: { select: { codigo: true, nome: true, fatorCo2: true } },
        },
      }),
      this.prisma.coleta.aggregate({
        where: { moradorId, status: 'CONCLUIDA' },
        _sum: { pontos: true },
      }),
    ]);

    const porCodigo = new Map<
      string,
      { codigo: string; nome: string; pesoKg: Prisma.Decimal; co2: Prisma.Decimal }
    >();

    for (const { pesoKg, material } of itens) {
      if (!pesoKg) continue;
      const atual = porCodigo.get(material.codigo) ?? {
        codigo: material.codigo,
        nome: material.nome,
        pesoKg: new Prisma.Decimal(0),
        co2: new Prisma.Decimal(0),
      };
      atual.pesoKg = atual.pesoKg.plus(pesoKg);
      atual.co2 = atual.co2.plus(pesoKg.times(material.fatorCo2));
      porCodigo.set(material.codigo, atual);
    }

    // Arredonda por material (2 casas) e soma os valores já arredondados,
    // para os totais baterem com a tabela mostrada na tela.
    let totalKg = new Prisma.Decimal(0);
    let totalCo2 = new Prisma.Decimal(0);
    const porMaterial = [...porCodigo.values()]
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
      .map((m) => {
        const pesoKg = m.pesoKg.toDecimalPlaces(2);
        const co2EvitadoKg = m.co2.toDecimalPlaces(2);
        totalKg = totalKg.plus(pesoKg);
        totalCo2 = totalCo2.plus(co2EvitadoKg);
        return {
          codigo: m.codigo,
          nome: m.nome,
          pesoKg: pesoKg.toNumber(),
          co2EvitadoKg: co2EvitadoKg.toNumber(),
        };
      });

    return {
      totalKg: totalKg.toNumber(),
      co2EvitadoKg: totalCo2.toNumber(),
      pontos: pontos._sum.pontos ?? 0,
      porMaterial,
    };
  }
}