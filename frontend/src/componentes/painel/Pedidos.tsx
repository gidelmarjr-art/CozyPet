'use client';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Gaveta } from '@/componentes/ui/Gaveta';
import { recado } from '@/lib/api';
import { ha, plural, quando, reais } from '@/lib/formato';
import { usePedidos } from '@/lib/ganchos';
import { encerrado, podeMudar, proximo, TEXTOS } from '@/lib/status';
import type { Notificacao, Pedido, StatusPedido } from '@/lib/tipos';

const FILA = ['recebido', 'em_preparo', 'saiu_para_entrega'] as const;
const VAZIO = { recebido: 'Nenhum pedido novo.', em_preparo: 'Nada na bancada.', saiu_para_entrega: 'Ninguém na rua.' } as const;
const CANAL = { whatsapp: 'WhatsApp', email: 'E-mail' } as const;
const SAIDA = [0.23, 1, 0.32, 1] as const;
const quem = (p: Pedido) => (p.cliente.pet ? `${p.cliente.nome} e ${p.cliente.pet}` : p.cliente.nome);
const itens = (p: Pedido) => p.itens.map((i) => (i.quantidade > 1 ? `${i.quantidade} × ${i.nome}` : i.nome)).join(', ');

/** Tempo relativo que anda sozinho. */
function useRelogio() {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 20_000); return () => clearInterval(t); }, []);
  return agora;
}

export function Pedidos() {
  const { pedidos, erro, mudar, ler } = usePedidos(), agora = useRelogio();
  const [aberto, setAberto] = useState<string | null>(null), [mudando, setMudando] = useState<string | null>(null), [falha, setFalha] = useState('');
  const detalhe = pedidos?.find((p) => p.id === aberto);
  const andar = async (p: Pedido, status: StatusPedido) => {
    setMudando(p.id); setFalha('');
    try { await mudar(p.id, status); } catch (e) { setFalha(`${p.id}: ${recado(e)}`); }
    setMudando(null);
  };
  const de = (s: StatusPedido) => pedidos?.filter((p) => p.status === s).toSorted((a, b) => a.criado_em.localeCompare(b.criado_em)) ?? [];
  const feitos = pedidos?.filter((p) => encerrado(p.status)).toSorted((a, b) => b.atualizado_em.localeCompare(a.atualizado_em)) ?? [];
  const separar = de('recebido').length + de('em_preparo').length;

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
        <h1 className="text-[1.75rem]">Pedidos</h1>
        <p aria-live="polite">{pedidos ? (separar ? `${plural(separar, 'pedido')} para separar, ${de('saiu_para_entrega').length} na rua` : 'Tudo separado') : 'Abrindo a fila'}</p>
      </div>
      {(falha || erro) && <p role="alert" className="mt-4 rounded-xl bg-pessego px-4 py-3 font-semibold">{falha || erro} {erro && !falha && <button type="button" className="elo" onClick={ler}>Tentar de novo</button>}</p>}

      <div className="mt-5 grid gap-4 xl:grid-cols-[3fr_minmax(290px,1fr)]">
        <LayoutGroup>
          <div className="grid gap-4 md:grid-cols-3">
            {FILA.map((s) => (
              <section key={s} aria-labelledby={`f-${s}`} className="rounded-2xl p-2" style={{ backgroundColor: TEXTOS[s].cor }}>
                <h2 id={`f-${s}`} className="flex items-baseline justify-between px-2 pt-1 pb-3 font-corpo text-base font-bold tracking-normal">{TEXTOS[s].nome}<span className="tabular-nums">{pedidos ? de(s).length : ''}</span></h2>
                <ul className="space-y-2">
                  <AnimatePresence initial={false} mode="popLayout">
                    {de(s).map((p) => (
                      <motion.li key={p.id} layout layoutId={p.id} transition={{ duration: 0.45, ease: SAIDA }} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="rounded-xl bg-white p-4">
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="font-corpo text-base font-bold tracking-normal">{p.id}</h3>
                          <span className="text-[0.875rem] text-tinta2" title={quando(p.atualizado_em)}>{ha(p.atualizado_em, agora) === 'agora' ? 'agora' : `há ${ha(p.atualizado_em, agora)}`}</span>
                        </div>
                        <p className="mt-0.5">{quem(p)}</p>
                        <p className="mt-2 text-peq text-tinta2">{itens(p)}</p>
                        <p className="mt-1 text-peq text-tinta2">{p.cliente.endereco}</p>
                        <div className="mt-3.5 flex flex-wrap items-center gap-2">
                          <button type="button" disabled={mudando === p.id} onClick={() => { const n = proximo(p.status); if (n) void andar(p, n); }} className="botao botao-2 min-h-11 flex-1 px-4 text-peq">{TEXTOS[s].avancar}</button>
                          <button type="button" onClick={() => setAberto(p.id)} className="botao botao-3 min-h-11 px-4 text-peq max-[1500px]:flex-1" aria-label={`Detalhes do pedido ${p.id}`}>Detalhes</button>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                  {pedidos && !de(s).length && <li className="px-2 pb-3 text-peq">{VAZIO[s]}</li>}
                  {!pedidos && [0, 1].map((i) => <li key={i} aria-hidden="true" className="h-40 rounded-xl bg-white/60" />)}
                </ul>
              </section>
            ))}
          </div>
        </LayoutGroup>
        <Avisos pedidos={pedidos ?? []} agora={agora} />
      </div>

      <section aria-labelledby="feitos-t" className="mt-10">
        <h2 id="feitos-t" className="font-corpo text-lead font-bold tracking-normal">Encerrados</h2>
        {pedidos && !feitos.length && <p className="mt-2 text-tinta2">Os pedidos entregues e cancelados aparecem aqui.</p>}
        <ul className="mt-2">
          {feitos.map((p) => (
            <li key={p.id} className="border-t border-nevoa2 first:border-t-0">
              <button type="button" onClick={() => setAberto(p.id)} className="grid w-full grid-cols-[7.5rem_1fr_9rem_10rem_7rem] items-center gap-x-4 rounded-lg px-2 py-3 text-left transition-colors hover:bg-nevoa max-md:grid-cols-[1fr_auto]">
                <span className="font-bold">{p.id}</span>
                <span className="max-md:order-3 max-md:text-peq">{quem(p)}</span>
                <span className="max-md:order-2 max-md:text-right"><span className="rounded-full px-2.5 py-0.5 text-[0.875rem] font-semibold" style={{ backgroundColor: p.status === 'cancelado' ? 'var(--color-nevoa2)' : TEXTOS[p.status].cor }}>{TEXTOS[p.status].nome}</span></span>
                <span className="text-peq text-tinta2 max-md:hidden">{quando(p.atualizado_em)}</span>
                <span className="text-right font-semibold tabular-nums max-md:order-4 max-md:text-peq">{reais(p.total_centavos)}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <Gaveta titulo={detalhe?.id ?? 'Pedido'} aberta={!!detalhe} fechar={() => setAberto(null)}>
        {detalhe && <Detalhe key={detalhe.id} p={detalhe} ocupado={mudando === detalhe.id} andar={andar} />}
      </Gaveta>
    </>
  );
}

const SITUACAO: Record<Notificacao['situacao'], string> = { na_fila: 'na fila', enviada: 'enviado', falhou: 'falhou' };

/** As tasks do Celery à vista: cada mudança de status põe um aviso por canal nesta fila. */
function Avisos({ pedidos, agora }: { pedidos: Pedido[]; agora: number }) {
  const todos = pedidos.flatMap((p) => p.historico.flatMap((h) => h.notificacoes.map((n) => ({ ...n, id: `${p.id}-${h.status}-${n.canal}`, nome: p.cliente.nome.split(' ')[0], status: h.status, em: h.em })))).toSorted((a, b) => b.em.localeCompare(a.em));
  const fila = todos.filter((n) => n.situacao === 'na_fila').length;
  return (
    <section aria-labelledby="avisos-t" className="rounded-2xl border border-nevoa2 p-4">
      <h2 id="avisos-t" className="flex items-baseline justify-between font-corpo text-base font-bold tracking-normal">Avisos ao cliente<span aria-live="polite" className="text-[0.875rem] font-normal">{fila ? `${fila} na fila` : 'fila vazia'}</span></h2>
      <ul className="mt-2">
        {todos.slice(0, 8).map((n) => (
          <li key={n.id} className="entra-linha flex items-start justify-between gap-3 border-t border-nevoa2 py-2.5 text-peq first:border-t-0">
            <span><span className="block font-semibold">{CANAL[n.canal]} para {n.nome}</span><span className="text-tinta2">{TEXTOS[n.status].nome}, {ha(n.em, agora) === 'agora' ? 'agora' : `há ${ha(n.em, agora)}`}</span></span>
            <span className={`flex items-center gap-1.5 whitespace-nowrap ${n.situacao === 'falhou' ? 'font-semibold text-erro' : 'text-tinta2'}`}>{n.situacao === 'na_fila' && <span aria-hidden="true" className="pulsa size-2.5 rounded-full bg-laranja" />}{SITUACAO[n.situacao]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Detalhe({ p, ocupado, andar }: { p: Pedido; ocupado: boolean; andar: (p: Pedido, s: StatusPedido) => Promise<void> }) {
  const [certeza, setCerteza] = useState(false), n = proximo(p.status), t = TEXTOS[p.status];
  return (
    <>
      <div className="flex-1 space-y-7 overflow-y-auto px-6 py-2 max-md:px-5">
        <p><span className="rounded-full px-3 py-1 font-semibold" style={{ backgroundColor: p.status === 'cancelado' ? 'var(--color-nevoa2)' : t.cor }}>{t.nome}</span></p>
        <dl className="grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-2">
          <dt className="text-tinta2">Cliente</dt><dd>{quem(p)}</dd>
          <dt className="text-tinta2">WhatsApp</dt><dd><a className="elo" href={`tel:+55${p.cliente.telefone.replace(/\D/g, '')}`}>{p.cliente.telefone}</a></dd>
          {p.cliente.email && <><dt className="text-tinta2">E-mail</dt><dd className="break-words">{p.cliente.email}</dd></>}
          <dt className="text-tinta2">Endereço</dt><dd>{p.cliente.endereco}</dd>
        </dl>
        <div>
          <h3 className="font-corpo text-base font-bold tracking-normal">Itens</h3>
          <ul className="mt-2 space-y-1.5">{p.itens.map((i) => <li key={i.produto_id} className="flex justify-between gap-4"><span>{i.quantidade} × {i.nome}</span><span className="tabular-nums">{reais(i.preco_centavos * i.quantidade)}</span></li>)}</ul>
          <p className="mt-2.5 flex justify-between border-t border-nevoa2 pt-2.5 font-bold"><span>Total</span><span className="tabular-nums">{reais(p.total_centavos)}</span></p>
        </div>
        <div>
          <h3 className="font-corpo text-base font-bold tracking-normal">Histórico de status</h3>
          <ul className="mt-2 space-y-2.5">{p.historico.toReversed().map((h) => <li key={h.em + h.status}><span className="flex justify-between gap-4"><span className="font-semibold">{TEXTOS[h.status].nome}</span><time dateTime={h.em}>{quando(h.em)}</time></span><span className="text-peq text-tinta2">{h.notificacoes.map((x) => `${CANAL[x.canal]} ${SITUACAO[x.situacao]}`).join(', ')}</span></li>)}</ul>
        </div>
        <p><Link href={`/pedido/${p.id}`} target="_blank" className="elo">Ver a página do cliente</Link></p>
      </div>
      {!encerrado(p.status) && (
        <div className="flex flex-wrap gap-2 border-t border-nevoa2 px-6 py-4 max-md:px-5">
          {certeza
            ? <><p className="w-full pb-1">Cancelar este pedido? O cliente recebe o aviso na hora.</p><button type="button" disabled={ocupado} onClick={() => void andar(p, 'cancelado')} className="botao min-h-12 flex-1 bg-erro px-4 text-white">Cancelar pedido</button><button type="button" onClick={() => setCerteza(false)} className="botao botao-3 min-h-12 px-5">Manter</button></>
            : <>{n && <button type="button" disabled={ocupado} onClick={() => void andar(p, n)} className="botao botao-2 min-h-12 flex-1 px-4">{t.avancar}</button>}{podeMudar(p.status, 'cancelado') && <button type="button" onClick={() => setCerteza(true)} className="botao botao-3 min-h-12 px-5">Cancelar</button>}</>}
        </div>
      )}
    </>
  );
}
