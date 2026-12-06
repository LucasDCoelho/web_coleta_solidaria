import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { PerfilUsuario } from '@prisma/client';

export interface UsuarioToken {
    sub: number;
    perfil: PerfilUsuario;
}

export const UsuarioAtual = createParamDecorator(
    (_data: unknown, context: ExecutionContext): UsuarioToken => {
        const request = context.switchToHttp().getRequest();
        return request.usuario;
    },
);