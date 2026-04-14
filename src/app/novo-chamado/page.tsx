'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface Categoria {
  id: number;
  nome: string;
}

interface StatusChamado {
  id: number;
  nome: string;
}

export default function NovoChamado() {
  const router = useRouter();
  const { user } = useAuth();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [statuses, setStatuses] = useState<StatusChamado[]>([]);
  const [loading, setLoading] = useState(false);

  const [assunto, setAssunto] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [prioridade, setPrioridade] = useState('media');
  const [local, setLocal] = useState('');
  const [descricao, setDescricao] = useState('');

  useEffect(() => {
    async function fetchData() {
      const [catRes, statusRes] = await Promise.all([
        supabase.from('categorias').select('id, nome').order('id'),
        supabase.from('status_chamado').select('id, nome').order('id'),
      ]);
      if (catRes.data) setCategorias(catRes.data);
      if (statusRes.data) setStatuses(statusRes.data);
    }
    fetchData();
  }, []);

  async function handleSubmit() {
    if (!assunto.trim()) return;
    setLoading(true);

    // Status "Aberto" por padrão
    const statusAberto = statuses.find(s => s.nome === 'Aberto');

    await supabase.from('chamados').insert({
      assunto: assunto.trim(),
      descricao: descricao.trim() || null,
      prioridade,
      localizacao: local.trim() || null,
      categoria_id: categoriaId ? Number(categoriaId) : null,
      status_id: statusAberto?.id || null,
      criado_por: user?.id || 1,
    });

    setLoading(false);
    router.push('/');
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/"
          className="p-2 rounded-lg hover:bg-surface-container-high transition-colors text-slate-500 hover:text-primary"
        >
          <span className="material-symbols-outlined" data-icon="arrow_back">arrow_back</span>
        </Link>
        <div>
          <h2 className="text-[1.375rem] font-bold text-primary">Novo Chamado</h2>
          <p className="text-sm font-medium text-slate-500">Preencha as informações para abrir um novo ticket de suporte.</p>
        </div>
      </div>

      <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow">
        <form onSubmit={e => { e.preventDefault(); handleSubmit(); }} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="assunto" className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">
                Assunto do Chamado *
              </label>
              <input
                type="text"
                id="assunto"
                value={assunto}
                onChange={e => setAssunto(e.target.value)}
                required
                className="w-full bg-surface-container-high border-x-0 border-t-0 border-b-2 border-b-transparent focus:border-b-primary focus:ring-4 focus:ring-primary/20 rounded-t-lg rounded-b-none py-3 px-4 text-sm outline-none transition-all"
                placeholder="Ex: Falha de conexão VPN"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="categoria" className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">
                Categoria
              </label>
              <select
                id="categoria"
                value={categoriaId}
                onChange={e => setCategoriaId(e.target.value)}
                className="w-full bg-surface-container-high border-x-0 border-t-0 border-b-2 border-b-transparent focus:border-b-primary focus:ring-4 focus:ring-primary/20 rounded-t-lg rounded-b-none py-3 px-4 text-sm outline-none transition-all appearance-none"
              >
                <option value="">Selecione uma categoria...</option>
                {categorias.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.nome}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="prioridade" className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">
                Prioridade
              </label>
              <select
                id="prioridade"
                value={prioridade}
                onChange={e => setPrioridade(e.target.value)}
                className="w-full bg-surface-container-high border-x-0 border-t-0 border-b-2 border-b-transparent focus:border-b-primary focus:ring-4 focus:ring-primary/20 rounded-t-lg rounded-b-none py-3 px-4 text-sm outline-none transition-all appearance-none"
              >
                <option value="baixa">Baixa</option>
                <option value="media">Média</option>
                <option value="alta">Alta</option>
                <option value="urgente">Urgente</option>
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="local" className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">
                Localização / Setor
              </label>
              <input
                type="text"
                id="local"
                value={local}
                onChange={e => setLocal(e.target.value)}
                className="w-full bg-surface-container-high border-x-0 border-t-0 border-b-2 border-b-transparent focus:border-b-primary focus:ring-4 focus:ring-primary/20 rounded-t-lg rounded-b-none py-3 px-4 text-sm outline-none transition-all"
                placeholder="Ex: Bloco B - Piso 3"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="descricao" className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">
              Descrição Detalhada
            </label>
            <textarea
              id="descricao"
              rows={4}
              value={descricao}
              onChange={e => setDescricao(e.target.value)}
              className="w-full bg-surface-container-high border-x-0 border-t-0 border-b-2 border-b-transparent focus:border-b-primary focus:ring-4 focus:ring-primary/20 rounded-t-lg rounded-b-none py-3 px-4 text-sm outline-none transition-all resize-y"
              placeholder="Descreva o problema com o máximo de detalhes possível..."
            ></textarea>
          </div>

          <div className="pt-6 border-t border-outline-variant/20 flex justify-end gap-4">
            <Link
              href="/"
              className="px-6 py-3 rounded-full font-bold text-sm text-slate-500 hover:bg-slate-100 transition-colors"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={loading || !assunto.trim()}
              className="px-6 py-3 rounded-full font-bold text-sm bg-primary text-white hover:bg-[#1a2b3c] transition-colors disabled:opacity-50"
            >
              {loading ? 'Salvando...' : 'Abrir Chamado'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
