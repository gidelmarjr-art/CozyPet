'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';
import { demonstracao } from '@/lib/api';
import { EXEMPLO } from '@/lib/api/amostra';
import { lerCodigo } from '@/lib/formato';

/** Leva do código à página do pedido. Aceita com ou sem traço, em qualquer caixa. */
export function BuscaPedido({ escuro = false }: { escuro?: boolean }) {
  const rota = useRouter(), id = useId();
  const [texto, setTexto] = useState(''), [erro, setErro] = useState(false);
  return (
    <form className={`w-full ${escuro ? 'md:w-[340px]' : 'max-w-[480px]'}`} noValidate onSubmit={(e) => { e.preventDefault(); const c = lerCodigo(texto); if (c) rota.push(`/pedido/${c}`); else setErro(true); }}>
      <label htmlFor={id} className="mb-2 block font-semibold">{escuro ? 'Já pediu? Siga o rastro' : 'Código do pedido'}</label>
      <div className="relative">
        <input id={id} value={texto} onChange={(e) => { setTexto(e.target.value); setErro(false); }} placeholder={EXEMPLO} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={12} aria-invalid={erro} aria-describedby={`${id}-nota`} className="campo min-h-14 rounded-full bg-white pr-32 pl-6 font-semibold uppercase placeholder:font-normal" />
        <button type="submit" className={`botao absolute inset-y-1.5 right-1.5 min-h-0 px-5 ${escuro ? 'botao-2' : 'botao-1'}`}>Rastrear</button>
      </div>
      <p id={`${id}-nota`} aria-live="polite" className={`mt-2 min-h-6 text-peq ${escuro ? 'text-menta' : ''}`}>
        {erro ? 'O código tem CP e mais 6 letras ou números.' : demonstracao ? <>Sem código? <Link className="elo" href={`/pedido/${EXEMPLO}`}>Veja um pedido de exemplo</Link></> : 'O código chega no seu WhatsApp.'}
      </p>
    </form>
  );
}
