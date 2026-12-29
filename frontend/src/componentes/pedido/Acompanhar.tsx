'use client';
import Link from 'next/link';
import { animate, useMotionValue } from 'motion/react';
import { useEffect, useState } from 'react';
import { BuscaPedido } from '@/componentes/pedido/BuscaPedido';
import { Rastro } from '@/componentes/pedido/Rastro';
import { Viagem } from '@/componentes/pedido/Viagem';
import { Foto } from '@/componentes/ui/Foto';
import { JanelaAbre } from '@/componentes/ui/JanelaAbre';
import { Patinha } from '@/componentes/ui/Marca';
import { demonstracao } from '@/lib/api';
import { hora, plural, quando, reais } from '@/lib/formato';
import { useAcompanhamento, useReduz } from '@/lib/ganchos';
import { loja } from '@/lib/loja';
import { CAMINHO, encerrado, TEXTOS, type Etapa } from '@/lib/status';
import type { Acompanhamento, Notificacao, StatusPedido } from '@/lib/tipos';
import { tomDe } from '@/lib/tons';

/** Em que ponto da viagem a cena descansa enquanto o pedido está em cada status. */
const PARADA: Record<StatusPedido, number> = { recebido: 0.95, em_preparo: 1.44, saiu_para_entrega: 2.6, entregue: 3.8, cancelado: 0 };

export function Acompanhar({ id }: { id: string }) {
  const { dados, erro, lidoEm, atualizar } = useAcompanhamento(id);
  if (erro?.sumiu) return <NaoAchou id={id} />;
  if (!dados) return <Abrindo erro={erro?.texto} atualizar={atualizar} />;
  return <Pedido p={dados} erro={erro?.texto} lidoEm={lidoEm} atualizar={atualizar} />;
}

function Pedido({ p, erro, lidoEm, atualizar }: { p: Acompanhamento; erro?: string; lidoEm: number; atualizar: () => void }) {
  const t = TEXTOS[p.status], titulo = t.titulo(p.pet ? `de ${p.pet}` : `de ${p.cliente}`), cancelado = p.status === 'cancelado';
  useEffect(() => { document.title = `${t.nome}, pedido ${p.id} | CozyPet`; }, [t.nome, p.id]);
  return (
    <>
      <section aria-labelledby="pedido-t" className="capitulo relative overflow-hidden" style={{ backgroundColor: t.cor }}>
        <div key={p.status} className={`entra-linha px-margem pt-[calc(var(--topo)+2.2rem)] ${cancelado ? 'pb-16' : ''}`}>
          <h1 id="pedido-t" className="text-[clamp(2.25rem,1.2rem+4vw,4.75rem)] leading-[0.98]">{titulo}</h1>
          <p className="mt-4 max-w-[60ch] text-lead max-md:text-base">{t.recado}</p>
          {cancelado && <a href={`tel:+55${loja.telefone.replace(/\D/g, '')}`} className="botao botao-2 mt-6">Ligar para {loja.telefone}</a>}
        </div>
        {!cancelado && (
          <div className="relative mt-6 h-[clamp(420px,64svh,680px)]">
            <Cena p={p} />
            <Rastro etapa={CAMINHO.indexOf(p.status as Etapa)} className="absolute inset-x-margem bottom-6 max-md:bottom-4" />
          </div>
        )}
        <p role="status" className="sr-only">{titulo}. {t.recado}</p>
      </section>

      <div className="grid gap-x-16 gap-y-14 px-margem pt-14 pb-secao md:grid-cols-[1fr_minmax(360px,0.72fr)]">
        <section aria-labelledby="rastro-t">
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
            <h2 id="rastro-t" className="text-[clamp(1.75rem,1.4rem+1.4vw,2.75rem)]">O rastro até agora</h2>
            <Vivo erro={erro} lidoEm={lidoEm} fim={encerrado(p.status)} atualizar={atualizar} />
          </div>
          <ol className="mt-7">
            {p.historico.toReversed().map((h, i, todos) => (
              <li key={h.em + h.status} className="entra-linha flex gap-5">
                <span className="flex flex-col items-center">
                  <span className="grid size-13 shrink-0 place-items-center rounded-full" style={{ backgroundColor: TEXTOS[h.status].cor }}><Patinha className={`w-7 ${i ? 'text-tinta' : 'text-laranja'}`} /></span>
                  {i < todos.length - 1 && <span aria-hidden="true" className="my-2 flex flex-1 flex-col items-center justify-evenly text-laranja">{[-12, 12].map((g) => <Patinha key={g} className="w-3.5" />)}</span>}
                </span>
                <div className="pb-9">
                  <p className="pt-0.5 text-lead leading-tight font-bold">{TEXTOS[h.status].nome}</p>
                  <p className="mt-0.5"><time dateTime={h.em}>{quando(h.em)}</time></p>
                  <ul className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-peq text-tinta2">{h.notificacoes.map((n) => <li key={n.canal}><Aviso n={n} /></li>)}</ul>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="caixa-t" className="self-start rounded-peca bg-nevoa p-7 max-md:p-5">
          <div className="flex items-start justify-between gap-4">
            <h2 id="caixa-t" className="text-h3">Dentro da caixa</h2>
            <Copiar texto={p.id} />
          </div>
          <ul className="mt-5 space-y-3">
            {p.itens.map((i) => (
              <li key={i.produto_id} className="flex items-center gap-4">
                <span className={`relative size-18 shrink-0 overflow-hidden rounded-2xl ${tomDe(i.produto_id)}`}><Foto src={i.imagem} sizes="72px" /></span>
                <span className="flex-1 leading-snug">{i.quantidade > 1 && <strong>{i.quantidade} × </strong>}{i.nome}</span>
                <span className="font-semibold tabular-nums">{reais(i.preco_centavos * i.quantidade)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 flex items-baseline justify-between font-bold"><span>{p.status === 'entregue' ? 'Total' : cancelado ? 'Nada foi cobrado' : 'Total a pagar na entrega'}</span><span className={`text-[1.625rem] tabular-nums ${cancelado ? 'line-through' : ''}`}>{reais(p.total_centavos)}</span></p>
          {demonstracao && !encerrado(p.status) && <p className="mt-6 rounded-2xl bg-white p-5">Este é um pedido de demonstração. Abra o <Link href="/painel" target="_blank" className="elo">painel da loja</Link> em outra aba, mude o status e veja esta página andar.</p>}
        </section>
      </div>
    </>
  );
}

/** A mesma viagem da página inicial, parada no status do pedido. Quando o status muda, a cena anda até o próximo ponto. */
function Cena({ p }: { p: Acompanhamento }) {
  const reduz = useReduz(), parada = PARADA[p.status], h = useMotionValue(Math.max(0, parada - 0.95));
  useEffect(() => {
    if (reduz) { h.set(parada); return; }
    const a = animate(h, parada, { duration: Math.min(3.4, 0.5 + Math.abs(parada - h.get()) * 1.9), ease: 'linear' });
    return () => a.stop();
  }, [h, parada, reduz]);
  return <Viagem h={h} itens={p.itens.map((i) => i.imagem)} className="absolute inset-x-0 top-0 bottom-19 max-md:bottom-24" />;
}

const CANAL = { whatsapp: 'WhatsApp', email: 'E-mail' } as const;
/** O estado da task do Celery para cada aviso. */
function Aviso({ n }: { n: Notificacao }) {
  if (n.situacao === 'na_fila') return <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="pulsa size-2.5 rounded-full bg-laranja" />{CANAL[n.canal]} na fila de envio</span>;
  if (n.situacao === 'falhou') return <span className="text-erro">{CANAL[n.canal]} não foi entregue</span>;
  return <span>{CANAL[n.canal]} enviado{n.enviada_em && ` às ${hora(n.enviada_em)}`}</span>;
}

/** Mostra que a página está viva: há quanto tempo leu o status. */
function Vivo({ erro, lidoEm, fim, atualizar }: { erro?: string; lidoEm: number; fim: boolean; atualizar: () => void }) {
  const [agora, setAgora] = useState(lidoEm);
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (erro) return <p role="alert" className="font-semibold text-erro">Sem conexão. <button type="button" className="elo" onClick={atualizar}>Tentar agora</button></p>;
  if (fim) return null;
  const s = Math.max(0, Math.round((agora - lidoEm) / 1000));
  return <p className="flex items-center gap-2.5 text-peq"><span aria-hidden="true" className="pulsa size-2.5 rounded-full bg-folha" />{s < 2 ? 'Atualizado agora' : `Atualizado há ${plural(s, 'segundo')}`}</p>;
}

function Copiar({ texto }: { texto: string }) {
  const [feito, setFeito] = useState(false);
  useEffect(() => { if (!feito) return; const t = setTimeout(() => setFeito(false), 1800); return () => clearTimeout(t); }, [feito]);
  return <button type="button" onClick={() => { void navigator.clipboard?.writeText(texto).then(() => setFeito(true), () => {}); }} className="botao min-h-11 bg-white px-4" aria-label={`Copiar o código ${texto}`}><span aria-live="polite">{feito ? 'Copiado' : texto}</span></button>;
}

function Abrindo({ erro, atualizar }: { erro?: string; atualizar: () => void }) {
  return (
    <section className="flex min-h-[82svh] flex-col items-center justify-center bg-menta px-margem text-center">
      {erro
        ? <><h1 className="text-h2">Perdemos o sinal</h1><p role="alert" className="mt-4 max-w-[44ch] text-lead">{erro}</p><button type="button" onClick={atualizar} className="botao botao-1 mt-7">Tentar de novo</button></>
        : <><Patinha className="pulsa w-16 text-laranja" /><h1 className="mt-5 text-h3">Procurando o rastro</h1></>}
    </section>
  );
}

function NaoAchou({ id }: { id: string }) {
  return (
    <section className="grid min-h-svh items-end gap-x-10 overflow-hidden bg-ceu px-margem pt-32 md:grid-cols-2">
      <div className="self-center pb-12">
        <h1 className="text-h2">O rastro sumiu</h1>
        <p className="mt-5 mb-8 max-w-[40ch] text-lead">Nenhum pedido com o código <strong className="whitespace-nowrap">{id}</strong>. Confira as letras na mensagem do WhatsApp e tente outra vez.</p>
        <BuscaPedido />
      </div>
      <JanelaAbre pet="cachorro" fundo="bg-folha" aba="bg-laranja text-white" logo sizes="(max-width: 900px) 74vw, 34vw" className="mb-32 w-[min(100%,60svh,500px)] justify-self-center" />
    </section>
  );
}
