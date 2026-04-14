'use client';

import { useState } from 'react';
import StatusOverview from "@/components/StatusOverview";
import CategoryFilters from "@/components/CategoryFilters";
import TicketTable from "@/components/TicketTable";
import FloatingActionButton from "@/components/FloatingActionButton";

export default function Home() {
  const [categoriaId, setCategoriaId] = useState<number | null>(null);

  return (
    <>
      <StatusOverview />
      <CategoryFilters selected={categoriaId} onSelect={setCategoriaId} />
      <TicketTable categoriaId={categoriaId} />
      <FloatingActionButton />
    </>
  );
}
