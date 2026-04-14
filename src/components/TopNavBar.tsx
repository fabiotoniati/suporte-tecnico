import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

const tipoLabels: Record<string, string> = {
  administrador: 'Administrador',
  tecnico: 'Técnico',
  cliente: 'Cliente',
};

export default function TopNavBar() {
  const { user, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [helpInfo, setHelpInfo] = useState<{
    texto?: string;
    email?: string;
    site?: string;
    telefone?: string;
  } | null>(null);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  async function loadHelp() {
    const { data } = await supabase.from('configuracoes_sistema').select('ajuda_texto, ajuda_email, ajuda_site, ajuda_telefone').eq('id', 1).single();
    if (data) {
      setHelpInfo({
        texto: data.ajuda_texto,
        email: data.ajuda_email,
        site: data.ajuda_site,
        telefone: data.ajuda_telefone
      });
    }
  }

  useEffect(() => {
    loadHelp();
    window.addEventListener('ajuda-updated', loadHelp);
    return () => window.removeEventListener('ajuda-updated', loadHelp);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (helpRef.current && !helpRef.current.contains(event.target as Node)) {
        setIsHelpOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 w-full z-40 bg-transparent backdrop-blur-xl dark:bg-[#f8f9fa]/10 transition-all duration-150">
      <div className="max-w-[1360px] mx-auto w-full flex items-center justify-between px-8 py-4">
        <div className="flex items-center gap-8 flex-1">
          <h2 className="text-primary dark:text-[#f8f9fa] font-headline font-bold text-xl">Painel de Suporte</h2>
        </div>
        
        <div className="flex items-center gap-6">

          <div className="relative" ref={helpRef}>
            <button 
              onClick={() => setIsHelpOpen(!isHelpOpen)}
              className={`p-2 rounded-full transition-all ${isHelpOpen ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              <span className="material-symbols-outlined" data-icon="help_outline">help_outline</span>
            </button>
            
            {isHelpOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border border-outline-variant/20 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="p-4 bg-primary text-white">
                  <h4 className="text-xs font-bold uppercase tracking-widest opacity-60 mb-1">Informações de</h4>
                  <p className="text-sm font-bold">{helpInfo?.texto || 'Ajuda & Suporte'}</p>
                </div>
                
                <div className="p-4 space-y-4">
                  {helpInfo?.email && (
                    <div className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-primary text-[20px]" data-icon="mail">mail</span>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">E-mail</p>
                        <a href={`mailto:${helpInfo.email}`} className="text-xs font-bold text-primary hover:underline">{helpInfo.email}</a>
                      </div>
                    </div>
                  )}
                  
                  {helpInfo?.telefone && (
                    <div className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-primary text-[20px]" data-icon="call">call</span>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Telefone</p>
                        <p className="text-xs font-bold text-primary">{helpInfo.telefone}</p>
                      </div>
                    </div>
                  )}
                  
                  {helpInfo?.site && (
                    <div className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-primary text-[20px]" data-icon="language">language</span>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Site / Documentação</p>
                        <a href={helpInfo.site} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-primary hover:underline truncate block max-w-[180px]">
                          {helpInfo.site.replace(/^https?:\/\//, '')}
                        </a>
                      </div>
                    </div>
                  )}
                  
                  {!helpInfo?.email && !helpInfo?.telefone && !helpInfo?.site && (
                    <p className="text-xs text-slate-500 italic py-2">Nenhuma informação de contato cadastrada.</p>
                  )}
                </div>
              </div>
            )}
          </div>
          
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-3 pl-4 border-l border-outline-variant/30 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <div className="text-right">
                <p className="text-xs font-bold text-primary">{user?.nome || ''}</p>
                <p className="text-[10px] text-slate-500">{tipoLabels[user?.tipo || ''] || ''}</p>
              </div>
              {user?.avatar_url ? (
                <img 
                  alt="Avatar" 
                  className="w-10 h-10 rounded-full object-cover bg-slate-200 ring-2 ring-primary/10" 
                  src={user.avatar_url}
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center ring-2 ring-primary/10">
                  <span className="material-symbols-outlined text-[20px] text-slate-400" data-icon="person">person</span>
                </div>
              )}
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-outline-variant/20 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="p-4 border-b border-outline-variant/10 bg-surface-container-low">
                  <div className="flex items-center gap-3">
                    {user?.avatar_url ? (
                      <img src={user.avatar_url} className="w-10 h-10 rounded-full object-cover" alt="Avatar Small" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
                        <span className="material-symbols-outlined text-slate-400" data-icon="person">person</span>
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-bold text-primary truncate max-w-[140px]">{user?.nome}</p>
                      <p className="text-[10px] text-slate-500 truncate max-w-[140px]">{user?.email}</p>
                    </div>
                  </div>
                </div>
                
                <div className="p-2 text-sm">
                  <Link 
                    href="/configuracoes?tab=perfil" 
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-3 w-full px-3 py-2 text-slate-600 hover:bg-surface-container-high rounded-lg transition-colors group"
                  >
                    <span className="material-symbols-outlined text-[20px] group-hover:text-primary transition-colors" data-icon="account_circle">account_circle</span>
                    <span>Perfil do Usuário</span>
                  </Link>
                  
                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-3 w-full px-3 py-2 text-error hover:bg-error/10 rounded-lg transition-colors group mt-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform" data-icon="logout">logout</span>
                    <span className="font-semibold">Sair do Sistema</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
