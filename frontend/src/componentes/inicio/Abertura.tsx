'use client';
import { motion, useScroll, useTransform } from 'motion/react';
import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Entrada } from '@/componentes/inicio/Entrada';
import { Risco } from '@/componentes/ui/Movimento';
import { Pilula } from '@/componentes/ui/Pilula';
import { Retrato } from '@/componentes/ui/Retrato';
import { TRIO, useBicho, type Morador } from '@/lib/bichos';
import { useEstreito, useReduz } from '@/lib/ganchos';

const LETRAS = [...'CozyPet'];
const ordem = (a: number) => ({ '--a': a }) as CSSProperties;

/*
 * A primeira tela é um cartão. A <Entrada> cobre tudo até o Caramelo puxar a cortina; aí as letras sobem uma a uma e o bicho aparece por trás da beirada (CSS, `data-abriu`).
 * Ao rolar, a marca encolhe, o cartão recua e a seção seguinte (`children`) avança por baixo dele.
 */
export function Abertura({ children }: { children: ReactNode }) {
  const reduz = useReduz(), estreito = useEstreito(), { pet, escolher } = useBicho();
  const [todos, setTodos] = useState<Morador[]>(['cachorro']); // os outros dois só carregam depois da abertura
  const tela = useRef<HTMLDivElement>(null), quadro = useRef(0), qual = TRIO.findIndex((t) => t.id === pet), agora = TRIO[qual]!;

  const { scrollY } = useScroll(), p = useTransform(scrollY, [0, 700], [0, 1]);
  const fundo = useTransform(scrollY, [0, 400], ['#ffffff', '#eef4ee']);
  const palavra = { y: useTransform(p, [0, 1], [0, 50]), scale: useTransform(p, [0, 1], [1, 0.5]), opacity: useTransform(p, [0, 0.5], [1, 0]) };
  const cartao = { scale: useTransform(p, [0, 0.5, 1], [1, 1, 0.75]), opacity: useTransform(p, [0.5, 1], [1, 0.9]) };
  const cartaoCel = { scale: useTransform(scrollY, [0, 250], [1, 0.92]) };
  const seguinte = { scale: useTransform(p, [0, 1], [0.8, 1]), opacity: useTransform(p, [0, 1], [0.9, 1]) };

  useEffect(() => { const t = setTimeout(() => setTodos(TRIO.map((x) => x.id)), 4600); return () => { clearTimeout(t); cancelAnimationFrame(quadro.current); }; }, []);
  const mirar = (e: React.PointerEvent) => {
    if (reduz || e.pointerType === 'touch') return;
    const x = (e.clientX / innerWidth) * 2 - 1, y = (e.clientY / innerHeight) * 2 - 1;
    cancelAnimationFrame(quadro.current);
    quadro.current = requestAnimationFrame(() => { tela.current?.style.setProperty('--mx', x.toFixed(3)); tela.current?.style.setProperty('--my', y.toFixed(3)); });
  };

  return (
    <motion.div style={reduz ? { backgroundColor: '#eef4ee' } : { backgroundColor: fundo }}>
      <section aria-label="CozyPet" className="heroi" onPointerMove={mirar} style={{ '--acento': agora.acento, '--no-acento': agora.noAcento } as CSSProperties}>
        <div className="heroi-tela" ref={tela}>
          <motion.div className="cartao" style={reduz ? undefined : estreito ? cartaoCel : cartao}>
            <div className="cartao-fundo" style={{ '--fundo': agora.fundo } as CSSProperties} />
            <motion.h1 className="palavra font-titulo" style={reduz || estreito ? undefined : palavra}><span className="sr-only">CozyPet, o petshop que deixa rastro</span><span aria-hidden="true">{LETRAS.map((x, i) => <span key={i} className="letra" style={{ '--i': i } as CSSProperties}>{x}</span>)}</span></motion.h1>
            <div className="nasce absolute inset-0">{TRIO.map((t) => todos.includes(t.id) && <Retrato key={t.id} pet={t.id} visivel={t.id === pet} logo={t.id === 'cachorro'} />)}</div>
            <Risco tipo="raios" className="raios-heroi text-white" style={{ '--d': '0.95s' } as CSSProperties} />
            <p className="heroi-frase chega z-3 text-lead font-semibold max-md:text-base md:hidden" style={ordem(2)}>Ração, brinquedo e cuidado na sua porta. E você segue cada passo do pedido.</p>
            <div className="heroi-pe chega" style={ordem(2)}>
              <div>
                <p className="mb-6 max-w-[21ch] text-lead font-semibold max-md:hidden">Ração, brinquedo e cuidado na sua porta. E você segue cada passo do pedido.</p>
                <Pilula href={`/produtos?pet=${pet}`} className="md:min-w-[min(25vw,340px)] max-md:gap-3 max-md:pl-5 max-md:[--folga:6px] max-md:[--miolo:50px]"><span className="max-md:hidden">{agora.ver}</span><span className="md:hidden">Ver produtos</span></Pilula>
              </div>
              <div role="group" aria-label="Quem mora com você?" className="trocador" style={{ '--qual': qual } as CSSProperties}>
                {TRIO.map((t) => (
                  <button key={t.id} type="button" aria-pressed={t.id === pet} aria-label={t.nome} onClick={() => { setTodos(TRIO.map((x) => x.id)); escolher(t.id); }}>
                    <Image src={`/img/vivos/${t.id}-rosto.webp`} alt="" width={160} height={160} sizes="60px" loading="eager" className="mx-auto w-[82%]" />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>
      <motion.div style={reduz || estreito ? undefined : seguinte} className="origin-[50%_100%]">{children}</motion.div>
      <Entrada />
    </motion.div>
  );
}
