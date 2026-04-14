'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

export default function LoginPage() {
  const router = useRouter();
  const { user, login, loading: authLoading } = useAuth();
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({ titulo: '', subtitulo: '', logo_url: null as string | null });

  useEffect(() => {
    // Se já logado, redireciona
    if (user && !authLoading) {
      router.replace('/');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    async function loadConfig() {
      const { data } = await supabase.from('configuracoes_sistema').select('titulo, subtitulo, logo_url').eq('id', 1).single();
      if (data) setConfig(data);
    }
    loadConfig();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    setLoading(true);

    const error = await login(usuario.trim(), senha);
    if (error) {
      setErro(error);
      setLoading(false);
    }
    // Se sucesso, o useEffect acima vai redirecionar
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-container-low">
        <p className="text-slate-400 text-sm">Carregando...</p>
      </div>
    );
  }

  if (user) return null; // Vai redirecionar

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-surface-container-low to-primary/10 p-4">
      <div className="w-full max-w-md">
        {/* Card de Login */}
        <div className="bg-surface-container-lowest rounded-2xl editorial-shadow p-10">
          {/* Header com logo */}
          <div className="text-center mb-10">
            {config.logo_url && (
              <img
                src={config.logo_url}
                alt="Logo"
                className="max-w-[140px] max-h-[56px] w-auto h-auto object-contain mx-auto mb-4"
              />
            )}
            <h1 className="text-2xl font-extrabold text-primary tracking-tight">
              {config.titulo || 'Sistema de Suporte'}
            </h1>
            <p className="text-sm font-medium text-slate-500 mt-1">
              {config.subtitulo || 'Faça login para continuar'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="usuario" className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">
                Nome de Usuário
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]" data-icon="person">person</span>
                <input
                  id="usuario"
                  type="text"
                  value={usuario}
                  onChange={e => setUsuario(e.target.value)}
                  required
                  autoFocus
                  autoComplete="username"
                  placeholder="Digite seu usuário"
                  className="w-full bg-surface-container-high border-x-0 border-t-0 border-b-2 border-b-transparent focus:border-b-primary focus:ring-4 focus:ring-primary/20 rounded-t-lg rounded-b-none py-3 pl-10 pr-4 text-sm outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="senha" className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">
                Senha
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]" data-icon="lock">lock</span>
                <input
                  id="senha"
                  type="password"
                  value={senha}
                  onChange={e => setSenha(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  className="w-full bg-surface-container-high border-x-0 border-t-0 border-b-2 border-b-transparent focus:border-b-primary focus:ring-4 focus:ring-primary/20 rounded-t-lg rounded-b-none py-3 pl-10 pr-4 text-sm outline-none transition-all"
                />
              </div>
            </div>

            {erro && (
              <div className="flex items-center gap-2 p-3 bg-error/10 rounded-lg">
                <span className="material-symbols-outlined text-error text-[18px]" data-icon="error">error</span>
                <p className="text-sm font-medium text-error">{erro}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !usuario.trim() || !senha}
              className="w-full py-3 rounded-full font-bold text-sm bg-primary text-white hover:bg-[#1a2b3c] transition-all editorial-shadow disabled:opacity-50 mt-2"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Entrando...
                </span>
              ) : 'Entrar'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          Acesso restrito a usuários autorizados.
        </p>
      </div>
    </div>
  );
}
