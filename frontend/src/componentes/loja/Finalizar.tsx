'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState, useSyncExternalStore, type FormEvent, type HTMLInputTypeAttribute } from 'react';
import { Foto } from '@/componentes/ui/Foto';
import { Patinha } from '@/componentes/ui/Marca';
import { api, recado } from '@/lib/api';
import { reais, telefone } from '@/lib/formato';
import { useProdutos } from '@/lib/ganchos';
import { conferir, useSacola } from '@/lib/sacola';
import { tomDe } from '@/lib/tons';

type Dados = { nome: string; telefone: string; endereco: string; pet: string; email: string };
const CAMPOS: { id: keyof Dados; rotulo: string; dica?: string; opcional?: boolean; tipo?: HTMLInputTypeAttribute; completa: string }[] = [
  { id: 'nome', rotulo: 'Seu nome', completa: 'name' },
  { id: 'telefone', rotulo: 'WhatsApp', dica: 'É por ele que os avisos do pedido chegam.', tipo: 'tel', completa: 'tel-national' },
  { id: 'endereco', rotulo: 'Endereço de entrega', dica: 'Rua, número, complemento e bairro.', completa: 'street-address' },
  { id: 'pet', rotulo: 'Nome do pet', opcional: true, completa: 'off' },
  { id: 'email', rotulo: 'E-mail', dica: 'Para receber os avisos também por lá.', opcional: true, tipo: 'email', completa: 'email' },
];

function validar(d: Dados) {
  const e: Partial<Dados> = {};
  if (d.nome.trim().length < 2) e.nome = 'Diga o seu nome.';
  if (d.telefone.replace(/\D/g, '').length < 10) e.telefone = 'Falta número: use DDD e telefone.';
  if (d.endereco.trim().length < 8 || !/\d/.test(d.endereco)) e.endereco = 'Escreva a rua com o número.';
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = 'Confira o e-mail, parece incompleto.';
  return e;
}

const semOuvir = () => () => {};
export function Finalizar() {
  const { linhas, mudar, concluir } = useSacola(), { produtos, erro: semLoja, buscar } = useProdutos(), rota = useRouter();
  const montado = useSyncExternalStore(semOuvir, () => true, () => false); // a sacola vem do navegador
  const [d, setD] = useState<Dados>({ nome: '', telefone: '', endereco: '', pet: '', email: '' });
  const [erros, setErros] = useState<Partial<Dados>>({}), [falha, setFalha] = useState(''), [enviando, setEnviando] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  if (semLoja) return <p role="alert" className="rounded-peca bg-nevoa p-8">{semLoja} <button type="button" className="elo" onClick={buscar}>Tentar de novo</button></p>;
  if (montado && !linhas.length && !enviando) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <Image src="/img/produtos/caixa.webp" alt="" width={900} height={900} sizes="280px" className="mx-auto w-64" />
        <h1 className="text-h2">A caixa está vazia</h1>
        <p className="mt-4 text-lead">Escolha algo da prateleira para fechar o pedido.</p>
        <Link href="/produtos" className="botao botao-1 mt-7">Ver produtos</Link>
      </div>
    );
  }

  // sem a lista da loja ainda não dá para dizer que um item saiu
  const { itens, sumidos, total } = conferir(produtos ? linhas : [], produtos ?? []);
  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validar(d);
    setErros(e); setFalha('');
    const primeiro = CAMPOS.find((c) => e[c.id]);
    if (primeiro) { form.current?.querySelector<HTMLInputElement>(`#${primeiro.id}`)?.focus(); return; }
    setEnviando(true);
    try {
      const { id } = await api.criarPedido({
        cliente: { nome: d.nome.trim(), telefone: d.telefone, endereco: d.endereco.trim(), pet: d.pet.trim() || null, email: d.email.trim() || null },
        itens: itens.map(({ produto, quantidade }) => ({ produto_id: produto.id, quantidade })),
      });
      concluir(id);
      rota.push(`/pedido/${id}`);
    } catch (x) { setFalha(recado(x)); setEnviando(false); void buscar(); }
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-12 md:grid-cols-[1fr_minmax(380px,0.8fr)]">
      <form ref={form} onSubmit={enviar} noValidate>
        <h1 className="text-h2">Para onde vai a caixa?</h1>
        <div className="mt-9 grid max-w-[640px] gap-x-4 gap-y-5 md:grid-cols-2">
          {CAMPOS.map(({ id, rotulo, dica, opcional, tipo = 'text', completa }) => (
            <div key={id} className={id === 'endereco' ? 'md:col-span-2' : ''}>
              <label htmlFor={id} className="mb-1.5 block font-semibold">{rotulo}{opcional && <span className="font-normal"> (opcional)</span>}</label>
              <input id={id} type={tipo} value={d[id]} autoComplete={completa} required={!opcional} maxLength={id === 'endereco' ? 200 : id === 'pet' ? 40 : 80} aria-invalid={!!erros[id]} aria-describedby={erros[id] || dica ? `${id}-nota` : undefined} className="campo"
                onChange={(e) => { const v = id === 'telefone' ? telefone(e.target.value) : e.target.value; setD((x) => ({ ...x, [id]: v })); if (erros[id]) setErros((x) => ({ ...x, [id]: undefined })); }} />
              {(erros[id] || dica) && <p id={`${id}-nota`} className={`mt-1.5 text-peq ${erros[id] ? 'font-semibold text-erro' : 'text-tinta2'}`}>{erros[id] ?? dica}</p>}
            </div>
          ))}
        </div>
        <button type="submit" disabled={enviando || !itens.length || sumidos.length > 0} className="botao botao-1 mt-8 min-h-14 px-9 text-lead max-md:w-full">{enviando ? 'Enviando' : 'Fazer pedido'}</button>
        <p className="mt-3 max-w-[48ch] text-peq">Você paga na entrega, em Pix, cartão ou dinheiro. Nada é cobrado agora.</p>
        {falha && <p role="alert" className="mt-4 max-w-[640px] rounded-2xl bg-pessego p-5 font-semibold">{falha}</p>}
      </form>

      <section aria-labelledby="resumo-t" className="self-start rounded-peca bg-pessego p-7 max-md:p-5 md:sticky md:top-24">
        {/* a etiqueta da caixa se preenche enquanto a pessoa digita */}
        <div aria-hidden="true" className="flex min-h-30 items-center gap-5 rounded-2xl bg-white p-5">
          <span className="arco grid h-20 w-15 shrink-0 place-items-end justify-center bg-laranja pb-4 text-white"><Patinha className="w-9" /></span>
          <span className="min-w-0"><span className="block truncate font-titulo text-h3">{d.pet.trim() || d.nome.trim() || 'Quem vai receber?'}</span><span className="line-clamp-2 break-words">{d.endereco.trim() || 'O endereço aparece aqui'}</span></span>
        </div>
        <h2 id="resumo-t" className="mt-7 text-h3">Dentro da caixa</h2>
        <ul className="mt-4 space-y-3">
          {!produtos && linhas.map((l) => <li key={l.id} aria-hidden="true" className="h-16 rounded-xl bg-white/60" />)}
          {itens.map(({ produto: p, quantidade }) => (
            <li key={p.id} className="flex items-center gap-4">
              <span className={`relative size-16 shrink-0 overflow-hidden rounded-xl ${tomDe(p.id) === 'bg-pessego' ? 'bg-white' : tomDe(p.id)}`}><Foto src={p.imagem} sizes="64px" /></span>
              <span className="flex-1 leading-snug">{quantidade > 1 && <strong>{quantidade} × </strong>}{p.nome}</span>
              <span className="font-semibold tabular-nums">{reais(p.preco_centavos * quantidade)}</span>
            </li>
          ))}
          {sumidos.map((id) => <li key={id} className="flex items-center justify-between gap-4 rounded-2xl bg-white p-4"><span>Um item saiu da loja.</span><button type="button" className="elo" onClick={() => mudar(id, 0)}>Tirar da sacola</button></li>)}
        </ul>
        <p className="mt-6 flex items-baseline justify-between text-lead font-bold"><span>Total</span><span className="text-[1.75rem] tabular-nums">{produtos ? reais(total) : '\u00a0'}</span></p>
      </section>
    </div>
  );
}
