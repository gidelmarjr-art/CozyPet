'use client';
import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Patinha } from '@/componentes/ui/Marca';
import type { Morador } from '@/lib/bichos';

/** corte: onde o corpo acaba e só as patas passam da beirada. eixo: a base do pescoço. dx: desconta a cauda. */
const MEDIDAS: Record<Morador, { l: number; a: number; corte: number; eixo: string; dx?: string; porte?: number; nome: string }> = {
  cachorro: { l: 736, a: 993, corte: 0.851, eixo: '52% 53%', nome: 'no Caramelo' },
  gato: { l: 856, a: 1005, corte: 0.9125, eixo: '52% 68%', nome: 'na gata' },
  passaro: { l: 787, a: 978, corte: 1, eixo: '23% 45%', dx: '-33%', porte: 1.1, nome: 'na calopsita' },
};

/** Foto que se mexe: a cabeça acompanha o mouse (`--mx` e `--my`, de quem usa), respira, pisca e gosta de carinho. */
export function Retrato({ pet, visivel, logo = false }: { pet: Morador; visivel: boolean; logo?: boolean }) {
  const { l, a, corte, eixo, dx, porte, nome } = MEDIDAS[pet], [carinhos, setCarinhos] = useState(0), [feliz, setFeliz] = useState(false), relogio = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(relogio.current), []);
  const parte = (qual: string, className = '') => <Image src={`/img/vivos/${pet}-${qual}.webp`} alt="" width={l} height={a} sizes="(max-width: 900px) 100vw, 42vw" loading={logo ? 'eager' : 'lazy'} draggable={false} className={className} />;
  return (
    <div className="retrato" data-no={visivel} inert={!visivel} style={{ aspectRatio: `${l}/${a}`, '--corte': corte, '--eixo': eixo, '--dx': dx, '--porte': porte } as CSSProperties}>
      <div className="retrato-luz" data-ofega={pet === 'cachorro' || undefined} data-feliz={feliz || undefined}>
        <div className="retrato-corpo">
          <div className="respira absolute inset-0">
            {parte('corpo')}
            <div className="retrato-mira"><div className="retrato-olha"><div className="retrato-ofega absolute inset-0">{parte('cabeca')}{parte('pisca', 'pisca')}</div></div></div>
            {pet === 'cachorro' && parte('lenco')}
          </div>
        </div>
        {corte < 1 && <div className="retrato-patas">{parte('corpo')}</div>}
        {carinhos > 0 && <span key={carinhos} aria-hidden="true">{[-1, 0, 1].map((g) => <Patinha key={g} className="carinho" style={{ '--g': g } as CSSProperties} />)}</span>}
      </div>
      <button type="button" className="toca" aria-label={`Fazer carinho ${nome}`} onClick={() => { setCarinhos((n) => n + 1); setFeliz(false); requestAnimationFrame(() => setFeliz(true)); clearTimeout(relogio.current); relogio.current = setTimeout(() => setFeliz(false), 1100); }} />
    </div>
  );
}
