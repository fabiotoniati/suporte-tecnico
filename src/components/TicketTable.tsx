'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface Chamado {
  id: number;
  assunto: string;
  localizacao: string | null;
  prioridade: string;
  criado_em: string;
  categorias: { nome: string } | null;
  status_chamado: { nome: string; cor: string } | null;
  criado_por: number;
  criador: { nome: string } | null;
}

interface TicketTableProps {
  title?: string;
  categoriaId?: number | null;
  apenasUsuario?: number | null;
}

const prioridadeCores: Record<string, string> = {
  urgente: 'bg-error ring-error/20',
  alta: 'bg-amber-500 ring-amber-500/20',
  media: 'bg-secondary ring-secondary/20',
  baixa: 'bg-primary ring-primary/20',
};

const prioridadeLabels: Record<string, string> = {
  urgente: 'Urgente',
  alta: 'Alta',
  media: 'Média',
  baixa: 'Baixa',
};

function tempoRelativo(dataStr: string) {
  const agora = Date.now();
  const data = new Date(dataStr).getTime();
  const diffMin = Math.floor((agora - data) / 60000);
  if (diffMin < 60) return `Há ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `Há ${diffH} hora${diffH > 1 ? 's' : ''}`;
  const diffD = Math.floor(diffH / 24);
  return `Há ${diffD} dia${diffD > 1 ? 's' : ''}`;
}

export default function TicketTable({ title = 'Gerenciamento de Chamados', categoriaId = null, apenasUsuario = null }: TicketTableProps) {
  const [chamados, setChamados] = useState<Chamado[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFiltro, setStatusFiltro] = useState<number | 'todos'>('todos');
  const [statusList, setStatusList] = useState<{ id: number, nome: string }[]>([]);
  const { user } = useAuth();
  const isAdmin = user?.tipo === 'administrador';

  useEffect(() => {
    async function loadStatuses() {
      const { data } = await supabase.from('status_chamado').select('id, nome');
      if (data) setStatusList(data);
    }
    loadStatuses();
  }, []);

  async function handleDelete(id: number) {
    if (!confirm('Tem certeza que deseja excluir este chamado permanentemente?')) return;
    const { error } = await supabase.from('chamados').delete().eq('id', id);
    if (!error) {
      setChamados(prev => prev.filter(c => c.id !== id));
    }
  }

  useEffect(() => {
    async function fetch() {
      setLoading(true);
      let query = supabase
        .from('chamados')
        .select(`
          id, 
          assunto, 
          localizacao, 
          prioridade, 
          criado_em, 
          categorias(nome), 
          status_chamado(nome, cor),
          criado_por,
          criador:criado_por(nome)
        `)
        .order('criado_em', { ascending: false });

      if (categoriaId) {
        query = query.eq('categoria_id', categoriaId);
      }
      if (apenasUsuario) {
        query = query.or(`criado_por.eq.${apenasUsuario},atribuido_a.eq.${apenasUsuario}`);
      }
      if (statusFiltro !== 'todos') {
        query = query.eq('status_id', statusFiltro);
      }

      const { data } = await query;
      if (data) setChamados(data as unknown as Chamado[]);
      setLoading(false);
    }
    fetch();
  }, [categoriaId, apenasUsuario, statusFiltro]);

  return (
    <section className="bg-surface-container-lowest rounded-xl editorial-shadow overflow-hidden">
      <div className="px-8 py-6 border-b border-outline-variant/10 flex items-center justify-between">
        <h3 className="text-[1.375rem] font-bold text-primary">{title}</h3>
        <div className="relative">
          <select 
            value={statusFiltro} 
            onChange={(e) => setStatusFiltro(e.target.value === 'todos' ? 'todos' : Number(e.target.value))}
            className="appearance-none bg-surface-container-high border-none rounded-xl py-2.5 pl-4 pr-10 text-xs font-bold text-primary cursor-pointer hover:bg-surface-container-highest transition-colors min-w-[160px] outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="todos">Status: Todos</option>
            {statusList.map(st => (
              <option key={st.id} value={st.id}>{st.nome}</option>
            ))}
          </select>
          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-[18px]">expand_more</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-low">
              <th className="px-8 py-4 text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500">ID/Ticket</th>
              <th className="px-8 py-4 text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500">Assunto</th>
              <th className="px-8 py-4 text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500">Categoria</th>
              <th className="px-8 py-4 text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 text-center">Prioridade</th>
              <th className="px-8 py-4 text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500">Status</th>
              <th className="px-8 py-4 text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-high/30">
            {loading ? (
              <tr><td colSpan={6} className="px-8 py-12 text-center text-slate-400 text-sm">Carregando chamados...</td></tr>
            ) : chamados.length === 0 ? (
              <tr><td colSpan={6} className="px-8 py-12 text-center text-slate-400 text-sm">Nenhum chamado encontrado.</td></tr>
            ) : (
              chamados.map(chamado => (
                <tr key={chamado.id} className="hover:bg-surface-container-low transition-colors group">
                  <td className="px-8 py-5">
                    <span className="font-mono text-sm font-bold text-primary">#TK-{String(chamado.id).padStart(4, '0')}</span>
                    <p className="text-[10px] text-slate-400">{tempoRelativo(chamado.criado_em)}</p>
                  </td>
                  <td className="px-8 py-5">
                    <p className="text-sm font-semibold text-primary">{chamado.assunto}</p>
                    <p className="text-xs text-slate-500">
                       {chamado.criador?.nome} · {chamado.localizacao || 'Sem local'}
                    </p>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-surface-container-high text-on-surface-variant uppercase">
                      {chamado.categorias?.nome || '—'}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <div className="flex justify-center">
                      <div
                        className={`w-2.5 h-2.5 rounded-full ring-4 ${prioridadeCores[chamado.prioridade] || 'bg-slate-400 ring-slate-400/20'}`}
                        title={prioridadeLabels[chamado.prioridade] || chamado.prioridade}
                      />
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span
                      className="px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase"
                      style={{ backgroundColor: chamado.status_chamado?.cor || '#64748b' }}
                    >
                      {chamado.status_chamado?.nome || '—'}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {(isAdmin || user?.tipo === 'tecnico' || chamado.criado_por == user?.id) && (
                        <Link href={`/chamado/${chamado.id}`} className="p-2 text-primary hover:bg-primary/5 rounded-lg" title="Editar Chamado">
                          <span className="material-symbols-outlined text-[20px]" data-icon="edit">edit</span>
                        </Link>
                      )}
                      <Link href={`/chamado/${chamado.id}`} className="p-2 text-primary hover:bg-primary/5 rounded-lg" title="Ver Detalhes">
                        <span className="material-symbols-outlined text-[20px]" data-icon="visibility">visibility</span>
                      </Link>
                      {isAdmin && (
                        <button 
                          onClick={() => handleDelete(chamado.id)} 
                          className="p-2 text-error hover:bg-error/10 rounded-lg" 
                          title="Excluir Chamado"
                        >
                          <span className="material-symbols-outlined text-[20px]" data-icon="delete">delete</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-8 py-4 bg-surface-container-low/50 flex items-center justify-between">
        <p className="text-xs text-slate-500">Exibindo {chamados.length} chamado{chamados.length !== 1 ? 's' : ''}</p>
      </div>
    </section>
  );
}
