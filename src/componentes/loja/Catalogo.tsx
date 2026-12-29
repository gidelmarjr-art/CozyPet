'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, type CSSProperties } from 'react';
import { Peca, PecaVazia } from '@/componentes/loja/Peca';
import { Titulo } from '@/componentes/ui/Movimento';
import { TRIO, serve, useBicho, type Morador } from '@/lib/bichos';
import { plural } from '@/lib/formato';
import { useProdutos } from '@/lib/ganchos';

const TODOS = { id: 'todos', nome: 'Tudo', titulo: 'Tudo da prateleira', fundo: 'var(--color-folha)' };
const FILTROS = [TODOS, ...TRIO.map(({ id, nome, fundo }) => ({ id, nome, fundo, titulo: `Para o seu ${nome.toLowerCase()}` }))];
/** Foto de cada um no cartão: [largura, altura, onde o corpo acaba, largura na tela quando está só, largura em grupo]. */
const FOTO: Record<Morador, [number, number, number, string, string]> = { cachorro: [736, 993, 0.851, '86%', '86%'], gato: [856, 1005, 0.9125, '96%', '82%'], passaro: [787, 978, 1, '84%', '70%'] };

/** Vitrine completa. O filtro mora no endereço (`?pet=gato`), então dá para compartilhar e voltar. */
export function Catalogo() {
  const pet = useSearchParams().get('pet') ?? 'todos', { produtos, erro, buscar } = useProdutos(), escolher = useBicho((s) => s.escolher);
  const qual = Math.max(0, FILTROS.findIndex((f) => f.id === pet)), agora = FILTROS[qual]!, turma: Morador[] = qual ? [agora.id as Morador] : ['gato', 'cachorro', 'passaro'];
  const lista = produtos?.filter((p) => p.ativo && serve(p, pet));
  useEffect(() => { if (qual) escolher(FILTROS[qual]!.id as Morador); }, [qual, escolher]); // a página inicial lembra de quem era
  return (
    <>
      <div className="px-[34px] pt-[calc(var(--topo)+6px)] max-md:px-3">
        <div className="vitrine escuro" data-so={qual ? '' : undefined} style={{ '--fundo': agora.fundo } as CSSProperties}>
          <div className="flex flex-col items-start gap-7 min-[1181px]:min-h-[clamp(210px,21vw,320px)] min-[1181px]:justify-between">
            <div>
              <Titulo key={agora.id} como="h1" className="text-h2">{agora.titulo}</Titulo>
              <p aria-live="polite" className="mt-3 text-lead">{lista ? `${plural(lista.length, 'produto')} para receber em casa` : 'Abrindo a prateleira'}</p>
            </div>
            <nav aria-label="Filtrar por bicho" className="abas text-tinta max-md:-mx-3 max-md:w-[calc(100%+24px)] max-md:p-1.5 max-md:before:inset-y-1.5 max-md:before:left-1.5 max-md:before:w-[calc((100%-12px)/4)] max-md:[&>*]:min-h-12 max-md:[&>*]:min-w-0 max-md:[&>*]:px-0 max-md:[&>*]:text-[0.875rem]" style={{ '--n': 4, '--qual': qual, backgroundColor: '#fff' } as CSSProperties}>
              {FILTROS.map((f) => <Link key={f.id} href={f.id === 'todos' ? '/produtos' : `/produtos?pet=${f.id}`} scroll={false} aria-current={f.id === agora.id ? 'true' : undefined}>{f.nome}</Link>)}
            </nav>
          </div>
          <div className="vitrine-turma" aria-hidden="true">
            {turma.map((t, i) => { const [l, a, corte, so, junto] = FOTO[t]; return <div key={`${agora.id}-${t}`} style={{ '--i': i, height: qual ? so : junto, aspectRatio: `${l}/${a * corte}`, marginLeft: i ? '-3%' : 0 } as CSSProperties}><Image src={`/img/fotos/${t}.webp`} alt="" width={l} height={a} sizes="(max-width: 900px) 50vw, 26vw" loading="eager" className="block w-full max-w-none" /></div>; })}
          </div>
        </div>
      </div>
      <section aria-label="Produtos" className="px-margem pt-[clamp(56px,7vw,104px)] pb-secao">
        {erro
          ? <p role="alert" className="rounded-peca bg-nevoa p-8">{erro} <button type="button" className="elo" onClick={buscar}>Tentar de novo</button></p>
          : lista?.length === 0
            ? <p className="rounded-peca bg-nevoa p-8">Nada por aqui no momento. <Link href="/produtos" className="elo">Ver tudo da prateleira</Link></p>
            : (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6 xl:grid-cols-4">
                {lista ? lista.map((p, i) => <div key={`${pet}-${p.id}`} className="entra-linha" style={{ animationDelay: `${Math.min(i, 7) * 55}ms` }}><Peca produto={p} logo={i < 4} sizes="(max-width: 900px) 50vw, 25vw" /></div>) : Array.from({ length: 8 }, (_, i) => <PecaVazia key={i} />)}
              </div>
            )}
      </section>
    </>
  );
}
