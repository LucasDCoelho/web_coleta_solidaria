import { Controller, Post, Body } from '@nestjs/common';
import { CadastroDto } from './dto/cadastro.dto.js';

@Controller('auth')
export class AuthController {
    @Post('cadastro')
    cadastrar(@Body() corpo: CadastroDto) {
        return corpo;
    }
}