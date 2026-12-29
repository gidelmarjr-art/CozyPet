'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Quantidade } from '@/componentes/loja/Quantidade';
import { Foto } from '@/componentes/ui/Foto';
import { Gaveta } from '@/componentes/ui/Gaveta';
import { useProdutos } from '@/lib/ganchos';
import { plural, reais } from '@/lib/formato';
import { conferir, contar, useSacola } from '@/lib/sacola';
import { tomDe } from '@/lib/tons';

export function GavetaSacola() {
  const { linhas, aberta, abrir } = useSacola(), caminho = usePathname();
  useEffect(() => { void useSacola.persist.rehydrate(); }, []);
  useEffect(() => { abrir(false); }, [caminho, abrir]);
  return <Gaveta titulo="Sua sacola" aberta={aberta} fechar={() => abrir(false)}>{linhas.length ? <Cheia /> : <Vazia />}</Gaveta>;
}

function Vazia() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 pb-16 text-center">
      <Image src="/img/produtos/caixa.webp" alt="" width={900} height={900} sizes="220px" className="w-52" />
      <p className="mt-2 font-titulo text-h3">Ainda está vazia</p>
      <p className="mt-2 max-w-[30ch]">Escolha algo da prateleira e a caixa começa a encher.</p>
      <Link href="/produtos" onClick={() => useSacola.getState().abrir(false)} className="botao botao-1 mt-6">Ver produtos</Link>
    </div>
  );
}

function Cheia() {
  const { linhas, mudar } = useSacola(), { produtos, erro, buscar } = useProdutos();
  if (erro) return <p role="alert" className="px-6 py-8">{erro} <button type="button" className="elo" onClick={buscar}>Tentar de novo</button></p>;
  if (!produtos) return <div aria-hidden="true" className="space-y-4 px-6 py-3">{linhas.map((l) => <div key={l.id} className="h-24 rounded-2xl bg-nevoa" />)}</div>;
  const { itens, sumidos, total } = conferir(linhas, produtos);
  return (
    <>
      <ul className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-6 py-3">
        {itens.map(({ produto: p, quantidade }) => (
          <li key={p.id} className="flex items-center gap-4">
            <span className={`relative size-24 shrink-0 overflow-hidden rounded-2xl ${tomDe(p.id)}`}><Foto src={p.imagem} sizes="96px" /></span>
            <div className="min-w-0 flex-1">
              <p className="leading-snug font-semibold">{p.nome}</p>
              <div className="mt-2 flex items-center justify-between gap-3"><Quantidade nome={p.nome} valor={quantidade} maximo={p.estoque} mudar={(n) => mudar(p.id, n)} /><span className="font-bold tabular-nums">{reais(p.preco_centavos * quantidade)}</span></div>
              {quantidade >= p.estoque && <p className="mt-1 text-peq text-tinta2">{plural(p.estoque, 'unidade')} em estoque</p>}
            </div>
          </li>
        ))}
        {sumidos.map((id) => <li key={id} className="flex items-center justify-between gap-4 rounded-2xl bg-nevoa p-4"><span>Um item saiu da loja.</span><button type="button" className="elo" onClick={() => mudar(id, 0)}>Tirar da sacola</button></li>)}
      </ul>
      <div className="bg-nevoa px-6 pt-5 pb-6">
        <p className="flex items-baseline justify-between font-bold"><span>{plural(contar(linhas), 'item', 'itens')}</span><span className="text-[1.625rem] tabular-nums">{reais(total)}</span></p>
        <p className="mt-1 text-peq">Você paga só quando receber.</p>
        {itens.length > 0 && !sumidos.length ? <Link href="/finalizar" onClick={() => useSacola.getState().abrir(false)} className="botao botao-1 mt-4 w-full">Finalizar pedido</Link> : <button type="button" disabled className="botao botao-1 mt-4 w-full">Finalizar pedido</button>}
      </div>
    </>
  );
}
