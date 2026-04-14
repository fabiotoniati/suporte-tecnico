import Link from 'next/link';

export default function FloatingActionButton() {
  return (
    <Link href="/novo-chamado" className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-primary text-white editorial-shadow flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50 group">
      <span className="material-symbols-outlined text-2xl group-hover:rotate-90 transition-transform duration-300" data-icon="add">add</span>
      <span className="absolute right-16 bg-primary text-white text-xs font-bold py-2 px-4 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">Novo Chamado</span>
    </Link>
  );
}
