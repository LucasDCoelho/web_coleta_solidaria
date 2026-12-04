'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth-context';
import { ApiError } from '@/lib/api';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault(); // impede o navegador de recarregar a página
    setErro('');
    setEnviando(true);
    try {
      const usuario = await login(email, senha);
      router.push(usuario.perfil === 'CATADOR' ? ('/catador/coletas') : ('/morador/coletas'));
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
          <CardTitle className="text-xl">Entrar</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input type="email" placeholder="E-mail" required
              value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input type="password" placeholder="Senha" required
              value={senha} onChange={(e) => setSenha(e.target.value)} />

            {erro && <p className="text-sm text-destructive">{erro}</p>}

            <Button type="submit" className="w-full" disabled={enviando}>
              {enviando ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground">
            Não tem conta? <Link href="/cadastro" className="underline">Cadastre-se</Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}