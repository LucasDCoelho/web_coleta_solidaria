import {
  Controller,
  Post,
  Body,
  HttpCode,
  Get,
  UseGuards,
  Req,
} from '@nestjs/common';
import { CadastroDto } from './dto/cadastro.dto.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Post('cadastro')
  cadastrar(@Body() corpo: CadastroDto) {
    return this.authService.cadastrar(corpo);
  }
  @Post('login')
  @HttpCode(200)
  login(@Body() corpo: LoginDto) {
    return this.authService.login(corpo);
  }
  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Req() req: any) {
    return req.usuario;
  }
}
