import { Controller, Post, Body, UseGuards, Get, Patch, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ColetasService } from './coletas.service.js';
import { CriarColetaDto } from './dto/criar-coleta.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { PerfisGuard } from '../auth/guards/perfis.guard.js';
import { Perfis } from '../auth/decorators/perfis.decorator.js';
import { UsuarioAtual, type UsuarioToken } from '../auth/decorators/usuario-atual.decorator.js';

@Controller('coletas')
export class ColetasController {
  constructor(private readonly coletasService: ColetasService) { }

  @Post()
  @UseGuards(JwtAuthGuard, PerfisGuard)
  @Perfis('MORADOR')
  create(@Body() createColetaDto: CriarColetaDto, @UsuarioAtual() usuario: UsuarioToken) {
    return this.coletasService.criar(createColetaDto, usuario.sub);
  }

  @Get('minhas')
  @UseGuards(JwtAuthGuard, PerfisGuard)
  @Perfis('MORADOR')
  listarMinhas(@UsuarioAtual() usuario: UsuarioToken) {
    return this.coletasService.listarDoMorador(usuario.sub);
  }

  @Patch(':id/cancelar')
  @UseGuards(JwtAuthGuard, PerfisGuard)
  @Perfis('MORADOR')
  cancelar(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() usuario: UsuarioToken,
  ) {
    return this.coletasService.cancelar(id, usuario.sub);
  }

  @Get('disponiveis')
  @UseGuards(JwtAuthGuard, PerfisGuard)
  @Perfis('CATADOR')
  listarDisponiveis(@Query('bairro') bairro?: string) {
    return this.coletasService.listarDisponiveis(bairro);
  }

  @Patch(':id/aceitar')
  @UseGuards(JwtAuthGuard, PerfisGuard)
  @Perfis('CATADOR')
  aceitar(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() usuario: UsuarioToken,
  ) {
    return this.coletasService.aceitar(id, usuario.sub);
  }
}
