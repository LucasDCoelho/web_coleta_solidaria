import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { Perfis } from '../auth/decorators/perfis.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { PerfisGuard } from '../auth/guards/perfis.guard.js';
import { ImpactoService } from './impacto.service.js';

// O JwtAuthGuard grava o payload do token em request.usuario.
interface RequisicaoAutenticada {
  usuario: { sub: number | string; perfil: string };
}

@Controller('impacto')
@UseGuards(JwtAuthGuard, PerfisGuard)
@Perfis('MORADOR')
export class ImpactoController {
  constructor(private readonly impactoService: ImpactoService) {}

  // RF04: sem token -> 401; perfil diferente de MORADOR -> 403.
  // O id vem do JWT, nunca da requisição.
  @Get()
  impacto(@Req() req: RequisicaoAutenticada) {
    return this.impactoService.doMorador(Number(req.usuario.sub));
  }
}