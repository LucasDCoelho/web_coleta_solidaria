import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ImpactoController } from './impacto.controller.js';
import { ImpactoService } from './impacto.service.js';
import { RankingController } from './ranking.controller.js';
import { RankingService } from './ranking.service.js';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [ImpactoController, RankingController],
  providers: [ImpactoService, RankingService],
})
export class ImpactoModule {}