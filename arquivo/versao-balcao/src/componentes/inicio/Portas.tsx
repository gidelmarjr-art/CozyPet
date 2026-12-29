import Link from 'next/link';
import { JanelaAbre } from '@/componentes/ui/JanelaAbre';
import { Entra } from '@/componentes/ui/Movimento';

const PORTAS = [
  ['cachorro', 'Cachorro', 'Ração, corda, coleira e biscoito', 'bg-folha', 'bg-laranja text-white'],
  ['gato', 'Gato', 'Arranhador, ratinho e ração', 'bg-laranja', 'bg-mato text-laranja'],
  ['passaro', 'Passarinho', 'Sementes e balanço', 'bg-mato', 'bg-sol text-mato'],
] as const;

/** Três portinhas que se abrem quando chegam à tela, uma depois da outra. */
export function Portas() {
  return (
    <section aria-labelledby="portas-t" className="px-margem pt-secao">
      <Entra><h2 id="portas-t">Quem mora na sua casa?</h2></Entra>
      <div className="mt-12 grid gap-x-5 gap-y-10 sm:grid-cols-3">
        {PORTAS.map(([pet, nome, tem, fundo, aba], i) => (
          <Link key={pet} href={`/produtos?pet=${pet}`} className="porta-pet block" style={{ '--d': `${i * 0.18}s` } as React.CSSProperties}>
            <JanelaAbre pet={pet} fundo={fundo} aba={aba} sizes="(max-width: 640px) 86vw, 28vw" />
            <span className="mt-[21%] block font-titulo text-[clamp(2rem,2.8vw,3rem)] leading-none">{nome}</span>
            <span className="mt-2 block">{tem}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
