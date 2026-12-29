'use client';
import { useState, type FormEvent } from 'react';
import { Foto } from '@/componentes/ui/Foto';
import { Gaveta } from '@/componentes/ui/Gaveta';
import { api, recado } from '@/lib/api';
import { PRODUTOS } from '@/lib/api/amostra';
import { plural, reais } from '@/lib/formato';
import { useProdutos } from '@/lib/ganchos';
import type { DadosProduto, Pet, Produto } from '@/lib/tipos';
import { tomDe } from '@/lib/tons';

const PETS: Record<Pet, string> = { cachorro: 'Cachorro', gato: 'Gato', passaro: 'Passarinho', cachorro_gato: 'Cachorro e gato' };
const FOTOS = [...PRODUTOS.map((p) => p.imagem), '/img/produtos/caixa.webp'];
const POUCO = 6;

export function Produtos() {
  const { produtos, erro, buscar } = useProdutos();
  const [aberto, setAberto] = useState<Produto | 'novo' | null>(null), [ocupado, setOcupado] = useState<string | null>(null), [falha, setFalha] = useState('');
  const alternar = async (p: Produto) => {
    setOcupado(p.id); setFalha('');
    try { await api.editarProduto(p.id, { ativo: !p.ativo }); await buscar(); } catch (e) { setFalha(recado(e)); }
    setOcupado(null);
  };
  const faltando = produtos?.filter((p) => p.ativo && p.estoque <= POUCO).length ?? 0;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <div><h1 className="text-[1.75rem]">Produtos</h1><p className="mt-1" aria-live="polite">{produtos ? `${plural(produtos.length, 'produto')}, ${faltando ? `${faltando} com pouco estoque` : 'estoque em dia'}` : 'Abrindo o estoque'}</p></div>
        <button type="button" onClick={() => setAberto('novo')} className="botao botao-2">Novo produto</button>
      </div>
      {(falha || erro) && <p role="alert" className="mt-4 rounded-xl bg-pessego px-4 py-3 font-semibold">{falha || erro} {erro && <button type="button" className="elo" onClick={buscar}>Tentar de novo</button>}</p>}

      <table className="mt-6 w-full max-md:block">
        <thead className="text-left text-[0.875rem] text-tinta2 max-md:sr-only"><tr><th className="pb-2 font-normal">Produto</th><th className="pb-2 font-normal">Para</th><th className="pb-2 text-right font-normal">Preço</th><th className="pb-2 text-right font-normal">Estoque</th><th className="pb-2 pl-10 font-normal">Na loja</th><th className="pb-2"><span className="sr-only">Ações</span></th></tr></thead>
        <tbody className="max-md:block">
          {produtos?.map((p) => (
            <tr key={p.id} className="border-t border-nevoa2 max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-3 max-md:py-3">
              <td className="py-2.5 max-md:w-full max-md:py-0"><span className="flex items-center gap-4"><span className={`relative size-14 shrink-0 overflow-hidden rounded-xl ${tomDe(p.id)} ${p.ativo ? '' : 'opacity-50'}`}><Foto src={p.imagem} sizes="56px" /></span><span><span className="block font-semibold">{p.nome}</span><span className="line-clamp-1 text-peq text-tinta2">{p.descricao}</span></span></span></td>
              <td className="max-md:hidden">{PETS[p.pet]}</td>
              <td className="text-right tabular-nums max-md:pl-18">{reais(p.preco_centavos)}</td>
              <td className={`text-right tabular-nums ${p.estoque <= POUCO ? 'font-bold text-erro' : ''}`}>{p.estoque ? p.estoque : 'acabou'}<span className="md:hidden">{p.estoque ? ' un.' : ''}</span></td>
              <td className="md:pl-10"><button type="button" role="switch" aria-checked={p.ativo} aria-label={`${p.nome} na loja`} disabled={ocupado === p.id} onClick={() => void alternar(p)} className="chave" /></td>
              <td className="text-right max-md:ml-auto"><button type="button" onClick={() => setAberto(p)} className="botao botao-3 min-h-11 px-5 text-peq max-md:px-4" aria-label={`Editar ${p.nome}`}>Editar</button></td>
            </tr>
          )) ?? Array.from({ length: 6 }, (_, i) => <tr key={i} aria-hidden="true" className="max-md:block"><td colSpan={6} className="py-2.5 max-md:block"><span className="block h-14 rounded-xl bg-nevoa" /></td></tr>)}
        </tbody>
      </table>

      <Gaveta titulo={aberto === 'novo' ? 'Novo produto' : 'Editar produto'} aberta={!!aberto} fechar={() => setAberto(null)}>
        {aberto && <Formulario key={aberto === 'novo' ? 'novo' : aberto.id} produto={aberto === 'novo' ? null : aberto} pronto={() => { setAberto(null); void buscar(); }} />}
      </Gaveta>
    </>
  );
}

/** "149,90", "149.9" ou "1.149,90" viram centavos. */
const emCentavos = (t: string) => { const s = t.replace(/[^\d.,]/g, ''), n = Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s); return s && Number.isFinite(n) ? Math.round(n * 100) : NaN; };

function Formulario({ produto, pronto }: { produto: Produto | null; pronto: () => void }) {
  const [d, setD] = useState({ nome: produto?.nome ?? '', descricao: produto?.descricao ?? '', preco: produto ? (produto.preco_centavos / 100).toFixed(2).replace('.', ',') : '', pet: produto?.pet ?? ('cachorro' as Pet), estoque: String(produto?.estoque ?? ''), imagem: produto?.imagem ?? FOTOS[0]!, ativo: produto?.ativo ?? true });
  const [erros, setErros] = useState<{ nome?: string; preco?: string; estoque?: string }>({}), [falha, setFalha] = useState(''), [ocupado, setOcupado] = useState(false), [certeza, setCerteza] = useState(false);
  const por = <K extends keyof typeof d>(k: K, v: (typeof d)[K]) => { setD((x) => ({ ...x, [k]: v })); setErros((x) => ({ ...x, [k]: undefined })); };
  const tentar = async (faz: () => Promise<unknown>) => { setOcupado(true); setFalha(''); try { await faz(); pronto(); } catch (e) { setFalha(recado(e)); setOcupado(false); } };

  const salvar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const preco_centavos = emCentavos(d.preco), estoque = Number(d.estoque), novos: typeof erros = {};
    if (d.nome.trim().length < 3) novos.nome = 'Dê um nome ao produto.';
    if (!(preco_centavos > 0)) novos.preco = 'Use um valor como 49,90.';
    if (d.estoque.trim() === '' || !Number.isInteger(estoque) || estoque < 0) novos.estoque = 'Use um número inteiro.';
    setErros(novos);
    const primeiro = Object.keys(novos)[0];
    if (primeiro) { e.currentTarget.querySelector<HTMLInputElement>(`[name=${primeiro}]`)?.focus(); return; }
    const dados: DadosProduto = { nome: d.nome.trim(), descricao: d.descricao.trim(), preco_centavos, pet: d.pet, imagem: d.imagem, estoque, ativo: d.ativo };
    // só o que mudou: mandar tudo apagaria a baixa de estoque de uma venda feita com o formulário aberto
    const mudou = Object.fromEntries(Object.entries(dados).filter(([k, v]) => v !== produto?.[k as keyof DadosProduto])) as Partial<DadosProduto>;
    void tentar(async () => { if (!produto) await api.criarProduto(dados); else if (Object.keys(mudou).length) await api.editarProduto(produto.id, mudou); });
  };
  const texto = (k: 'nome' | 'preco' | 'estoque', rotulo: string, modo?: 'decimal' | 'numeric') => (
    <div>
      <label htmlFor={`p-${k}`} className="mb-1.5 block font-semibold">{rotulo}</label>
      <input id={`p-${k}`} name={k} value={d[k]} inputMode={modo} autoComplete="off" maxLength={80} aria-invalid={!!erros[k]} aria-describedby={erros[k] ? `p-${k}-e` : undefined} onChange={(e) => por(k, e.target.value)} className="campo" />
      {erros[k] && <p id={`p-${k}-e`} className="mt-1.5 text-peq font-semibold text-erro">{erros[k]}</p>}
    </div>
  );

  return (
    <form onSubmit={salvar} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-5 overflow-y-auto px-6 py-2 max-md:px-5">
        {texto('nome', 'Nome')}
        <div><label htmlFor="p-descricao" className="mb-1.5 block font-semibold">Descrição</label><textarea id="p-descricao" rows={2} maxLength={160} value={d.descricao} onChange={(e) => por('descricao', e.target.value)} className="campo py-3" /></div>
        <div className="grid grid-cols-2 gap-4">{texto('preco', 'Preço em reais', 'decimal')}{texto('estoque', 'Estoque', 'numeric')}</div>
        <div><label htmlFor="p-pet" className="mb-1.5 block font-semibold">Para quem</label><select id="p-pet" value={d.pet} onChange={(e) => por('pet', e.target.value as Pet)} className="campo">{Object.entries(PETS).map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}</select></div>
        <fieldset>
          <legend className="mb-1.5 font-semibold">Imagem</legend>
          <div className="grid grid-cols-5 gap-2">
            {FOTOS.map((f, i) => <label key={f} className="relative aspect-square cursor-pointer overflow-hidden rounded-xl bg-nevoa has-checked:outline-3 has-checked:-outline-offset-3 has-checked:outline-folha has-focus-visible:outline-3 has-focus-visible:outline-tinta"><input type="radio" name="imagem" className="sr-only" checked={d.imagem === f} onChange={() => por('imagem', f)} aria-label={`Imagem ${PRODUTOS[i]?.nome ?? 'caixa'}`} /><Foto src={f} sizes="80px" /></label>)}
          </div>
          <label htmlFor="p-url" className="mt-3 mb-1.5 block text-peq">Ou o endereço de outra imagem</label>
          <input id="p-url" type="url" value={FOTOS.includes(d.imagem) ? '' : d.imagem} placeholder="https://" onChange={(e) => por('imagem', e.target.value || FOTOS[0]!)} className="campo" />
        </fieldset>
        <label className="flex items-center justify-between gap-4 font-semibold">Mostrar na loja<button type="button" role="switch" aria-checked={d.ativo} aria-label="Mostrar na loja" onClick={() => por('ativo', !d.ativo)} className="chave" /></label>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-nevoa2 px-6 py-4 max-md:px-5">
        {falha && <p role="alert" className="w-full pb-1 font-semibold text-erro">{falha}</p>}
        {certeza && produto
          ? <><p className="w-full pb-1">Excluir “{produto.nome}”? Isso não tem volta. Os pedidos antigos continuam com o item.</p><button type="button" disabled={ocupado} onClick={() => void tentar(() => api.excluirProduto(produto.id))} className="botao min-h-12 flex-1 bg-erro px-4 text-white">Excluir produto</button><button type="button" onClick={() => setCerteza(false)} className="botao botao-3 min-h-12 px-5">Manter</button></>
          : <><button type="submit" disabled={ocupado} className="botao botao-2 min-h-12 flex-1 px-4">{produto ? 'Salvar' : 'Pôr na prateleira'}</button>{produto && <button type="button" onClick={() => setCerteza(true)} className="botao botao-3 min-h-12 px-5">Excluir</button>}</>}
      </div>
    </form>
  );
}
