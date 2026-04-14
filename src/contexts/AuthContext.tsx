'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';

export type TipoUsuario = 'administrador' | 'tecnico' | 'cliente';

export interface AuthUser {
  id: number;
  nome: string;
  email: string;
  cargo: string;
  telefone: string;
  usuario: string;
  tipo: TipoUsuario;
  avatar_url: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (usuario: string, senha: string) => Promise<string | null>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => null,
  logout: () => {},
  refreshUser: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Ao montar, verifica se há sessão salva no localStorage
  useEffect(() => {
    const savedUserId = localStorage.getItem('auth_user_id');
    if (savedUserId) {
      loadUser(Number(savedUserId));
    } else {
      setLoading(false);
    }
  }, []);

  async function loadUser(id: number) {
    const { data } = await supabase
      .from('usuarios')
      .select('id, nome, email, cargo, telefone, usuario, tipo, avatar_url')
      .eq('id', id)
      .single();

    if (data) {
      setUser(data as AuthUser);
    } else {
      localStorage.removeItem('auth_user_id');
    }
    setLoading(false);
  }

  async function login(usuario: string, senha: string): Promise<string | null> {
    const { data, error } = await supabase
      .from('usuarios')
      .select('id, nome, email, cargo, telefone, usuario, tipo, avatar_url, senha')
      .eq('usuario', usuario)
      .single();

    if (error || !data) {
      return 'Usuário não encontrado.';
    }

    if (data.senha !== senha) {
      return 'Senha incorreta.';
    }

    const { senha: _, ...userWithoutPassword } = data;
    setUser(userWithoutPassword as AuthUser);
    localStorage.setItem('auth_user_id', String(data.id));
    return null; // sem erro = sucesso
  }

  function logout() {
    setUser(null);
    localStorage.removeItem('auth_user_id');
  }

  async function refreshUser() {
    if (user) {
      await loadUser(user.id);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
