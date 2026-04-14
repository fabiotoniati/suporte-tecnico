'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface StatusCount {
  nome: string;
  cor: string;
  total: number;
}

export default function Relatorios() {
  const [totalChamados, setTotalChamados] = useState(0);
  const [statusCounts, setStatusCounts] = useState<StatusCount[]>([]);
  const [categoriaCounts, setCategoriaCounts] = useState<{ nome: string; total: number }[]>([]);

  useEffect(() => {
    async function fetch() {
      // Todos os chamados com status e categoria
      const { data: chamados } = await supabase
        .from('chamados')
        .select('id, status_chamado(nome, cor), categorias(nome)');

      if (!chamados) return;
      setTotalChamados(chamados.length);

      // Agrupar por status
      const statusMap = new Map<string, StatusCount>();
      chamados.forEach((c: any) => {
        const nome = c.status_chamado?.nome || 'Sem Status';
        const cor = c.status_chamado?.cor || '#64748b';
        const existing = statusMap.get(nome);
        statusMap.set(nome, { nome, cor, total: (existing?.total || 0) + 1 });
      });
      setStatusCounts(Array.from(statusMap.values()));

      // Agrupar por categoria
      const catMap = new Map<string, number>();
      chamados.forEach((c: any) => {
        const nome = c.categorias?.nome || 'Sem Categoria';
        catMap.set(nome, (catMap.get(nome) || 0) + 1);
      });
      setCategoriaCounts(Array.from(catMap.entries()).map(([nome, total]) => ({ nome, total })));
    }
    fetch();
  }, []);

  const maiorCat = categoriaCounts.reduce((a, b) => (a.total > b.total ? a : b), { nome: '—', total: 0 });

  return (
    <>
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-[1.375rem] font-bold text-primary mb-2">Relatórios Gerenciais</h2>
          <p className="text-sm font-medium text-slate-500">Métricas de resolução e performance técnica.</p>
        </div>
      </div>

      {/* Métricas principais */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow">
          <span className="text-[0.6875rem] font-bold uppercase tracking-widest text-slate-400 block mb-4">Total de Chamados</span>
          <div className="flex items-baseline gap-2">
            <h3 className="text-[3.5rem] leading-none font-extrabold text-primary">{totalChamados}</h3>
          </div>
          <p className="text-xs font-semibold text-slate-500 mt-4 flex items-center gap-1">
            Registrados no sistema
          </p>
        </div>

        <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow">
          <span className="text-[0.6875rem] font-bold uppercase tracking-widest text-slate-400 block mb-4">Categoria Mais Demandada</span>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl leading-none font-extrabold text-primary">{maiorCat.nome}</h3>
          </div>
          <p className="text-xs font-semibold text-slate-500 mt-4 flex items-center gap-1">
            {maiorCat.total} chamado{maiorCat.total !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="bg-primary p-8 rounded-xl editorial-shadow relative overflow-hidden">
          <div className="relative z-10">
            <span className="text-[0.6875rem] font-bold uppercase tracking-widest text-white/50 block mb-4">Taxa de Resolução</span>
            <div className="flex items-baseline gap-2">
              <h3 className="text-[3.5rem] leading-none font-extrabold text-white">
                {totalChamados
                  ? Math.round(
                      ((statusCounts.find(s => s.nome === 'Resolvido')?.total || 0) +
                        (statusCounts.find(s => s.nome === 'Fechado')?.total || 0)) /
                        totalChamados *
                        100
                    )
                  : 0}
              </h3>
              <span className="text-lg font-bold text-white/50">%</span>
            </div>
            <p className="text-xs font-semibold text-emerald-300 mt-4 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">check_circle</span>
              Resolvidos + Fechados
            </p>
          </div>
        </div>
      </div>

      {/* Distribuição por Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow">
          <h3 className="text-lg font-bold text-primary mb-6">Distribuição por Status</h3>
          <div className="space-y-4">
            {statusCounts.map(status => (
              <div key={status.nome} className="flex items-center gap-4">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: status.cor }} />
                <span className="text-sm font-medium text-primary flex-1">{status.nome}</span>
                <span className="text-sm font-bold text-primary">{status.total}</span>
                <div className="w-24 h-2 bg-surface-container-high rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      backgroundColor: status.cor,
                      width: `${totalChamados ? (status.total / totalChamados) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow">
          <h3 className="text-lg font-bold text-primary mb-6">Distribuição por Categoria</h3>
          <div className="space-y-4">
            {categoriaCounts.map(cat => (
              <div key={cat.nome} className="flex items-center gap-4">
                <span className="text-sm font-medium text-primary flex-1">{cat.nome}</span>
                <span className="text-sm font-bold text-primary">{cat.total}</span>
                <div className="w-24 h-2 bg-surface-container-high rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{
                      width: `${totalChamados ? (cat.total / totalChamados) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
