'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface Counts {
  abertos: number;
  em_andamento: number;
  aguardando: number;
  resolvidos_hoje: number;
}

export default function StatusOverview() {
  const [counts, setCounts] = useState<Counts>({ abertos: 0, em_andamento: 0, aguardando: 0, resolvidos_hoje: 0 });

  useEffect(() => {
    async function fetchCounts() {
      const { data: chamados } = await supabase
        .from('chamados')
        .select('id, status_chamado(nome), criado_em');

      if (!chamados) return;

      const hoje = new Date();
      hoje.setHours(0, 0, 0, 0);

      const abertos = chamados.filter((c: any) => c.status_chamado?.nome === 'Aberto').length;
      const em_andamento = chamados.filter((c: any) => c.status_chamado?.nome === 'Em Andamento').length;
      const aguardando = chamados.filter((c: any) => c.status_chamado?.nome === 'Aguardando Aprovação').length;
      const resolvidos_hoje = chamados.filter((c: any) => {
        const isResolvido = c.status_chamado?.nome === 'Resolvido' || c.status_chamado?.nome === 'Fechado';
        return isResolvido;
      }).length;

      setCounts({ abertos, em_andamento, aguardando, resolvidos_hoje });
    }
    fetchCounts();
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
      <div className="bg-surface-container-lowest p-6 rounded-xl editorial-shadow group transition-all hover:translate-y-[-4px]">
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-primary/5 rounded-lg text-primary">
            <span className="material-symbols-outlined" data-icon="open_in_new">open_in_new</span>
          </div>
          <span className="text-[0.6875rem] font-bold uppercase tracking-widest text-slate-400">Total</span>
        </div>
        <h3 className="text-[3.5rem] leading-none font-extrabold text-primary mb-1">{pad(counts.abertos)}</h3>
        <p className="text-sm font-medium text-slate-600">Chamados Abertos</p>
      </div>

      <div className="bg-surface-container-lowest p-6 rounded-xl editorial-shadow group transition-all hover:translate-y-[-4px]">
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-primary/5 rounded-lg text-primary">
            <span className="material-symbols-outlined" data-icon="engineering" style={{ fontVariationSettings: "'FILL' 1" }}>engineering</span>
          </div>
          <span className="text-[0.6875rem] font-bold uppercase tracking-widest text-slate-400">Ativos</span>
        </div>
        <h3 className="text-[3.5rem] leading-none font-extrabold text-primary mb-1">{pad(counts.em_andamento)}</h3>
        <p className="text-sm font-medium text-slate-600">Em Atendimento</p>
      </div>

      <div className="bg-surface-container-lowest p-6 rounded-xl editorial-shadow group transition-all hover:translate-y-[-4px]">
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-tertiary-fixed rounded-lg text-on-tertiary-fixed-variant">
            <span className="material-symbols-outlined" data-icon="hourglass_top">hourglass_top</span>
          </div>
          <span className="text-[0.6875rem] font-bold uppercase tracking-widest text-slate-400">Pendente</span>
        </div>
        <h3 className="text-[3.5rem] leading-none font-extrabold text-primary mb-1">{pad(counts.aguardando)}</h3>
        <p className="text-sm font-medium text-slate-600">Aguardando Aprovação</p>
      </div>

      <div className="bg-primary p-6 rounded-xl editorial-shadow transition-all hover:translate-y-[-4px] relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-white/10 rounded-lg text-white">
              <span className="material-symbols-outlined" data-icon="check_circle" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            </div>
            <span className="text-[0.6875rem] font-bold uppercase tracking-widest text-white/50">Concluídos</span>
          </div>
          <h3 className="text-[3.5rem] leading-none font-extrabold text-white mb-1">{pad(counts.resolvidos_hoje)}</h3>
          <p className="text-sm font-medium text-white/80">Resolvidos / Fechados</p>
        </div>
        <div className="absolute -right-4 -bottom-4 opacity-10">
          <span className="material-symbols-outlined text-[100px]" data-icon="verified">verified</span>
        </div>
      </div>
    </section>
  );
}
