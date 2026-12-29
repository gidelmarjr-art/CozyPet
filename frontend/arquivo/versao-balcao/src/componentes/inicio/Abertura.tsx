'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Entrada } from '@/componentes/inicio/Entrada';
import { BuscaPedido } from '@/componentes/pedido/BuscaPedido';
import { Bicho } from '@/componentes/ui/Bicho';
import { Patinha } from '@/componentes/ui/Marca';
import { useReduz } from '@/lib/ganchos';

/*
 * A primeira tela: a marca gigante, letra por letra feita do que a loja vende e de quem mora nela,
 * e os três no balcão. A <Entrada> cobre tudo até o Caramelo puxar a cortina; o resto é CSS a partir de `data-fora`.
 */

/** Quem volta para a página inicial navegando não assiste à entrada outra vez. */
let jaViu = false;
const atraso = (a: number) => ({ '--a': a }) as CSSProperties;
/** O que fica em cima do balcão, ao lado deles. */
const BALCAO = [['racao-gato', 'coisa-racao'], ['sementes', 'coisa-sementes']] as const;

export function Abertura() {
  const reduz = useReduz();
  const [entrada, setEntrada] = useState(() => !jaViu), [fora, setFora] = useState(() => jaViu), [carinhos, setCarinhos] = useState(0);
  const tela = useRef<HTMLElement>(null), quadro = useRef(0);
  const aoPuxar = useCallback(() => setFora(true), []), aoFim = useCallback(() => { jaViu = true; setEntrada(false); }, []);

  useEffect(() => {
    // quem pediu menos movimento, chegou por um atalho ou já vinha rolando vai direto para a loja
    if (!reduz && !location.hash && scrollY < innerHeight * 0.5) return;
    jaViu = true; setEntrada(false); setFora(true);
  }, [reduz]);
  useEffect(() => () => cancelAnimationFrame(quadro.current), []);

  // eles se inclinam para o lado do cursor
  const mirar = (e: React.PointerEvent) => {
    if (reduz || e.pointerType === 'touch') return;
    const x = (e.clientX / innerWidth) * 2 - 1, y = (e.clientY / innerHeight) * 2 - 1;
    cancelAnimationFrame(quadro.current);
    quadro.current = requestAnimationFrame(() => { tela.current?.style.setProperty('--mx', x.toFixed(3)); tela.current?.style.setProperty('--my', y.toFixed(3)); });
  };

  return (
    <section ref={tela} id="inicio" aria-labelledby="titulo" data-fora={fora} onPointerMove={mirar} className="abertura relative overflow-hidden bg-menta">
      <p aria-hidden="true" className="letreiro font-titulo">{[...'CozyPet'].map((x, i) => <span key={i} className="letra" style={{ '--i': i, '--foto': `url(/img/fotos/letra-${i}.webp)` } as CSSProperties}>{x}</span>)}</p>

      <div className="balcao absolute inset-x-0 bottom-0 bg-mato" />
      <div className="fila">
        <Bicho pet="gato" logo sizes="(max-width: 900px) 40vw, 24vw" className="na-gata" />
        <Bicho pet="passaro" logo sizes="(max-width: 900px) 32vw, 16vw" className="no-passaro" />
        <span key={carinhos} className={`no-cao ${carinhos ? 'pula' : ''}`}><Bicho pet="cachorro" logo sizes="(max-width: 900px) 70vw, 30vw" className="absolute inset-x-0 bottom-0" /></span>
        {carinhos > 0 && <span key={`p${carinhos}`} aria-hidden="true" className="no-cao">{[-1, 0, 1].map((g) => <Patinha key={g} className="carinho" style={{ '--g': g } as CSSProperties} />)}</span>}
        {BALCAO.map(([id, onde], i) => <span key={id} className={`coisa ${onde}`} style={atraso(i)}><Image src={`/img/produtos/${id}.webp`} alt="" width={1024} height={1024} loading="eager" sizes="(max-width: 900px) 30vw, 18vw" /></span>)}
        <span className="coisa coisa-bolinha" style={atraso(2)}><img src="/img/fotos/bolinha.webp" alt="" width={320} height={322} /></span>
        <button type="button" onClick={() => setCarinhos((n) => n + 1)} aria-label="Fazer carinho no Caramelo" className="arco no-cao toca" />
      </div>

      <div className="balcao-texto escuro absolute inset-x-0 bottom-0 px-margem text-white">
        <div>
          <h1 id="titulo"><Palavras>O petshop que</Palavras><br /> <Palavras de={3}>deixa rastro</Palavras></h1>
          <p className="chega mt-3 max-w-[40ch] max-md:text-balance" style={atraso(5)}>Ração, brinquedo e cuidado entregues em casa.<span className="max-md:hidden"> Acompanhe a caixa do balcão até a sua porta.</span></p>
        </div>
        <Link href="/produtos" className="na-placa chega botao botao-1 min-h-15 px-8 text-lead" style={atraso(6)}>Ver produtos</Link>
        <div className="chega md:justify-self-end" style={atraso(7)}><BuscaPedido escuro /></div>
      </div>

      {entrada && <Entrada aoPuxar={aoPuxar} aoFim={aoFim} />}
      <noscript><style>{'.entrada{display:none!important}.chega,.letra{opacity:1!important;transform:none!important}.surge,.bicho-patas,.coisa{transform:none!important;opacity:1!important}'}</style></noscript>
    </section>
  );
}

const Palavras = ({ children, de = 0 }: { children: string; de?: number }) => children.split(' ').map((p, i) => <span key={p}>{i > 0 && ' '}<span className="chega inline-block" style={atraso(de + i)}>{p}</span></span>);
