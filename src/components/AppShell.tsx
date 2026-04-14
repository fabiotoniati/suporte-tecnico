'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import SideNavBar from './SideNavBar';
import TopNavBar from './TopNavBar';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();

  const isLoginPage = pathname === '/login';

  useEffect(() => {
    if (!loading && !user && !isLoginPage) {
      router.replace('/login');
    }
  }, [user, loading, isLoginPage, router]);

  // Redireciona cliente tentando acessar páginas restritas
  useEffect(() => {
    if (!loading && user && user.tipo === 'cliente') {
      const allowed = ['/meus-chamados', '/novo-chamado', '/configuracoes', '/login', '/chamado'];
      const isAllowed = allowed.some(p => pathname === p || pathname.startsWith(p + '/'));
      if (!isAllowed && pathname !== '/') {
        router.replace('/meus-chamados');
      }
      // Redireciona / para /meus-chamados
      if (pathname === '/') {
        router.replace('/meus-chamados');
      }
    }
  }, [user, loading, pathname, router]);

  // Login page: sem sidebar/topbar
  if (isLoginPage) {
    return <>{children}</>;
  }

  // Loading
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-400 text-sm">Carregando...</p>
      </div>
    );
  }

  // Não logado: não renderiza nada (redirect vai acontecer)
  if (!user) {
    return null;
  }

  return (
    <div className="flex">
      <SideNavBar />
      <div className="flex-1 ml-64 flex flex-col">
        <TopNavBar />
        <main className="p-8 min-h-[calc(100vh-80px)]">
          <div className="max-w-[1360px] mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
