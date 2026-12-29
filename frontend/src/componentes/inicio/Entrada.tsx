'use client';
import { useEffect, useRef, useState } from 'react';
import { Galope } from '@/componentes/ui/Galope';
import { Patinha } from '@/componentes/ui/Marca';

/*
 * A abertura do site:
 *   1. a bolinha quica três vezes e cada pulo levanta um pedaço da marca (só CSS, começa antes do JavaScript);
 *   2. o Caramelo atravessa a tela correndo e puxa a cortina: as letras gigantes sobem quando ele passa por elas;
 *   3. a primeira tela chega (`data-abriu` no <html>) e, no fim, `data-viu` devolve a página ao normal.
 * Qualquer toque, tecla ou rolagem adianta para a corrida. Quem decide se ela passa é o script do layout.
 */
const LETRAS = [...'CozyPet'], CORRIDA_MS = 1100, ESPERA_MAXIMA = 4200;
/** Segundos até a letra subir: a hora de cada quique, igual à dos @keyframes quica. */
const SOBE = [0.36, 0.4, 0.9, 0.94, 1.33, 1.37, 1.41];
const espera = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));

/** Quem volta para a página inicial navegando não assiste outra vez. */
let jaViu = false;

export function Entrada() {
  const [passa, setPassa] = useState(() => !jaViu);
  const raiz = useRef<HTMLDivElement>(null), bola = useRef<HTMLSpanElement>(null), marca = useRef<HTMLDivElement>(null), cao = useRef<HTMLDivElement>(null);
  const escura = useRef<SVGPathElement>(null), laranja = useRef<SVGPathElement>(null), rastro = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = document.documentElement;
    const normal = () => { h.dataset.viu = ''; delete h.dataset.abriu; };
    // não era o caso, ou a página voltou já rolada
    if (h.dataset.viu !== undefined || scrollY > innerHeight * 0.5) { normal(); jaViu = true; setPassa(false); return; }

    let vivo = true, quadro = 0, pular = () => {};
    const pulou = new Promise<void>((ok) => { pular = ok; });
    const eventos = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;
    eventos.forEach((e) => addEventListener(e, pular, { passive: true }));
    const soltar = () => eventos.forEach((e) => removeEventListener(e, pular));

    const correr = () => new Promise<void>((ok) => {
      const c = cao.current, r = raiz.current, m = marca.current?.getBoundingClientRect();
      if (!c || !r) { ok(); return; }
      r.dataset.fase = 'corre'; // a rolagem volta aqui, com tudo ainda coberto
      const l = innerWidth, a = r.offsetHeight, lc = c.offsetWidth, pegadas = [...(rastro.current?.children ?? [])] as HTMLElement[];
      const letras = [...document.querySelectorAll<HTMLElement>('.palavra .letra')].map((e) => { const b = e.getBoundingClientRect(); return { e, x: b.left + b.width * 0.6 }; });
      const folga = l < 700 ? 60 : 120, puxa = l < 700 ? 90 : 200;
      // a borda da cortina é uma curva: o meio vai na frente, em cima e embaixo ficam para trás
      const cortina = (x: number, p: number) => `M${x - puxa * p} 0Q${x + puxa} ${a * 0.62} ${x - puxa * p} ${a}H${l + 400}V0Z`;
      let t0 = 0;
      const passo = (t: number) => {
        if (!vivo) return;
        t0 ||= t;
        const p = Math.min(1, (t - t0) / CORRIDA_MS), x = -lc + (l + lc + 460) * (p * 0.82 + p * p * 0.18), centro = x + lc * 0.42;
        c.style.transform = `translate3d(${x}px,0,0)`;
        escura.current?.setAttribute('d', cortina(centro, 1));
        laranja.current?.setAttribute('d', cortina(centro - folga, 1.35));
        if (m && marca.current) marca.current.style.clipPath = `inset(-60% -60% -60% ${Math.max(-600, centro - m.left)}px)`;
        pegadas.forEach((e, i) => { if (x + lc * 0.3 > ((i + 0.4) / pegadas.length) * l) e.dataset.pisou = ''; });
        for (const y of letras) if (centro - folga - puxa * 0.4 > y.x) y.e.dataset.subiu = '';
        if (centro > l * 0.42) h.dataset.abriu = '';
        if (p < 1) quadro = requestAnimationFrame(passo); else ok();
      };
      quadro = requestAnimationFrame(passo);
    });

    void (async () => {
      const quicou = Promise.all(bola.current?.getAnimations({ subtree: true }).map((x) => x.finished.catch(() => {})) ?? []);
      const corrida = new Image(); corrida.src = '/img/fotos/galope.webp';
      // a cortina só abre com as fotos prontas: a da corrida e a de quem espera atrás dela
      const pronto = Promise.all([corrida, ...document.querySelectorAll<HTMLImageElement>('.nasce [data-no="true"] img')].map((i) => i.decode().catch(() => {})));
      await Promise.race([Promise.all([quicou, pronto]), Promise.all([pulou, pronto]), espera(ESPERA_MAXIMA)]);
      if (!vivo) return;
      soltar();
      await correr();
      await espera(700); // as pegadas somem sozinhas
      if (!vivo) return;
      jaViu = true; setPassa(false);
      await Promise.allSettled(document.getAnimations().filter((x) => x instanceof CSSAnimation && x.animationName.startsWith('abre-')).map((x) => x.finished));
      if (vivo) normal();
    })();
    return () => { vivo = false; soltar(); cancelAnimationFrame(quadro); };
  }, []);

  if (!passa) return null;
  return (
    <div ref={raiz} aria-hidden="true" data-fase="quica" className="entrada">
      <div ref={rastro} className="rastro-abre absolute inset-x-0">
        {Array.from({ length: 9 }, (_, i) => <span key={i} className="pegada" style={{ left: `${((i + 0.4) / 9) * 100}%`, top: i % 2 ? 0 : 'clamp(18px,2.4vw,34px)' }}><Patinha className="w-[clamp(20px,2.2vw,32px)]" /></span>)}
      </div>
      <svg className="absolute inset-0 size-full"><path ref={laranja} className="fill-laranja" /><path ref={escura} className="fill-mato" /></svg>
      <div ref={marca} className="marca-abre absolute flex font-titulo leading-none text-menta">
        {LETRAS.map((x, i) => <span key={i} className="block overflow-clip pt-[0.12em] pb-[0.3em]"><span className="letra-abre block" style={{ animationDelay: `${SOBE[i]}s` }}>{x}</span></span>)}
      </div>
      <span ref={bola} className="quica-x absolute"><span className="quica-y block"><span className="quica-amassa block"><img src="/img/fotos/bolinha.webp" alt="" width={320} height={322} fetchPriority="high" className="quica-gira block w-full" /></span></span></span>
      <div ref={cao} className="cao-abre absolute left-0" style={{ transform: 'translate3d(-100%,0,0)' }}><Galope /></div>
    </div>
  );
}
