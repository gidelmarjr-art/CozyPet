import { Patinha } from '@/componentes/ui/Marca';
import { CAMINHO, TEXTOS } from '@/lib/status';

/** As quatro etapas em patinhas: as escuras já foram pisadas. */
export function Rastro({ etapa, className = '' }: { etapa: number; className?: string }) {
  return (
    <ol className={`grid grid-cols-4 gap-2 font-semibold max-md:text-peq max-md:leading-tight ${className}`}>
      {CAMINHO.map((s, i) => (
        <li key={s} aria-current={i === etapa ? 'step' : undefined} className="flex items-center gap-2.5 max-md:block">
          <Patinha className={`w-7 shrink-0 transition-[color,scale] duration-300 max-md:mb-1 max-md:w-6 ${i <= etapa ? 'text-tinta' : 'scale-75 text-white'}`} />{TEXTOS[s].nome}
        </li>
      ))}
    </ol>
  );
}
