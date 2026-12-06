import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class RankingService {
  constructor(private readonly prisma: PrismaService) {}

  // RF14: soma dos pontos das coletas CONCLUIDAS por morador, do maior para o menor.
  // Empate de pontos desempata por id do morador, só para a ordem ser estável.
  async listar(limite: number) {
    const take = Math.min(Math.max(limite, 1), 100);

    const grupos = await this.prisma.coleta.groupBy({
      by: ['moradorId'],
      where: { status: 'CONCLUIDA' },
      _sum: { pontos: true },
      orderBy: [{ _sum: { pontos: 'desc' } }, { moradorId: 'asc' }],
      take,
    });

    const usuarios = await this.prisma.usuario.findMany({
      where: { id: { in: grupos.map((g) => g.moradorId) } },
      select: { id: true, nome: true },
    });
    const nomes = new Map(usuarios.map((u) => [u.id, u.nome]));

    return grupos.map((g, i) => ({
      posicao: i + 1,
      nome: nomes.get(g.moradorId) ?? '',
      pontos: g._sum.pontos ?? 0,
    }));
  }
}