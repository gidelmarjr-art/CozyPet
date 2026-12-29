const BOTAO = 'grid size-10 place-items-center rounded-full text-[1.375rem] leading-none font-bold transition-colors hover:bg-nevoa2 aria-disabled:opacity-35 aria-disabled:hover:bg-transparent';

/** Menos em 1 tira o item da sacola. */
export function Quantidade({ nome, valor, maximo, mudar }: { nome: string; valor: number; maximo: number; mudar: (n: number) => void }) {
  return (
    <div role="group" aria-label={`Quantidade de ${nome}`} className="inline-flex items-center rounded-full bg-nevoa">
      <button type="button" className={BOTAO} onClick={() => mudar(valor - 1)} aria-label={valor > 1 ? 'Tirar um' : 'Tirar da sacola'}>−</button>
      <span aria-live="polite" className="min-w-6 text-center font-bold tabular-nums">{valor}</span>
      <button type="button" className={BOTAO} aria-disabled={valor >= maximo} onClick={() => { if (valor < maximo) mudar(valor + 1); }} aria-label="Pôr mais um">+</button>
    </div>
  );
}
