import { Controller, Post, Body } from '@nestjs/common';

@Controller('auth')
export class AuthController {
    @Post('cadastro')
    cadastrar(@Body() corpo: any) {
        return corpo;
    }
}