import type { Metadata, Viewport } from 'next';
import { Caprasimo, Hanken_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import { GavetaSacola } from '@/componentes/loja/GavetaSacola';
import { Movimento } from '@/componentes/ui/Movimento';
import './globals.css';

const titulo = Caprasimo({ subsets: ['latin'], weight: '400', variable: '--fonte-titulo' });
const corpo = Hanken_Grotesk({ subsets: ['latin'], variable: '--fonte-corpo' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3200'),
  title: { default: 'CozyPet | O petshop que deixa rastro', template: '%s | CozyPet' },
  description: 'Ração, brinquedo e cuidado para cachorro, gato e passarinho, entregues em casa. Acompanhe cada passo do pedido, do balcão até a sua porta.',
  openGraph: { type: 'website', locale: 'pt_BR', siteName: 'CozyPet', images: [{ url: '/img/compartilhar.jpg', width: 1200, height: 630 }] },
};
export const viewport: Viewport = { themeColor: '#dcf3df' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${corpo.variable}`} data-scroll-behavior="smooth">
      <body>
        <a href="#conteudo" className="fixed top-3 left-3 z-70 -translate-y-24 rounded-full bg-mato px-5 py-3 font-semibold text-white focus:translate-y-0">Pular para o conteúdo</a>
        <Movimento>{children}<GavetaSacola /></Movimento>
      </body>
    </html>
  );
}
