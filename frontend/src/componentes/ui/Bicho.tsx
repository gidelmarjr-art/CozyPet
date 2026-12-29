import Image from 'next/image';
import type { CSSProperties } from 'react';
import { Patinha } from '@/componentes/ui/Marca';

/** [largura, altura, onde o corpo termina e só as patas continuam] em cada foto. */
const MEDIDAS = { cachorro: [736, 993, 0.851], gato: [856, 1005, 0.9125], passaro: [787, 978, 1] } as const;
export type Morador = keyof typeof MEDIDAS;

/**
 * Um dos três da casa, em foto. O corpo sobe por trás da beirada e as patas caem por cima dela,
 * quando algum elemento em volta recebe `data-fora="true"`. Quem usa define `width` e a posição da beirada.
 */
export function Bicho({ pet, sizes, logo = false, className = '', style }: { pet: Morador; sizes: string; logo?: boolean; className?: string; style?: CSSProperties }) {
  const [l, a, corte] = MEDIDAS[pet];
  const foto = <Image src={`/img/fotos/${pet}.webp`} alt="" width={l} height={a} sizes={sizes} loading={logo ? 'eager' : 'lazy'} draggable={false} className="block w-full max-w-none select-none" />;
  return (
    <span aria-hidden="true" className={`bicho block ${className}`} style={{ aspectRatio: `${l}/${a}`, '--corte': `${corte * 100}%`, ...style } as CSSProperties}>
      <span className="bicho-corpo"><span className="surge"><span className="inclina"><span className="respira block">{foto}</span></span></span></span>
      {corte < 1 && <span className="bicho-patas">{foto}</span>}
    </span>
  );
}

/** A portinha da marca com um deles dentro: a aba levanta e ele aparece com as patas na beirada. */
export function Janela({ pet, fundo, aba, fora, sizes, logo, className = '' }: { pet: Morador; fundo: string; aba: string; fora: boolean; sizes: string; logo?: boolean; className?: string }) {
  return (
    <span aria-hidden="true" data-fora={fora} className={`janela relative block aspect-[4/4.7] ${className}`}>
      <span className={`arco absolute inset-0 ${fundo}`} />
      <Bicho pet={pet} sizes={sizes} logo={logo} className="absolute bottom-0 left-1/2 w-[82%] -ml-[41%]" />
      <span className="absolute inset-0 perspective-[1100px]"><span className={`aba arco absolute inset-0 grid place-items-center ${aba}`}><Patinha className="w-1/3" /></span></span>
    </span>
  );
}
