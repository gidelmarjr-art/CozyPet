import Image from 'next/image';
import { Entra } from '@/componentes/ui/Movimento';
import { duvidas, loja } from '@/lib/loja';

const FUNDOS = ['bg-menta', 'bg-ceu', 'bg-sol', 'bg-pessego', 'bg-menta2'];

export function Duvidas() {
  return (
    <section id="duvidas" aria-labelledby="duvidas-t" className="grid gap-10 px-margem py-secao md:grid-cols-12">
      <Entra className="md:col-span-5">
        <h2 id="duvidas-t">Perguntas de balcão</h2>
        <p className="mt-5 max-w-[34ch] text-lead">Não achou a sua? Ligue para <a className="elo whitespace-nowrap" href={`tel:+55${loja.telefone.replace(/\D/g, '')}`}>{loja.telefone}</a>.</p>
        <Image src="/img/produtos/caixa.webp" alt="Caixa de entrega da CozyPet, com fita laranja" width={900} height={900} sizes="34vw" className="mt-4 w-[min(100%,480px)] max-md:hidden" />
      </Entra>
      <div className="space-y-3 md:col-span-7">
        {duvidas.map(([pergunta, resposta], i) => (
          <Entra key={pergunta} atraso={i * 0.06}>
            <details name="duvidas" open={i === 0} className={`rounded-peca ${FUNDOS[i % FUNDOS.length]}`}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-peca px-7 py-6 max-md:px-5 [&::-webkit-details-marker]:hidden">
                <span className="font-titulo text-h3">{pergunta}</span>
                <svg viewBox="0 0 24 24" className="sinal size-7 shrink-0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              </summary>
              <p className="max-w-[62ch] px-7 pb-7 max-md:px-5">{resposta}</p>
            </details>
          </Entra>
        ))}
      </div>
    </section>
  );
}
