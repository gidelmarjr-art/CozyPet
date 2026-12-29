import Image from 'next/image';
import Link from 'next/link';
import { Pousa } from '@/componentes/ui/Movimento';
import { Patinha } from '@/componentes/ui/Marca';
import { loja } from '@/lib/loja';

const COLUNAS = [
  ['Loja', [['/produtos', 'Todos os produtos'], ['/produtos?pet=cachorro', 'Para cachorro'], ['/produtos?pet=gato', 'Para gato'], ['/produtos?pet=passaro', 'Para passarinho']]],
  ['Pedido', [['/rastreio', 'Rastrear pedido'], ['/#caminho', 'Como chega'], ['/#duvidas', 'Dúvidas'], ['/painel', 'Painel da loja']]],
] as const;

export function Rodape() {
  return (
    <footer className="escuro bg-mato px-margem pt-20 pb-8 text-white">
      <div className="grid gap-12 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="max-w-[24ch] font-titulo text-h3">Do balcão até a sua porta, sem perder o rastro.</p>
          <address className="mt-6 not-italic">
            <p>{loja.endereco}</p>
            <p>{loja.horario}</p>
            <p><a className="elo" href={`tel:+55${loja.telefone.replace(/\D/g, '')}`}>{loja.telefone}</a></p>
          </address>
        </div>
        {COLUNAS.map(([titulo, elos]) => (
          <nav key={titulo} aria-label={titulo}>
            <p className="font-bold">{titulo}</p>
            <ul className="mt-3">{elos.map(([href, nome]) => <li key={href}><Link href={href} className="inline-block py-1.5 text-menta hover:text-white">{nome}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <div aria-hidden="true" className="relative mt-[14vw] font-titulo text-[24.4vw] leading-[0.8] tracking-[-0.035em] whitespace-nowrap text-menta select-none">
        CozyPet
        <Pousa className="absolute bottom-[0.715em] left-[2.39em] w-[0.5em]"><Image src="/img/fotos/passaro.webp" alt="" width={787} height={978} sizes="13vw" className="block w-full" /></Pousa>
        <Pousa atraso={0.25} className="absolute bottom-[0.45em] left-[1.27em] w-[0.38em]"><Image src="/img/produtos/ratinho.webp" alt="" width={1024} height={1024} sizes="10vw" className="block w-full" /></Pousa>
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 text-peq text-menta">
        <p>© 2026 CozyPet. Projeto de demonstração, com produtos e preços fictícios.</p>
        <a href="#conteudo" className="inline-flex items-center gap-2 py-2 font-semibold text-white"><Patinha className="w-5 text-laranja" /> Voltar ao topo</a>
      </div>
    </footer>
  );
}
