import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PerfilUsuario } from '@prisma/client';
import { PERFIS_KEY } from '../decorators/perfis.decorator.js';

@Injectable()
export class PerfisGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const perfisPermitidos = this.reflector.getAllAndOverride<PerfilUsuario[]>(
      PERFIS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!perfisPermitidos) {
      return true;
    }

    const { usuario } = context.switchToHttp().getRequest();

    if (!perfisPermitidos.includes(usuario?.perfil)) {
      throw new ForbiddenException(
        'Seu perfil não tem permissão para esta ação',
      );
    }

    return true;
  }
}
