import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { CadastroDto } from './dto/cadastro.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async cadastrar(dto: CadastroDto) {
    const senhaHash = await bcrypt.hash(dto.senha, 10);

    try {
      const usuario = await this.prisma.usuario.create({
        data: {
          nome: dto.nome,
          email: dto.email,
          senhaHash,
          perfil: dto.perfil,
        },
        select: {
          id: true,
          nome: true,
          email: true,
          perfil: true,
        },
      });

      return usuario;
    } catch (erro) {
      if (erro instanceof Prisma.PrismaClientKnownRequestError && erro.code === 'P2002') {
        throw new ConflictException('Email já cadastrado');
      }
      throw erro;
    }
  }
}