'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';

export type Perfil = 'MORADOR' | 'CATADOR';

export interface Usuario {
    id: number;
    nome: string;
    email: string;
    perfil: Perfil;
}

interface AuthContextType {
    usuario: Usuario | null;
    carregando: boolean;
    login: (email: string, senha: string) => Promise<Usuario>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [usuario, setUsuario] = useState<Usuario | null>(null);
    const [carregando, setCarregando] = useState(true);
    useEffect(() => {
        const salvo = localStorage.getItem('usuario');
        // O localStorage só existe no navegador, então a leitura precisa ser feita aqui.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (salvo) setUsuario(JSON.parse(salvo));
        setCarregando(false);
    }, []);

    async function login(email: string, senha: string) {
        const resposta = await api<{ token: string; usuario: Usuario }>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, senha }),
        });
        localStorage.setItem('token', resposta.token);
        localStorage.setItem('usuario', JSON.stringify(resposta.usuario));

        setUsuario(resposta.usuario);
        return resposta.usuario;
    }

    function logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        setUsuario(null);
    }

    return (
        <AuthContext.Provider value={{ usuario, carregando, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const contexto = useContext(AuthContext);
    if (!contexto) throw new Error('useAuth precisa estar dentro do AuthProvider');
    return contexto;
}