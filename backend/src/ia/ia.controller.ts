import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { IaService } from './ia.service.js';
import { ClassificarDto } from './dto/classificar.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { PerfisGuard } from '../auth/guards/perfis.guard.js';
import { Perfis } from '../auth/decorators/perfis.decorator.js';

@Controller('ia')
export class IaController {
  constructor(private readonly iaService: IaService) { }

  @Post('classificar')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard, PerfisGuard)
  @Perfis('MORADOR')
  classificar(@Body() dto: ClassificarDto) {
    return this.iaService.classificar(dto.descricao.trim());
  }
}
