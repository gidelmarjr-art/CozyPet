'use client';
import Link from 'next/link';
import { ESCOLHIDOS } from '@/componentes/inicio/Favoritos';
import { Peca, PecaVazia } from '@/componentes/loja/Peca';
import { Entra } from '@/componentes/ui/Movimento';
import { useProdutos } from '@/lib/ganchos';

/** Os escolhidos já apareceram logo acima; aqui vem o resto da prateleira. */
const VITRINE = ['comedouro', 'racao-gato', 'corda', 'bifinho', 'balanco'];
const GRANDE = 'col-span-2 row-span-2 flex';

export function Prateleira() {
  const { produtos, erro, buscar } = useProdutos();
  const ativos = produtos?.filter((p) => p.ativo) ?? [];
  // se algum destes saiu do cadastro, outro ocupa o lugar
  const vitrine = [...VITRINE.flatMap((id) => ativos.find((p) => p.id === id) ?? []), ...ativos.filter((p) => !VITRINE.includes(p.id)).sort((a, b) => Number(ESCOLHIDOS.includes(a.id)) - Number(ESCOLHIDOS.includes(b.id)))].slice(0, 5);
  return (
    <section id="prateleira" aria-labelledby="prateleira-t" className="px-margem pt-secao">
      <Entra className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <h2 id="prateleira-t">Da prateleira para casa</h2>
        <Link href="/produtos" className="elo pb-2 text-lead">Ver {ativos.length > 5 ? `os ${ativos.length} produtos` : 'todos os produtos'}</Link>
      </Entra>
      {erro
        ? <p role="alert" className="mt-10 rounded-peca bg-nevoa p-8">{erro} <button type="button" className="elo" onClick={buscar}>Tentar de novo</button></p>
        : (
          <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-4">
            {produtos
              ? vitrine.map((p, i) => <Entra key={p.id} atraso={i * 0.07} className={i ? '' : GRANDE}><Peca produto={p} grande={!i} className="w-full" /></Entra>)
              : VITRINE.map((id, i) => <PecaVazia key={id} grande={!i} className={i ? '' : GRANDE} />)}
          </div>
        )}
    </section>
  );
}
