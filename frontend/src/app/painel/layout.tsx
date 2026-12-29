import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Barra } from '@/componentes/painel/Barra';
import { Porta } from '@/componentes/painel/Porta';

export const metadata: Metadata = { title: { default: 'Painel', template: '%s | Painel CozyPet' }, robots: { index: false, follow: false } };

export default function LayoutPainel({ children }: { children: ReactNode }) {
  return <Porta><div className="flex min-h-svh flex-col"><Barra /><main id="conteudo" className="flex-1 px-margem pt-7 pb-16">{children}</main></div></Porta>;
}
