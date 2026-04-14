'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import TicketTable from "@/components/TicketTable";
import CategoryFilters from "@/components/CategoryFilters";
import FloatingActionButton from "@/components/FloatingActionButton";

export default function MeusChamados() {
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const { user } = useAuth();

  return (
    <>
      <div className="mb-8">
        <h2 className="text-[1.375rem] font-bold text-primary mb-2">Meus Chamados</h2>
        <p className="text-sm font-medium text-slate-500">Histórico de chamados criados ou atribuídos a você.</p>
      </div>

      <CategoryFilters selected={categoriaId} onSelect={setCategoriaId} />
      <TicketTable 
        title={`Chamados Ativos (${user?.nome || '...'})`} 
        categoriaId={categoriaId} 
        apenasUsuario={user?.id || null} 
      />

      <FloatingActionButton />
    </>
  );
}
