import { BadRequestException, Injectable } from '@nestjs/common';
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
}
