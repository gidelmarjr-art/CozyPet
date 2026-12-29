import type { NextConfig } from 'next';

const api = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: import.meta.dirname },
  // o navegador só conversa com o endereço do site: o cookie do painel é dele mesmo, e nenhum navegador o bloqueia
  rewrites: async () => (api ? [{ source: '/api/:caminho*', destination: `${api}/:caminho*` }] : []),
};

export default config;
