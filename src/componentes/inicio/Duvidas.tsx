import type { CSSProperties } from 'react';
import { Risco, Titulo, Vista } from '@/componentes/ui/Movimento';
import { Pilula } from '@/componentes/ui/Pilula';
import { duvidas, loja } from '@/lib/loja';

export function Duvidas() {
  return (
    <section id="duvidas" aria-labelledby="duvidas-t" className="grid gap-x-16 gap-y-10 bg-white px-margem pt-[clamp(24px,4vw,64px)] pb-[clamp(56px,7vw,110px)] md:grid-cols-[1fr_1.1fr]">
      <div>
        <div className="relative w-fit"><Titulo id="duvidas-t">{'Ficou na dúvida?\nFale no balcão'}</Titulo><Risco tipo="sublinha" className="absolute top-full left-[6%] w-[clamp(140px,18vw,250px)]" /></div>
        <p className="mt-14 max-w-[38ch] text-lead">Estas são as que mais chegam por aqui. Se a sua não estiver na lista, a gente responde por telefone, {loja.horario.toLowerCase()}.</p>
        <Pilula href={`tel:+55${loja.telefone.replace(/\D/g, '')}`} tom="cinza" className="mt-9">Ligar para a loja</Pilula>
      </div>
      <Vista limiar={0.1}>
        {duvidas.map(([pergunta, resposta], i) => (
          <details key={pergunta} name="duvidas" className="pergunta sobe" style={{ '--d': `${i * 0.08}s` } as CSSProperties}>
            <summary>{pergunta}<span className="sinal" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M4 12h16" /><path className="em-pe" d="M12 4v16" /></svg></span></summary>
            <p className="max-w-[60ch] pr-16 pb-7">{resposta}</p>
          </details>
        ))}
      </Vista>
    </section>
  );
}
