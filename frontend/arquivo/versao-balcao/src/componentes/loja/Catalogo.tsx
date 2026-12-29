'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Peca, PecaVazia } from '@/componentes/loja/Peca';
import { Patinha } from '@/componentes/ui/Marca';
import { plural } from '@/lib/formato';
import { useProdutos } from '@/lib/ganchos';
import type { Pet } from '@/lib/tipos';

const FILTROS = [
  ['todos', 'Tudo', 'Tudo da prateleira', 'bg-laranja', 'bg-menta'],
  ['cachorro', 'Cachorro', 'Para o seu cachorro', 'bg-folha', 'bg-pessego'],
  ['gato', 'Gato', 'Para o seu gato', 'bg-laranja', 'bg-ceu'],
  ['passaro', 'Passarinho', 'Para o seu passarinho', 'bg-mato', 'bg-sol'],
] as const;
const SERVE: Record<string, readonly Pet[]> = { cachorro: ['cachorro', 'cachorro_gato'], gato: ['gato', 'cachorro_gato'], passaro: ['passaro'] };

/** Vitrine completa. O filtro mora no endereço (`?pet=gato`), então dá para compartilhar e voltar. */
export function Catalogo() {
  const pet = useSearchParams().get('pet') ?? 'todos';
  const { produtos, erro, buscar } = useProdutos();
  const [, , titulo, , fundo] = FILTROS.find(([id]) => id === pet) ?? FILTROS[0];
  const lista = produtos?.filter((p) => p.ativo && (SERVE[pet]?.includes(p.pet) ?? true));
  return (
    <>
      <div className={`capitulo grid items-end gap-x-10 gap-y-8 px-margem pt-[calc(76px+3rem)] md:grid-cols-[1fr_auto] ${fundo}`}>
        <div className="md:pb-10">
          <h1 className="text-h2">{titulo}</h1>
          <p aria-live="polite" className="mt-3 text-lead">{lista ? `${plural(lista.length, 'produto')} para receber em casa` : 'Abrindo a prateleira'}</p>
        </div>
        <nav aria-label="Filtrar por bicho" className="grid grid-cols-4 gap-3 max-md:max-w-[480px] max-md:gap-2">
          {FILTROS.map(([id, nome, , cor]) => (
            <Link key={id} href={id === 'todos' ? '/produtos' : `/produtos?pet=${id}`} scroll={false} aria-current={id === pet ? 'true' : undefined} className="filtro text-center font-semibold max-md:text-peq">
              <span className="block pb-2">{nome}</span>
              <span className={`arco relative block h-34 w-28 overflow-hidden max-md:aspect-[4/5] max-md:h-auto max-md:w-full ${cor}`}>
                {id === 'todos' ? <Patinha className="absolute inset-x-0 bottom-[22%] mx-auto w-1/2 text-white" /> : <Image src={`/img/fotos/${id}.webp`} alt="" fill sizes="140px" className="translate-y-[8%] scale-90 object-cover object-top" />}
              </span>
            </Link>
          ))}
        </nav>
      </div>
      <section aria-label="Produtos" className="px-margem pt-10 pb-secao">
        {erro
          ? <p role="alert" className="rounded-peca bg-nevoa p-8">{erro} <button type="button" className="elo" onClick={buscar}>Tentar de novo</button></p>
          : lista?.length === 0
            ? <p className="rounded-peca bg-nevoa p-8">Nada por aqui no momento. <Link href="/produtos" className="elo">Ver tudo da prateleira</Link></p>
            : (
              <div className={`grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-4 md:gap-y-12 ${lista && lista.length < 3 ? '' : 'md:grid-cols-4'}`}>
                {lista ? lista.map((p, i) => <div key={`${pet}-${p.id}`} className="entra-linha" style={{ animationDelay: `${Math.min(i, 7) * 55}ms` }}><Peca produto={p} logo={i < 4} /></div>) : Array.from({ length: 8 }, (_, i) => <PecaVazia key={i} />)}
              </div>
            )}
      </section>
    </>
  );
}
