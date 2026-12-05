'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { canAccessRoute, paginaInicial } from '@/config/navigation';
import { useAuth } from '@/lib/auth-context';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { usuario, carregando } = useAuth();
  const router = useRouter();
  const pathname = usePathname(); // a URL atual, ex: '/catador/historico'

  const semLogin = !carregando && !usuario;
  const semPermissao = !!usuario && !canAccessRoute(usuario.perfil, pathname);

  useEffect(() => {
    if (semLogin) router.replace('/login');
    if (semPermissao && usuario) router.replace(paginaInicial(usuario.perfil));
  }, [semLogin, semPermissao, usuario, router]);

  if (carregando || !usuario || semPermissao) {
    return <p className="p-6 text-sm text-muted-foreground">Carregando...</p>;
  }

  return (
    <AppShell user={{ name: usuario.nome, role: usuario.perfil }}>
      {children}
    </AppShell>
  );
}