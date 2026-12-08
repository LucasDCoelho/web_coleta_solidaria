import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class MateriaisService {
  constructor(private readonly prisma: PrismaService) {}

  // Guia de separação (RF15). O fator de CO2 não sai aqui: é usado só no cálculo de impacto.
  listar() {
    return this.prisma.material.findMany({
      select: {
        id: true,
        codigo: true,
        nome: true,
        icone: true,
        descricao: true,
        comoSeparar: true,
        naoAceito: true,
      },
      orderBy: { id: 'asc' },
    });
  }
}