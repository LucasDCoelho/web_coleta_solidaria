import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ColetasController } from './coletas.controller.js';
import { ColetasService } from './coletas.service.js';

describe('ColetasController', () => {
  let controller: ColetasController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ColetasController],
      providers: [
        { provide: ColetasService, useValue: {} },
        { provide: JwtService, useValue: {} },
      ],
    }).compile();

    controller = module.get<ColetasController>(ColetasController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
