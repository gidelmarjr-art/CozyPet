import type { Metadata } from 'next';
import { Rodape } from '@/componentes/layout/Rodape';
import { Topo } from '@/componentes/layout/Topo';
import { BuscaPedido } from '@/componentes/pedido/BuscaPedido';
import { MeusPedidos } from '@/componentes/pedido/MeusPedidos';
import { JanelaAbre } from '@/componentes/ui/JanelaAbre';

export const metadata: Metadata = { title: 'Rastrear pedido', description: 'Digite o código do pedido e veja em que etapa ele está.' };

export default function Pagina() {
  return (
    <>
      <Topo sobre="cor" />
      <main id="conteudo" className="grid min-h-svh gap-x-10 overflow-hidden bg-menta px-margem pt-[calc(var(--topo)+2rem)] md:grid-cols-2">
        <div className="self-center pb-16">
          <h1 className="text-h2">Onde está a caixa?</h1>
          <p className="mt-5 mb-8 max-w-[40ch] text-lead">Digite o código que chegou no seu WhatsApp. O Caramelo mostra até onde já foi.</p>
          <BuscaPedido />
          <MeusPedidos />
        </div>
        <JanelaAbre pet="cachorro" fundo="bg-folha" aba="bg-laranja text-white" logo sizes="(max-width: 900px) 74vw, 34vw" className="mb-32 w-[min(100%,62svh,520px)] self-end justify-self-center" />
      </main>
      <Rodape compra fundo="fill-menta" />
    </>
  );
}
