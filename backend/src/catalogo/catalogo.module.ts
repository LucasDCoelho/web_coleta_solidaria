import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { MateriaisController } from './materiais.controller.js';
import { MateriaisService } from './materiais.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [MateriaisController],
  providers: [MateriaisService],
})
export class CatalogoModule {}