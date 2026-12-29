import Image from 'next/image';
import Link from 'next/link';
import { Pincel } from '@/componentes/layout/Pincel';
import { BuscaPedido } from '@/componentes/pedido/BuscaPedido';
import { Patinha } from '@/componentes/ui/Marca';
import { Titulo } from '@/componentes/ui/Movimento';
import { Pilula } from '@/componentes/ui/Pilula';
import { loja } from '@/lib/loja';

const COLUNAS = [
  ['Loja', [['/produtos', 'Todos os produtos'], ['/produtos?pet=cachorro', 'Para cachorro'], ['/produtos?pet=gato', 'Para gato'], ['/produtos?pet=passaro', 'Para passarinho']]],
  ['Pedido', [['/rastreio', 'Rastrear pedido'], ['/#caminho', 'Como chega'], ['/#duvidas', 'Dúvidas'], ['/painel', 'Painel da loja']]],
] as const;

/** `fundo` é a cor da seção de cima, para a curva da foto nascer dela. `compra` troca a busca do pedido pelo convite à loja. */
export function Rodape({ fundo = 'fill-white', compra = false }: { fundo?: string; compra?: boolean }) {
  return (
    <footer data-cursor="some" className="escuro relative overflow-clip bg-mato text-white">
      <div className="rodape-foto"><Image src="/img/fotos/tapete.webp" alt="Caramelo deitado no tapete da sala com a gata encostada nele, a bolinha laranja ao lado e a caixa da entrega aberta ao fundo" fill sizes="100vw" className="object-cover object-[46%_30%]" /></div>
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true" className={`absolute inset-x-0 -top-px h-[9vw] w-full ${fundo}`}><path d="M0 0H100V10C72 -1.6 28 -1.6 0 10Z" /></svg>
      <Pincel />
      <div className="relative px-margem pt-[clamp(390px,39vw,660px)] pb-9">
        <div className="grid items-end gap-x-12 gap-y-7 pb-14 md:grid-cols-[1fr_auto]">
          <Titulo>{compra ? 'Acabou a ração?\nA gente leva outra' : 'Já pediu?\nSiga o rastro da caixa'}</Titulo>
          {compra ? <Pilula href="/produtos" tom="cheia" className="md:min-w-[320px] max-md:justify-self-start">Ver os produtos</Pilula> : <div className="md:w-[400px]"><BuscaPedido escuro /></div>}
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-11 border-t-2 border-mato2 pt-14 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="max-md:col-span-2">
            <p className="font-titulo text-h3">CozyPet</p>
            <address className="mt-4 not-italic"><p>{loja.endereco}</p><p><a className="elo inline-block py-1" href={`tel:+55${loja.telefone.replace(/\D/g, '')}`}>{loja.telefone}</a></p></address>
          </div>
          {COLUNAS.map(([titulo, elos]) => (
            <nav key={titulo} aria-label={titulo}>
              <p className="font-bold">{titulo}</p>
              <ul className="mt-3">{elos.map(([href, nome]) => <li key={href}><Link href={href} className="inline-block py-1.5 text-menta hover:text-white">{nome}</Link></li>)}</ul>
            </nav>
          ))}
          <div className="max-md:col-span-2"><p className="font-bold">Horário</p><p className="mt-4 max-w-[18ch] text-menta">{loja.horario}</p></div>
        </div>
        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 text-peq text-menta">
          <p>© 2026 CozyPet. Projeto de demonstração, com produtos e preços fictícios.</p>
          <a href="#conteudo" className="inline-flex items-center gap-2 py-2 font-semibold text-white"><Patinha className="w-5 text-laranja" /> Voltar ao topo</a>
        </div>
      </div>
    </footer>
  );
}
