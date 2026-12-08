import { Controller, Get } from '@nestjs/common';
import { MateriaisService } from './materiais.service.js';

@Controller('materiais')
export class MateriaisController {
  constructor(private readonly materiaisService: MateriaisService) {}

  // Rota pública: o guia pode ser lido sem login.
  @Get()
  listar() {
    return this.materiaisService.listar();
  }
}