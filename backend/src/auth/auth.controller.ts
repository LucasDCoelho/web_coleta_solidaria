import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { CadastroDto } from './dto/cadastro.dto.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Post('cadastro')
  cadastrar(@Body() corpo: CadastroDto) {
    return this.authService.cadastrar(corpo);
  }
  @Post('login')
  @HttpCode(200)
  login(@Body() corpo: LoginDto){
    return this.authService.login(corpo);
  }
}
