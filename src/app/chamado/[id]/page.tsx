'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface StatusChamado {
  id: number;
  nome: string;
  cor: string;
}

interface Usuario {
  id: number;
  nome: string;
}

interface Chamado {
  id: number;
  assunto: string;
  descricao: string | null;
  prioridade: string;
  localizacao: string | null;
  acoes: string | null;
  criado_em: string;
  atualizado_em: string;
  fechado_em: string | null;
  categoria_id: number | null;
  status_id: number | null;
  criado_por: number | null;
  atribuido_a: number | null;
  categorias: { nome: string } | null;
  status_chamado: { id: number; nome: string; cor: string } | null;
  criador: { nome: string } | null;
  atribuido: { nome: string } | null;
}

const prioridadeLabels: Record<string, string> = {
  urgente: 'Urgente',
  alta: 'Alta',
  media: 'Média',
  baixa: 'Baixa',
};

const prioridadeCores: Record<string, string> = {
  urgente: 'bg-red-500',
  alta: 'bg-amber-500',
  media: 'bg-blue-500',
  baixa: 'bg-slate-400',
};

function formatDate(dateStr: string | null) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function EditarChamado() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const id = params.id as string;

  const [chamado, setChamado] = useState<Chamado | null>(null);
  const [statuses, setStatuses] = useState<StatusChamado[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Campos editáveis
  const [statusId, setStatusId] = useState<number | null>(null);
  const [atribuidoA, setAtribuidoA] = useState<number | null>(null);
  const [prioridade, setPrioridade] = useState('');
  const [acoes, setAcoes] = useState('');
  const [assunto, setAssunto] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const [local, setLocal] = useState('');
  const [categoriasLista, setCategoriasLista] = useState<{ id: number; nome: string }[]>([]);

  useEffect(() => {
    async function fetchData() {
      const [chamadoRes, statusRes, userRes, catRes] = await Promise.all([
        supabase
          .from('chamados')
          .select('*, categorias(nome), status_chamado(id, nome, cor), criador:criado_por(nome), atribuido:atribuido_a(nome)')
          .eq('id', Number(id))
          .single(),
        supabase.from('status_chamado').select('*').order('id'),
        supabase.from('usuarios').select('id, nome').in('tipo', ['administrador', 'tecnico']).order('nome'),
        supabase.from('categorias').select('id, nome').order('id'),
      ]);

      if (chamadoRes.data) {
        const c = chamadoRes.data as unknown as Chamado;
        setChamado(c);
        setStatusId(c.status_chamado?.id || null);
        setAtribuidoA(c.atribuido_a);
        setPrioridade(c.prioridade);
        setAcoes(c.acoes || '');
        setAssunto(c.assunto);
        setDescricao(c.descricao || '');
        setCategoriaId(c.categoria_id);
        setLocal(c.localizacao || '');
      }
      if (statusRes.data) setStatuses(statusRes.data);
      if (userRes.data) setUsuarios(userRes.data);
      if (catRes.data) setCategoriasLista(catRes.data);
      setLoading(false);
    }
    fetchData();
  }, [id]);

  async function handleSave() {
    setSaving(true);
    let updatePayload: any = {
      assunto: assunto.trim(),
      descricao: descricao.trim(),
      categoria_id: categoriaId,
      localizacao: local.trim() || null,
      prioridade,
      atualizado_em: new Date().toISOString(),
    };

    if (user?.tipo !== 'cliente') {
      updatePayload = {
        ...updatePayload,
        status_id: statusId,
        atribuido_a: atribuidoA,
        acoes: acoes.trim() || null,
      };
    }

    const { error } = await supabase
      .from('chamados')
      .update(updatePayload)
      .eq('id', Number(id));

    if (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar as alterações. Detalhes: ' + error.message);
      setSaving(false);
      return;
    }

    // Recarrega para pegar fechado_em atualizado pelo trigger
    const { data } = await supabase
      .from('chamados')
      .select('*, categorias(nome), status_chamado(id, nome, cor), criador:criado_por(nome), atribuido:atribuido_a(nome)')
      .eq('id', Number(id))
      .single();

    if (data) {
      const c = data as unknown as Chamado;
      setChamado(c);
      setStatusId(c.status_chamado?.id || null);
      setAtribuidoA(c.atribuido_a);
      setAssunto(c.assunto);
      setDescricao(c.descricao || '');
    }

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const inputClass =
    'w-full bg-surface-container-high border-x-0 border-t-0 border-b-2 border-b-transparent focus:border-b-primary focus:ring-4 focus:ring-primary/20 rounded-t-lg rounded-b-none py-3 px-4 text-sm outline-none transition-all';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <p className="text-slate-400 text-sm">Carregando chamado...</p>
      </div>
    );
  }

  if (!chamado) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <span className="material-symbols-outlined text-[48px] text-slate-300">error</span>
        <p className="text-slate-500 text-sm font-medium">Chamado não encontrado.</p>
        <Link href="/" className="text-primary font-bold text-sm hover:underline">Voltar ao Painel</Link>
      </div>
    );
  }

  const currentStatus = statuses.find(s => s.id === statusId);
  const isClient = user?.tipo === 'cliente';
  // Usar == para evitar problemas se um ID for string e outro number
  const isOwner = chamado.criado_por == user?.id;

  if (isClient && !isOwner) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <span className="material-symbols-outlined text-[48px] text-error" data-icon="lock">lock</span>
        <p className="text-slate-500 text-sm font-medium">Acesso negado. Você só pode visualizar seus próprios chamados.</p>
        <Link href="/" className="text-primary font-bold text-sm hover:underline">Voltar ao Painel</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/" className="p-2 rounded-lg hover:bg-surface-container-high transition-colors text-slate-500 hover:text-primary">
          <span className="material-symbols-outlined" data-icon="arrow_back">arrow_back</span>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-[1.375rem] font-bold text-primary">
              #TK-{String(chamado.id).padStart(4, '0')}
            </h2>
            {currentStatus && (
              <span className="px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase" style={{ backgroundColor: currentStatus.cor }}>
                {currentStatus.nome}
              </span>
            )}
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase ${prioridadeCores[chamado.prioridade]}`}>
              {prioridadeLabels[chamado.prioridade]}
            </span>
          </div>
          <p className="text-sm font-medium text-slate-500 mt-1">{chamado.assunto}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">

        {/* ─── Coluna principal ─── */}
        <div className="space-y-6">
          {/* Informações Básicas (Assunto, Categoria, Prioridade, Local, Descricao) */}
          <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Assunto *</label>
                <input 
                  type="text" 
                  value={assunto} 
                  onChange={e => setAssunto(e.target.value)} 
                  className={inputClass}
                  placeholder="Título resumido do problema"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Categoria</label>
                <select
                  value={categoriaId || ''}
                  onChange={e => setCategoriaId(Number(e.target.value) || null)}
                  className={`${inputClass} appearance-none`}
                >
                  <option value="">Selecione uma categoria...</option>
                  {categoriasLista.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.nome}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Prioridade</label>
                <select
                  value={prioridade}
                  onChange={e => setPrioridade(e.target.value)}
                  className={`${inputClass} appearance-none`}
                >
                  <option value="baixa">Baixa</option>
                  <option value="media">Média</option>
                  <option value="alta">Alta</option>
                  <option value="urgente">Urgente</option>
                </select>
              </div>
              
              <div className="space-y-2 md:col-span-2">
                <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Localização / Setor</label>
                <input
                  type="text"
                  value={local}
                  onChange={e => setLocal(e.target.value)}
                  className={inputClass}
                  placeholder="Ex: Bloco B - Piso 3"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Descrição do Problema</label>
              <textarea
                rows={5}
                value={descricao}
                onChange={e => setDescricao(e.target.value)}
                className={`${inputClass} resize-y`}
                placeholder="Descreva detalhadamente o que está ocorrendo..."
              />
            </div>
          </div>

          {/* Ações / Resolução (Somente para Suporte ou Leitura para Cliente) */}
          <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow">
            <h3 className="text-lg font-bold text-primary mb-2">Ações e Resolução</h3>
            <p className="text-sm text-slate-500 mb-4 text-balanced">
              {isClient ? 'Acompanhe as ações tomadas pela equipe de suporte.' : 'Registre todas as ações tomadas para resolver este chamado.'}
            </p>
            {isClient ? (
              <div className="p-4 bg-surface-container-high rounded-xl text-sm text-slate-600 whitespace-pre-wrap min-h-[120px]">
                {acoes || 'Nenhuma ação registrada até o momento.'}
              </div>
            ) : (
              <textarea
                rows={5}
                value={acoes}
                onChange={e => setAcoes(e.target.value)}
                className={`${inputClass} resize-y`}
                placeholder="Descreva as ações tomadas, peças utilizadas, anotações do técnico..."
              />
            )}
          </div>

          {/* Alterar Status e Prioridade (OCULTO PARA CLIENTES) */}
          {!isClient && (
            <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow">
              <h3 className="text-lg font-bold text-primary mb-6">Gerenciamento</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Status</label>
                  <select
                    value={statusId || ''}
                    onChange={e => setStatusId(Number(e.target.value))}
                    className={`${inputClass} appearance-none`}
                  >
                    {statuses.map(s => (
                      <option key={s.id} value={s.id}>{s.nome}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Atribuído a</label>
                  <select
                    value={atribuidoA || ''}
                    onChange={e => setAtribuidoA(e.target.value ? Number(e.target.value) : null)}
                    className={`${inputClass} appearance-none`}
                  >
                    <option value="">Não atribuído</option>
                    {usuarios.map(u => (
                      <option key={u.id} value={u.id}>{u.nome}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

            <div className="pt-6 mt-6 border-t border-outline-variant/20 flex justify-end items-center gap-4">
              {saved && (
                <span className="text-sm font-bold text-emerald-600 flex items-center gap-1 animate-pulse">
                  <span className="material-symbols-outlined text-[16px]">check_circle</span>
                  Chamado atualizado!
                </span>
              )}
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2.5 rounded-full font-bold text-sm bg-primary text-white hover:bg-[#1a2b3c] transition-colors editorial-shadow disabled:opacity-50"
              >
                {saving ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </div>
          </div>

        {/* ─── Coluna lateral: metadados ─── */}
        <div className="space-y-6">
          <div className="bg-surface-container-lowest p-6 rounded-xl editorial-shadow">
            <h4 className="text-[0.6875rem] font-bold uppercase tracking-widest text-slate-400 mb-5">Detalhes do Chamado</h4>

            <div className="space-y-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Solicitante</p>
                <p className="text-sm font-semibold text-primary">{(chamado.criador as any)?.nome || '—'}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Técnico Responsável</p>
                <p className="text-sm font-semibold text-primary">{(chamado.atribuido as any)?.nome || 'Não atribuído'}</p>
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-6 rounded-xl editorial-shadow">
            <h4 className="text-[0.6875rem] font-bold uppercase tracking-widest text-slate-400 mb-5">Linha do Tempo</h4>

            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-primary ring-4 ring-primary/20" />
                  <div className="w-px flex-1 bg-outline-variant/30 mt-1" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Aberto em</p>
                  <p className="text-sm font-semibold text-primary">{formatDate(chamado.criado_em)}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-secondary ring-4 ring-secondary/20" />
                  <div className="w-px flex-1 bg-outline-variant/30 mt-1" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Última atualização</p>
                  <p className="text-sm font-semibold text-primary">{formatDate(chamado.atualizado_em)}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full ring-4 ${chamado.fechado_em ? 'bg-emerald-500 ring-emerald-500/20' : 'bg-slate-300 ring-slate-300/20'}`} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Fechado em</p>
                  <p className={`text-sm font-semibold ${chamado.fechado_em ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {chamado.fechado_em ? formatDate(chamado.fechado_em) : 'Ainda em aberto'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
