import { Controller, Post, Body } from '@nestjs/common';
import { CadastroDto } from './dto/cadastro.dto.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}
    @Post('cadastro')
    cadastrar(@Body() corpo: CadastroDto) {
        return this.authService.cadastrar(corpo);
    }
}