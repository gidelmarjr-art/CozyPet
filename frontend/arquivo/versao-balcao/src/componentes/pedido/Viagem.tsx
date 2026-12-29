'use client';
import type { MotionValue } from 'motion/react';
import { useEffect, useRef } from 'react';
import { Foto } from '@/componentes/ui/Foto';
import { Galope } from '@/componentes/ui/Galope';
import { Patinha } from '@/componentes/ui/Marca';

/*
 * A viagem da caixa em fotos. `h` vai de 0 a 4, um trecho para cada status da API:
 *   0 recebido: a caixa aberta e os itens do pedido em volta;
 *   1 em preparo: cada item cai na caixa e ela fecha;
 *   2 saiu: a caixa sobe nas costas do Caramelo e ele corre;
 *   3 entregue: a porta de casa.
 * A página inicial liga `h` à rolagem; a de acompanhamento, ao status do pedido.
 */
const prende = (x: number) => Math.min(1, Math.max(0, x)), trecho = (a: number, b: number, h: number) => prende((h - a) / (b - a));
const mistura = (a: number, b: number, k: number) => a + (b - a) * k, saida = (k: number) => 1 - (1 - k) ** 3, entrada = (k: number) => k ** 3, meio = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
/** Lugar de cada item em volta da caixa, em larguras de caixa a partir da boca. */
const VOLTA = [[-0.92, -0.02], [0.92, -0.06], [0, -0.44], [-1.42, 0.2], [1.42, 0.16]] as const;
/** No celular não há lado: eles ficam empilhados por cima. */
const VOLTA_CEL = [[-0.36, -0.3], [0.37, -0.36], [0, -0.68], [-0.36, -0.74], [0.38, -0.86]] as const;
const MAXIMO = VOLTA.length;

export function Viagem({ itens, h, className = '' }: { itens: string[]; h: MotionValue<number>; className?: string }) {
  const palco = useRef<HTMLDivElement>(null), caixa = useRef<HTMLDivElement>(null), aberta = useRef<HTMLImageElement>(null), frente = useRef<HTMLImageElement>(null), fechada = useRef<HTMLImageElement>(null);
  const pecas = useRef<(HTMLSpanElement | null)[]>([]), rua = useRef<HTMLDivElement>(null), cao = useRef<HTMLDivElement>(null), pegadas = useRef<HTMLDivElement>(null), porta = useRef<HTMLDivElement>(null), foto = useRef<HTMLImageElement>(null);
  const lista = itens.slice(0, MAXIMO), n = lista.length;

  useEffect(() => {
    const el = palco.current!;
    let L = 0, A = 0;
    const pintar = (h: number) => {
      const c = caixa.current;
      if (!L || !A || !c) return;
      // a caixa: o quadro da foto tem 860 por 760; a boca fica a 31% e o chão a 90%
      const cel = L < 700, lc = Math.min(L * (cel ? 0.72 : 0.62), A * (cel ? 0.66 : 0.92)), ac = lc * (760 / 860), x0 = L / 2 - lc / 2, y0 = A * 0.985 - ac * 0.905;
      const fechou = h >= 1.87, aperta = Math.sin(trecho(1.76, 1.98, h) * Math.PI); // troca de foto no auge do amasso
      const lg = Math.min(L * 0.86, A * 1.28), ag = lg * (420 / 780), chega = saida(trecho(2.02, 2.42, h)), vai = entrada(trecho(2.72, 2.97, h));
      const xg = mistura(-lg * 1.05, L * 0.52 - lg / 2, chega) + (L * 0.5 + lg) * vai, yg = A * 0.93 - ag;
      const sobe = meio(trecho(1.98, 2.34, h)), menor = mistura(1, (0.17 * lg) / lc, sobe);
      const xc = mistura(x0, xg + lg * 0.52 - lc / 2, sobe), yc = mistura(y0, yg + ag * 0.28 - ac * 0.9, sobe) - Math.sin(sobe * Math.PI) * A * 0.3;
      c.style.transform = `translate3d(${xc}px,${yc}px,0) scale(${menor * (1 + aperta * 0.07)},${menor * (1 - aperta * 0.15)}) rotate(${Math.sin(sobe * Math.PI) * -14}deg)`;
      c.style.width = `${lc}px`;
      c.style.opacity = String(1 - trecho(2.28, 2.36, h));
      aberta.current!.style.opacity = frente.current!.style.opacity = fechou ? '0' : '1';
      fechada.current!.style.opacity = fechou ? '1' : '0';

      const t = lc * (n > 3 || cel ? 0.38 : 0.46), janela = 0.62 / Math.max(1, n);
      pecas.current.forEach((e, i) => {
        if (!e || i >= n) return;
        const [vx, vy] = (cel ? VOLTA_CEL : VOLTA)[i]!, aperto = Math.min(1, (L / 2 - t * 0.5) / (Math.abs(vx || 1) * lc));
        const fx = vx * lc * aperto, fy = vy * lc, vem = saida(trecho(0.02 + i * 0.07, 0.42 + i * 0.07, h)), cai = trecho(1.06 + i * janela, 1.06 + (i + 1.25) * janela, h);
        // sobe em arco e mergulha pela boca, atrás da frente da caixa
        const k = cai, px = (1 - k) ** 2 * fx + 2 * (1 - k) * k * fx * 0.25, py = (1 - k) ** 2 * fy + 2 * (1 - k) * k * -lc * 0.72 + k * k * lc * 0.3;
        const lado = vx < 0 ? -1 : 1, boca = lc * 0.3;
        e.style.width = e.style.height = `${t}px`;
        e.style.transform = `translate3d(${lc / 2 + px - t / 2 + lado * (1 - vem) * L * 0.6}px,${boca + py - t / 2 - (1 - vem) * A * 0.2}px,0) rotate(${lado * (1 - vem) * 60 + lado * -k * 34}deg) scale(${mistura(1, 0.6, saida(k))})`;
        e.style.opacity = fechou || cai >= 1 ? '0' : String(prende(vem * 3));
      });

      const naRua = h > 2 && h < 3;
      rua.current!.style.visibility = naRua ? 'visible' : 'hidden';
      rua.current!.dataset.parado = String(!naRua);
      if (naRua) {
        rua.current!.style.setProperty('--volta', `${A * 0.62 * 3}px`);
        rua.current!.style.setProperty('--sobe', `${(1 - saida(trecho(2, 2.24, h)) + entrada(trecho(2.84, 3, h))) * 100}%`);
        cao.current!.style.width = `${lg}px`;
        cao.current!.style.transform = `translate3d(${xg}px,${yg}px,0)`;
        pegadas.current!.style.width = `${Math.max(0, xg + lg * 0.3)}px`;
      }

      // a portinha da marca se abre até virar a foto inteira
      const k = meio(trecho(2.92, 3.32, h)), w = mistura(0, L, k), a = mistura(0, A, prende(k * 1.15)), r = mistura(L * 0.3, 28, k);
      porta.current!.style.visibility = k > 0 ? 'visible' : 'hidden';
      porta.current!.style.clipPath = `inset(${A - a}px ${(L - w) / 2}px 0 round ${Math.min(r, w / 2)}px ${Math.min(r, w / 2)}px ${28 * k}px ${28 * k}px)`;
      foto.current!.style.transform = `scale(${mistura(1.3, 1, saida(trecho(2.86, 3.7, h)))})`;
      el.dataset.pronta = 'true';
    };
    const olho = new ResizeObserver(() => { L = el.clientWidth; A = el.clientHeight; pintar(h.get()); });
    olho.observe(el);
    const soltar = h.on('change', pintar);
    return () => { olho.disconnect(); soltar(); };
  }, [h, n]);

  return (
    <div ref={palco} aria-hidden="true" className={`viagem ${className}`}>
      <div ref={rua} className="rua absolute inset-0 overflow-hidden" data-parado="true">
        <span className="casas" /><span className="chao" />
        <div ref={pegadas} className="pegadas">{Array.from({ length: 24 }, (_, i) => <Patinha key={i} className={`absolute w-[26px] rotate-90 ${i % 2 ? 'top-0' : 'top-[24px]'}`} style={{ right: i * 74 }} />)}</div>
        <div ref={cao} className="absolute top-0 left-0"><Galope /></div>
      </div>
      <div ref={caixa} className="absolute top-0 left-0 origin-[50%_90%]">
        <img ref={aberta} src="/img/fotos/caixa-aberta.webp" alt="" width={860} height={760} loading="lazy" className="block w-full max-w-none" />
        {lista.map((src, i) => <span key={src + i} ref={(e) => { pecas.current[i] = e; }} className="absolute top-0 left-0 opacity-0"><span className="flutua absolute inset-0" style={{ animationDelay: `${i * -0.7}s` }}><Foto src={src} sizes="260px" /></span></span>)}
        <img ref={frente} src="/img/fotos/caixa-frente.webp" alt="" width={860} height={760} loading="lazy" className="absolute inset-0 w-full max-w-none" />
        <img ref={fechada} src="/img/fotos/caixa-fechada.webp" alt="" width={860} height={760} loading="lazy" className="absolute inset-0 w-full max-w-none opacity-0" />
      </div>
      <div ref={porta} className="invisible absolute inset-y-0 inset-x-margem overflow-hidden"><img ref={foto} src="/img/fotos/porta.webp" alt="" width={1536} height={1024} loading="lazy" className="size-full origin-[62%_70%] object-cover object-[72%_68%]" /></div>
    </div>
  );
}
