'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth, type Perfil } from '@/lib/auth-context';
import { api, ApiError } from '@/lib/api';

export default function CadastroPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [perfil, setPerfil] = useState<Perfil>('MORADOR');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      await api('/auth/cadastro', {
        method: 'POST',
        body: JSON.stringify({ nome, email, senha, perfil }),
      });

      const usuario = await login(email, senha);
      router.push(usuario.perfil === 'CATADOR' ? '/catador/coletas' : '/morador/coletas');
    } catch (falha) {
      setErro(falha instanceof ApiError ? falha.message : 'Não foi possível conectar ao servidor');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">Criar conta</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input placeholder="Nome" required
              value={nome} onChange={(e) => setNome(e.target.value)} />
            <Input type="email" placeholder="E-mail" required
              value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input type="password" placeholder="Senha (mínimo 6 caracteres)" required minLength={6}
              value={senha} onChange={(e) => setSenha(e.target.value)} />

            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant={perfil === 'MORADOR' ? 'default' : 'outline'}
                onClick={() => setPerfil('MORADOR')}>
                Sou morador
              </Button>
              <Button type="button" variant={perfil === 'CATADOR' ? 'default' : 'outline'}
                onClick={() => setPerfil('CATADOR')}>
                Sou catador
              </Button>
            </div>

            {erro && <p className="text-sm text-destructive">{erro}</p>}

            <Button type="submit" className="w-full" disabled={enviando}>
              {enviando ? 'Criando...' : 'Criar conta'}
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground">
            Já tem conta? <Link href="/login" className="underline">Entrar</Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}