import type { Metadata } from 'next';
import Link from 'next/link';
import { Topo } from '@/componentes/layout/Topo';
import { JanelaAbre } from '@/componentes/ui/JanelaAbre';

export const metadata: Metadata = { title: 'Página não encontrada' };

export default function NaoEncontrada() {
  return (
    <>
      <Topo sobre="cor" />
      <main id="conteudo" className="grid min-h-svh gap-x-10 overflow-hidden bg-pessego px-margem pt-[calc(var(--topo)+2rem)] md:grid-cols-2">
        <div className="self-center pb-12">
          <h1 className="text-h2">Aqui só tem a gata</h1>
          <p className="mt-5 max-w-[38ch] text-lead">Essa página não existe ou mudou de lugar. A prateleira e o rastreio continuam onde sempre estiveram.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/" className="botao botao-1">Voltar ao início</Link><Link href="/rastreio" className="botao botao-2">Rastrear pedido</Link></div>
        </div>
        <JanelaAbre pet="gato" fundo="bg-laranja" aba="bg-mato text-laranja" logo sizes="(max-width: 900px) 70vw, 30vw" className="mb-24 w-[min(100%,62svh,460px)] self-end justify-self-center" />
      </main>
    </>
  );
}
