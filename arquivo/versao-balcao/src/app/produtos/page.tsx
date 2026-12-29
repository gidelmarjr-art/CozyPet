import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Rodape } from '@/componentes/layout/Rodape';
import { Topo } from '@/componentes/layout/Topo';
import { Catalogo } from '@/componentes/loja/Catalogo';

export const metadata: Metadata = { title: 'Produtos', description: 'Ração, brinquedo, cama e cuidado para cachorro, gato e passarinho.' };

export default function Pagina() {
  return (
    <>
      <Topo />
      <main id="conteudo" className="min-h-svh"><Suspense><Catalogo /></Suspense></main>
      <Rodape />
    </>
  );
}
