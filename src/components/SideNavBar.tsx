'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface SistemaConfig {
  titulo: string;
  subtitulo: string;
  logo_url: string | null;
}

export default function SideNavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [config, setConfig] = useState<SistemaConfig>({ titulo: '', subtitulo: '', logo_url: null });

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('configuracoes_sistema')
        .select('titulo, subtitulo, logo_url')
        .eq('id', 1)
        .single();
      if (data) setConfig(data);
    }
    load();

    const configChannel = supabase
      .channel('sidebar-config')
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'configuracoes_sistema', filter: 'id=eq.1',
      }, (payload) => {
        const d = payload.new as any;
        setConfig({ titulo: d.titulo, subtitulo: d.subtitulo, logo_url: d.logo_url });
      })
      .subscribe();

    return () => { supabase.removeChannel(configChannel); };
  }, []);

  function handleLogout() {
    logout();
    router.replace('/login');
  }

  // Itens de navegação baseados no tipo de usuário
  const allNavItems = [
    { href: '/', label: 'Visão Geral', icon: 'dashboard', roles: ['administrador', 'tecnico'] },
    { href: '/meus-chamados', label: 'Meus Chamados', icon: 'confirmation_number', roles: ['administrador', 'tecnico', 'cliente'] },
    { href: '/relatorios', label: 'Relatórios', icon: 'assessment', roles: ['administrador', 'tecnico'] },
    { href: '/configuracoes', label: 'Configurações', icon: 'settings', roles: ['administrador', 'tecnico', 'cliente'] },
  ];

  const tipo = user?.tipo || 'cliente';
  const navItems = allNavItems.filter(item => item.roles.includes(tipo));

  return (
    <aside className="fixed h-full left-0 w-64 border-none bg-primary dark:bg-primary flex flex-col py-8 px-4 z-50">
      <div className="mb-10 px-4 flex flex-col items-center text-center">
        {config.logo_url && (
          <img
            alt="Logo do Sistema"
            src={config.logo_url}
            className="max-w-[120px] max-h-[48px] w-auto h-auto object-contain mb-3"
          />
        )}
        <h1 className="text-lg font-bold text-white tracking-tight truncate w-full">{config.titulo}</h1>
        <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-on-primary-container truncate w-full">{config.subtitulo}</p>
      </div>
      
      <Link href="/novo-chamado" className="mb-8 mx-2 bg-primary-container text-white py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-[#1a2b3c]/50 transition-all duration-200">
        <span className="material-symbols-outlined text-sm" data-icon="add">add</span>
        <span>Novo Chamado</span>
      </Link>

      <nav className="flex-1 space-y-1">
        {navItems.map(({ href, label, icon }) => {
          const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'text-white bg-[#1a2b3c] font-semibold opacity-90'
                  : 'text-slate-400 font-medium hover:bg-[#1a2b3c]/50'
              }`}
            >
              <span className="material-symbols-outlined" data-icon={icon}>{icon}</span>
              <span className="text-sm">{label}</span>
            </Link>
          );
        })}
      </nav>



      {/* Botão Sair */}
      <button
        onClick={handleLogout}
        className="mx-2 mb-2 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-white/60 hover:text-white hover:bg-error/30 transition-all text-sm font-medium"
      >
        <span className="material-symbols-outlined text-[20px]" data-icon="logout">logout</span>
        Sair
      </button>
    </aside>
  );
}
