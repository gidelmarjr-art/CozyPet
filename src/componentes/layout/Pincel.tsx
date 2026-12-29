'use client';
import { useEffect, useRef } from 'react';
import { useMouse, useReduz } from '@/lib/ganchos';

const PONTOS = 26, GROSSO = 92;

/** O rastro laranja e grosso que o mouse deixa no rodapé. Fica atrás do texto e afina quando passa por algo que se clica. */
export function Pincel() {
  const tela = useRef<HTMLCanvasElement>(null), reduz = useReduz(), mouse = useMouse();
  useEffect(() => {
    const c = tela.current, casa = c?.parentElement, g = c?.getContext('2d');
    if (!c || !casa || !g || reduz || !mouse) return;
    const cor = getComputedStyle(c).color, p = Array.from({ length: PONTOS }, () => ({ x: 0, y: 0 }));
    let ax = 0, ay = 0, dentro = false, elo = false, largura = 0, opaco = 1, quadro = 0;
    const medir = () => { c.width = casa.clientWidth; c.height = casa.clientHeight; };
    const desenhar = () => {
      p.forEach((q, i) => { const alvo = i ? p[i - 1]! : { x: ax, y: ay }, k = i ? 0.42 : 0.3; q.x += (alvo.x - q.x) * k; q.y += (alvo.y - q.y) * k; });
      largura += ((dentro ? (elo ? 20 : GROSSO) : 0) - largura) * 0.14; opaco += ((elo ? 0.35 : 1) - opaco) * 0.14;
      g.clearRect(0, 0, c.width, c.height);
      g.globalAlpha = opaco; g.strokeStyle = cor; g.lineWidth = largura; g.lineCap = g.lineJoin = 'round';
      g.beginPath(); g.moveTo(p[0]!.x, p[0]!.y);
      for (let i = 1; i < PONTOS - 1; i++) g.quadraticCurveTo(p[i]!.x, p[i]!.y, (p[i]!.x + p[i + 1]!.x) / 2, (p[i]!.y + p[i + 1]!.y) / 2);
      g.lineTo(p[PONTOS - 1]!.x + 0.01, p[PONTOS - 1]!.y); g.stroke();
      quadro = dentro || largura > 0.5 ? requestAnimationFrame(desenhar) : 0;
      if (!quadro) g.clearRect(0, 0, c.width, c.height);
    };
    const mover = (e: PointerEvent) => {
      const r = casa.getBoundingClientRect();
      ax = e.clientX - r.left; ay = e.clientY - r.top;
      elo = !!(e.target as Element).closest?.('a, button, input, label');
      if (!dentro && largura < 1) p.forEach((q) => { q.x = ax; q.y = ay; });
      dentro = true; quadro ||= requestAnimationFrame(desenhar);
    };
    const sair = () => { dentro = false; };
    const ver = new ResizeObserver(medir); ver.observe(casa);
    casa.addEventListener('pointermove', mover); casa.addEventListener('pointerleave', sair);
    return () => { cancelAnimationFrame(quadro); ver.disconnect(); casa.removeEventListener('pointermove', mover); casa.removeEventListener('pointerleave', sair); };
  }, [reduz, mouse]);
  return <canvas ref={tela} aria-hidden="true" className="pointer-events-none absolute inset-0 text-laranja" />;
}
