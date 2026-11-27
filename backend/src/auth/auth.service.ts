import { Injectable } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { CadastroDto } from './dto/cadastro.dto.js';

@Injectable()
export class AuthService {
    async cadastrar(dto: CadastroDto) {
        const senhaHash = await bcrypt.hash(dto.senha, 10);
        console.log(senhaHash);
        return {nome: dto.nome, email: dto.email, perfil: dto.perfil };
    }
}
