'use client';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Peca, PecaVazia } from '@/componentes/loja/Peca';
import { Risco, Titulo, Vista } from '@/componentes/ui/Movimento';
import { Setas } from '@/componentes/ui/Pilula';
import { TRIO, serve, useBicho } from '@/lib/bichos';
import { useProdutos } from '@/lib/ganchos';

const espera = (i: number) => ({ '--d': `${i * 0.1}s` }) as CSSProperties;

/** A vitrine muda com o bicho escolhido, aqui ou na primeira tela. */
export function Prateleira() {
  const { pet, escolher } = useBicho(), { produtos, erro, buscar } = useProdutos();
  const lista = produtos?.filter((p) => p.ativo && serve(p, pet)).sort((a, b) => Number(b.pet === pet) - Number(a.pet === pet)).slice(0, 5), qual = TRIO.findIndex((t) => t.id === pet);
  return (
    <section id="prateleira" aria-labelledby="prateleira-t" className="bg-white px-margem pt-[clamp(24px,4vw,64px)] pb-[clamp(40px,5vw,76px)]">
      <div className="grid items-end gap-x-16 gap-y-8 md:grid-cols-[1fr_minmax(280px,30%)]">
        <div>
          <div className="relative w-fit">
            <Titulo id="prateleira-t">{'Direto da prateleira\npara a sua casa'}</Titulo>
            <Risco tipo="raios" className="absolute bottom-[calc(100%-0.6rem)] left-[calc(100%-1rem)] w-[clamp(44px,5vw,76px)] rotate-[38deg] max-md:hidden" />
          </div>
          <div role="group" aria-label="Para quem é?" className="abas mt-9 w-fit max-md:w-full max-md:[&>*]:px-2" style={{ '--n': 3, '--qual': qual } as CSSProperties}>
            {TRIO.map((t) => <button key={t.id} type="button" aria-pressed={t.id === pet} onClick={() => escolher(t.id)}><Image src={`/img/vivos/${t.id}-rosto.webp`} alt="" width={160} height={160} sizes="40px" className="w-9 max-md:hidden" />{t.nome}</button>)}
          </div>
        </div>
        <p className="text-lead">Escolha para quem é e ponha na sacola. A gente confere, fecha a caixa e leva.</p>
      </div>
      {erro
        ? <p role="alert" className="mt-12 rounded-peca bg-nevoa p-8">{erro} <button type="button" className="elo" onClick={buscar}>Tentar de novo</button></p>
        : (
          <Vista limiar={0.08} className="mt-[clamp(32px,4.4vw,64px)] grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-[clamp(16px,2.6vw,40px)]">
            {lista
              ? <>
                {lista.map((p, i) => <div key={`${pet}-${p.id}`} className="sobe" style={espera(i % 3)}><div className="entra-linha h-full" style={{ animationDelay: `${i * 60}ms` }}><Peca produto={p} /></div></div>)}
                <div key={`${pet}-tudo`} className="sobe" style={espera(lista.length % 3)}>
                  <Link href={`/produtos?pet=${pet}`} className="group relative isolate flex h-full min-h-60 flex-col justify-between overflow-hidden rounded-peca bg-mato p-7 text-white max-md:p-4">
                    <span className="relative z-1 max-w-[9ch] font-titulo text-[clamp(1.5rem,2.7vw,2.5rem)] leading-[1.05]">{TRIO[qual]!.ver}</span>
                    <Image src={`/img/fotos/${pet}.webp`} alt="" width={800} height={1000} sizes="(max-width: 900px) 46vw, 26vw" className={`absolute -z-1 w-[72%] transition-transform duration-700 ease-saida group-hover:-translate-y-[4%] ${pet === 'passaro' ? 'right-[-8%] bottom-[-4%]' : 'right-[-7%] bottom-[-14%]'}`} />
                    <span className="redondo size-13 max-md:size-11" aria-hidden="true"><Setas /></span>
                  </Link>
                </div>
              </>
              : [0, 1, 2, 3, 4, 5].map((i) => <PecaVazia key={i} />)}
          </Vista>
        )}
    </section>
  );
}
