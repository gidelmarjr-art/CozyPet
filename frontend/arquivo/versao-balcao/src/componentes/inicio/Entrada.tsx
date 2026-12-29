'use client';
import { useEffect, useRef } from 'react';
import { Galope } from '@/componentes/ui/Galope';
import { Patinha } from '@/componentes/ui/Marca';

/*
 * A abertura do site:
 *   1. a bolinha quica três vezes e cada pulo levanta um pedaço da marca (só CSS, começa antes do JavaScript);
 *   2. o Caramelo atravessa a tela correndo atrás dela e puxa a cortina: a página aparece atrás dele, com o rastro no balcão.
 * Qualquer toque, tecla ou rolagem adianta para a corrida. Quem monta decide se ela roda.
 */
const LETRAS = [...'CozyPet'], CORRIDA_MS = 1100, ESPERA_MAXIMA = 4200;
/** Segundos até a letra subir: a hora de cada quique, igual à dos @keyframes quica. */
const SOBE = [0.36, 0.4, 0.9, 0.94, 1.33, 1.37, 1.41];
const espera = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));

export function Entrada({ aoPuxar, aoFim }: { /** O cachorro chegou ao meio da tela: a hero pode começar. */ aoPuxar: () => void; aoFim: () => void }) {
  const raiz = useRef<HTMLDivElement>(null), bola = useRef<HTMLSpanElement>(null), marca = useRef<HTMLDivElement>(null), cao = useRef<HTMLDivElement>(null);
  const escura = useRef<SVGPathElement>(null), laranja = useRef<SVGPathElement>(null), rastro = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let vivo = true, quadro = 0, pular = () => {};
    const pulou = new Promise<void>((ok) => { pular = ok; });
    const eventos = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;
    eventos.forEach((e) => addEventListener(e, pular, { passive: true }));
    const soltar = () => eventos.forEach((e) => removeEventListener(e, pular));

    const correr = () => new Promise<void>((ok) => {
      const c = cao.current, r = raiz.current, m = marca.current?.getBoundingClientRect();
      if (!c || !r) { ok(); return; }
      const l = innerWidth, a = r.offsetHeight, lc = c.offsetWidth, pegadas = [...(rastro.current?.children ?? [])] as HTMLElement[];
      const folga = l < 700 ? 60 : 120, puxa = l < 700 ? 90 : 200;
      // a borda da cortina é uma curva: o meio vai na frente, em cima e embaixo ficam para trás
      const cortina = (x: number, p: number) => `M${x - puxa * p} 0Q${x + puxa} ${a * 0.62} ${x - puxa * p} ${a}H${l + 400}V0Z`;
      let t0 = 0, puxou = false;
      const passo = (t: number) => {
        if (!vivo) return;
        t0 ||= t;
        const p = Math.min(1, (t - t0) / CORRIDA_MS), x = -lc + (l + lc + 460) * (p * 0.82 + p * p * 0.18), centro = x + lc * 0.42;
        c.style.transform = `translate3d(${x}px,0,0)`;
        escura.current?.setAttribute('d', cortina(centro, 1));
        laranja.current?.setAttribute('d', cortina(centro - folga, 1.35));
        if (m && marca.current) marca.current.style.clipPath = `inset(-60% -60% -60% ${Math.max(-600, centro - m.left)}px)`;
        pegadas.forEach((e, i) => { if (x + lc * 0.3 > ((i + 0.4) / pegadas.length) * l) e.dataset.pisou = 'true'; });
        r.dataset.fase = 'corre';
        if (!puxou && centro > l * 0.42) { puxou = true; aoPuxar(); }
        if (p < 1) quadro = requestAnimationFrame(passo); else ok();
      };
      quadro = requestAnimationFrame(passo);
    });

    void (async () => {
      const quicou = Promise.all(bola.current?.getAnimations({ subtree: true }).map((x) => x.finished.catch(() => {})) ?? []);
      const foto = new Image(); foto.src = '/img/fotos/galope.webp';
      const pronto = foto.decode().catch(() => {});
      await Promise.race([Promise.all([quicou, pronto]), Promise.all([pulou, pronto]), espera(ESPERA_MAXIMA)]);
      if (!vivo) return;
      soltar();
      await correr();
      await espera(700); // as pegadas somem sozinhas
      if (vivo) aoFim();
    })();
    return () => { vivo = false; soltar(); cancelAnimationFrame(quadro); };
  }, [aoPuxar, aoFim]);

  return (
    <div ref={raiz} aria-hidden="true" data-fase="quica" className="entrada fixed inset-x-0 top-0 z-60 overflow-hidden">
      <div ref={rastro} className="rastro-abre absolute inset-x-0">
        {Array.from({ length: 9 }, (_, i) => <span key={i} className="pegada" style={{ left: `${((i + 0.4) / 9) * 100}%`, top: i % 2 ? 0 : 'clamp(16px,2.6vw,36px)' }}><Patinha className="w-[clamp(20px,2.4vw,34px)]" /></span>)}
      </div>
      <svg className="absolute inset-0 size-full"><path ref={laranja} className="fill-laranja" /><path ref={escura} className="fill-mato" /></svg>
      <div ref={marca} className="marca-abre absolute flex font-titulo leading-none text-menta">
        {LETRAS.map((x, i) => <span key={i} className="block overflow-clip pt-[0.12em] pb-[0.3em]"><span className="sobe block" style={{ animationDelay: `${SOBE[i]}s` }}>{x}</span></span>)}
      </div>
      <span ref={bola} className="quica-x absolute"><span className="quica-y block"><span className="quica-amassa block"><img src="/img/fotos/bolinha.webp" alt="" width={320} height={322} fetchPriority="high" className="quica-gira block w-full" /></span></span></span>
      <div ref={cao} className="cao-abre absolute left-0" style={{ transform: 'translate3d(-100%,0,0)' }}><Galope /></div>
    </div>
  );
}
