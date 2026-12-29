import type { Metadata } from 'next';
import { Topo } from '@/componentes/layout/Topo';
import { Finalizar } from '@/componentes/loja/Finalizar';

export const metadata: Metadata = { title: 'Finalizar pedido', robots: { index: false } };

export default function Pagina() {
  return <><Topo /><main id="conteudo" className="min-h-svh px-margem pt-[calc(var(--topo)+2.5rem)] pb-24"><Finalizar /></main></>;
}
