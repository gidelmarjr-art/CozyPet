import type { Metadata, Viewport } from 'next';
import { Caprasimo, Hanken_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import { GavetaSacola } from '@/componentes/loja/GavetaSacola';
import { Casca } from '@/componentes/layout/Casca';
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
export const viewport: Viewport = { themeColor: '#ffffff' };

/**
 * Antes da primeira pintura: avisa o CSS que há JavaScript e decide se a abertura passa. Passa ao abrir ou recarregar a página inicial;
 * não passa em atalho (#), no voltar do navegador, ao recarregar no meio da página nem para quem pediu menos movimento. Se a página não montar em 10 s, libera tudo.
 */
const ANTES = `(function(h){h.dataset.js='';var n=(performance.getEntriesByType('navigation')[0]||{}).type,y=0;try{y=+sessionStorage.getItem('cozypet-y');addEventListener('pagehide',function(){sessionStorage.setItem('cozypet-y',location.pathname==='/'?scrollY:0)})}catch(e){}if(location.pathname!=='/'||location.hash||n==='back_forward'||(n==='reload'&&y>innerHeight/2)||matchMedia('(prefers-reduced-motion: reduce)').matches)h.dataset.viu='';else setTimeout(function(){h.dataset.viu=''},10000)})(document.documentElement)`;

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${corpo.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: ANTES }} />
        <a href="#conteudo" className="fixed top-3 left-3 z-70 -translate-y-24 rounded-full bg-mato px-5 py-3 font-semibold text-white focus:translate-y-0">Pular para o conteúdo</a>
        <Movimento>{children}<GavetaSacola /><Casca /></Movimento>
      </body>
    </html>
  );
}
