import { Module } from '@nestjs/common';
import { IaService } from './ia.service.js';
import { IaController } from './ia.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [IaController],
  providers: [IaService],
  exports: [IaService],
})
export class IaModule { }
