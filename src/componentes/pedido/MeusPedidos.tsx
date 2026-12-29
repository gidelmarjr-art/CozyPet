'use client';
import Link from 'next/link';
import { useSacola } from '@/lib/sacola';

/** Quem perdeu a mensagem ainda acha os últimos pedidos feitos neste navegador. */
export function MeusPedidos() {
  const pedidos = useSacola((s) => s.pedidos);
  if (!pedidos.length) return null;
  return (
    <section aria-labelledby="meus-t" className="entra-linha mt-10">
      <h2 id="meus-t" className="text-h3">Feitos neste aparelho</h2>
      <ul className="mt-3 flex flex-wrap gap-2">{pedidos.map((id) => <li key={id}><Link href={`/pedido/${id}`} className="botao min-h-11 bg-white px-5">{id}</Link></li>)}</ul>
    </section>
  );
}
