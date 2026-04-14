'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface Categoria {
  id: number;
  nome: string;
  icone: string;
}

interface CategoryFiltersProps {
  selected?: number | null;
  onSelect?: (id: number | null) => void;
}

export default function CategoryFilters({ selected = null, onSelect }: CategoryFiltersProps) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  useEffect(() => {
    async function fetch() {
      const { data } = await supabase.from('categorias').select('id, nome, icone').order('id');
      if (data) setCategorias(data);
    }
    fetch();
  }, []);

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-[0.6875rem] font-bold uppercase tracking-widest text-slate-400">Segmentação por Categoria</h4>
        {selected && (
          <button onClick={() => onSelect?.(null)} className="text-xs font-bold text-primary hover:underline">Limpar Filtro</button>
        )}
      </div>
      <div className="flex flex-wrap gap-4">
        {categorias.map(cat => (
          <button
            key={cat.id}
            onClick={() => onSelect?.(selected === cat.id ? null : cat.id)}
            className={`flex items-center gap-3 px-5 py-3 rounded-full font-semibold text-sm transition-all hover:scale-105 ${
              selected === cat.id
                ? 'bg-primary-fixed text-on-primary-fixed-variant'
                : 'bg-surface-container-high text-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" data-icon={cat.icone}>{cat.icone}</span>
            {cat.nome}
          </button>
        ))}
      </div>
    </section>
  );
}
