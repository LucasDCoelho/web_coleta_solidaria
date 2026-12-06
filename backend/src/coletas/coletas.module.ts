import { Module } from '@nestjs/common';
import { ColetasService } from './coletas.service.js';
import { ColetasController } from './coletas.controller.js';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [ColetasController],
  providers: [ColetasService],
})
export class ColetasModule { }
