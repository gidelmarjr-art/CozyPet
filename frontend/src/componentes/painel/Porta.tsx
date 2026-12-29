'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Marca } from '@/componentes/ui/Marca';
import { api, demonstracao, recado } from '@/lib/api';
import { SAIU } from '@/lib/api/contrato';

/** Só mostra o painel a quem entrou. Quem tranca de verdade é a API: aqui é só a tela certa para cada caso. */
export function Porta({ children }: { children: ReactNode }) {
  const [situacao, setSituacao] = useState<'vendo' | 'dentro' | 'fora' | 'sem-api'>(demonstracao ? 'dentro' : 'vendo');
  const [falha, setFalha] = useState(''), [ocupado, setOcupado] = useState(false);

  const olhar = useCallback(async () => {
    try { setSituacao((await api.dentro()) ? 'dentro' : 'fora'); } catch (e) { setFalha(recado(e)); setSituacao('sem-api'); }
  }, []);
  useEffect(() => {
    if (demonstracao) return;
    void olhar();
    const saiu = () => setSituacao('fora');
    window.addEventListener(SAIU, saiu);
    return () => window.removeEventListener(SAIU, saiu);
  }, [olhar]);

  const entrar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const campo = e.currentTarget.elements.namedItem('senha') as HTMLInputElement;
    setOcupado(true); setFalha('');
    try { await api.entrar(campo.value); setSituacao('dentro'); } catch (x) { setFalha(recado(x)); campo.select(); }
    setOcupado(false);
  };

  if (situacao === 'dentro') return children;
  return (
    <main id="conteudo" aria-busy={situacao === 'vendo'} className="grid min-h-svh place-items-center bg-nevoa px-margem py-12">
      {situacao !== 'vendo' && (
        <div className="w-full max-w-sm rounded-peca bg-white p-8 max-md:p-6">
          <Marca className="text-[1.375rem]" />
          <h1 className="mt-6 text-[1.75rem]">Painel da loja</h1>
          {situacao === 'sem-api'
            ? <><p role="alert" className="mt-3">{falha}</p><button type="button" onClick={() => void olhar()} className="botao botao-2 mt-6 min-h-12 w-full px-4">Tentar de novo</button></>
            : (
              <form onSubmit={(e) => void entrar(e)} className="mt-5">
                <input type="text" name="usuario" value="painel" autoComplete="username" readOnly hidden />
                <label htmlFor="senha" className="mb-1.5 block font-semibold">Senha</label>
                <input id="senha" name="senha" type="password" autoComplete="current-password" required autoFocus maxLength={200} aria-invalid={!!falha} aria-describedby={falha ? 'senha-nota' : undefined} onChange={() => setFalha('')} className="campo" />
                {falha && <p id="senha-nota" role="alert" className="mt-1.5 text-peq font-semibold text-erro">{falha}</p>}
                <button type="submit" disabled={ocupado} className="botao botao-2 mt-6 min-h-12 w-full px-4">Entrar</button>
              </form>
            )}
          <Link href="/" className="elo mt-5 inline-block text-peq">Voltar para a loja</Link>
        </div>
      )}
    </main>
  );
}
