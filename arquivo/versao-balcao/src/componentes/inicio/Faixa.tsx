import Image from 'next/image';
import Link from 'next/link';

const TEM = [['Ração', 'racao-cao', 'cachorro'], ['Coleira', 'coleira', 'cachorro'], ['Caminha', 'cama', 'gato'], ['Brinquedo', 'corda', 'cachorro'], ['Semente', 'sementes', 'passaro'], ['Biscoito', 'bifinho', 'cachorro'], ['Arranhador', 'arranhador', 'gato'], ['Banho', 'shampoo', 'cachorro']] as const;

/** O que a loja tem, passando sem parar. Para quando o cursor ou o foco chega. */
export function Faixa() {
  const volta = (copia: boolean) => (
    <ul aria-hidden={copia || undefined} className="flex shrink-0 items-center">
      {TEM.map(([nome, id, pet]) => (
        <li key={id}>
          <Link href={`/produtos?pet=${pet}`} tabIndex={copia ? -1 : undefined} className="group flex items-center font-titulo text-[clamp(2.25rem,5vw,4.5rem)] leading-none">
            <span className="px-[0.14em]">{nome}</span>
            <Image src={`/img/produtos/${id}.webp`} alt="" width={1024} height={1024} sizes="170px" className="-my-3 w-[1.9em] transition-transform duration-500 ease-saida group-hover:scale-115 group-hover:-rotate-6" />
          </Link>
        </li>
      ))}
    </ul>
  );
  return <nav aria-label="O que a loja tem" className="faixa overflow-hidden bg-laranja py-5 text-tinta"><div className="faixa-anda flex w-max">{volta(false)}{volta(true)}</div></nav>;
}
