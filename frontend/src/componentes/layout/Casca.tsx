'use client';
import Lenis from 'lenis';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useMouse, useReduz } from '@/lib/ganchos';

/*
 * O que envolve todas as páginas: a rolagem macia, a cortina entre uma página e outra e a bolinha que segue o mouse.
 * Nada disso existe no toque nem para quem pediu menos movimento.
 */
export function Casca() {
  const reduz = useReduz(), mouse = useMouse(), caminho = usePathname(), rota = useRouter();
  const cortina = useRef<HTMLDivElement>(null), cursor = useRef<HTMLDivElement>(null), rolagem = useRef<Lenis>(null), fechada = useRef(false);
  const painel = caminho.startsWith('/painel');

  // a abertura passou (ou não era o caso): dali em diante ninguém espera por ela
  useEffect(() => {
    const h = document.documentElement;
    if (h.dataset.viu !== undefined) return;
    const fim = () => { h.dataset.viu = ''; };
    if (caminho !== '/') return fim();
    const cenas = document.getAnimations().filter((a) => a instanceof CSSAnimation && a.animationName.startsWith('abre-'));
    let vivo = true;
    void Promise.allSettled(cenas.map((a) => a.finished)).then(() => { if (vivo) fim(); });
    return () => { vivo = false; };
  }, [caminho]);

  useEffect(() => {
    if (reduz || !mouse || painel) return;
    const l = new Lenis({ autoRaf: true, autoToggle: true, lerp: 0.075, wheelMultiplier: 1.1, anchors: { duration: 1.2, easing: (t) => 1 - (1 - t) ** 3 } });
    rolagem.current = l;
    return () => { l.destroy(); rolagem.current = null; };
  }, [reduz, mouse, painel]);

  const abrirCortina = useRef(() => {});
  // cortina: fecha da direita, a página troca, abre para a direita
  useEffect(() => {
    if (reduz) return;
    let espera: ReturnType<typeof setTimeout>;
    const clique = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null, pano = cortina.current;
      if (!a || !pano || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const u = new URL(a.href);
      if (u.origin !== location.origin || u.pathname === location.pathname) return;
      e.preventDefault();
      if (fechada.current) return;
      fechada.current = true;
      pano.style.transformOrigin = '100% 50%';
      void pano.animate({ transform: ['scaleX(0)', 'scaleX(1)'] }, { duration: 450, easing: 'cubic-bezier(.455,.03,.515,.955)', fill: 'forwards' }).finished.then(() => { rolagem.current?.stop(); rota.push(u.pathname + u.search + u.hash); });
      espera = setTimeout(() => abrirCortina.current(), 6000); // se a página não vier, ninguém fica preso atrás do pano
    };
    document.addEventListener('click', clique, true);
    return () => { clearTimeout(espera); document.removeEventListener('click', clique, true); };
  }, [reduz, rota]);
  useEffect(() => {
    abrirCortina.current = () => {
      const pano = cortina.current;
      if (!pano || !fechada.current) return;
      fechada.current = false;
      rolagem.current?.start();
      pano.style.transformOrigin = '0% 50%';
      pano.animate({ transform: ['scaleX(1)', 'scaleX(0)'] }, { duration: 650, easing: 'cubic-bezier(.25,.46,.45,.94)', fill: 'forwards' });
    };
    // dois quadros: a página nova já está pintada atrás do pano
    const q = requestAnimationFrame(() => requestAnimationFrame(() => abrirCortina.current()));
    return () => cancelAnimationFrame(q);
  }, [caminho]);

  // a bolinha chega um pouco depois do mouse
  useEffect(() => {
    const c = cursor.current;
    if (reduz || !mouse || painel || !c) return;
    let x = -50, y = -50, ax = x, ay = y, quadro = 0;
    const seguir = () => { x += (ax - x) / 6; y += (ay - y) / 6; c.style.transform = `translate3d(${x}px,${y}px,0)`; quadro = Math.abs(ax - x) + Math.abs(ay - y) > 0.2 ? requestAnimationFrame(seguir) : 0; };
    const mover = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      ax = e.clientX; ay = e.clientY;
      if (!('vivo' in c.dataset)) { x = ax; y = ay; c.dataset.vivo = ''; }
      const alvo = e.target as Element, nome = alvo.closest?.('[data-cursor]')?.getAttribute('data-cursor') ?? '', elo = !!alvo.closest?.('a, button, label, summary, select, input');
      c.toggleAttribute('data-nome', !!nome && !elo && nome !== 'some'); c.toggleAttribute('data-elo', elo); c.toggleAttribute('data-some', nome === 'some');
      if (nome && !elo && nome !== 'some') c.firstElementChild!.textContent = nome;
      quadro ||= requestAnimationFrame(seguir);
    };
    const sair = () => { delete c.dataset.vivo; };
    addEventListener('pointermove', mover, { passive: true });
    document.documentElement.addEventListener('pointerleave', sair);
    return () => { cancelAnimationFrame(quadro); removeEventListener('pointermove', mover); document.documentElement.removeEventListener('pointerleave', sair); sair(); };
  }, [reduz, mouse, painel]);

  return <><div ref={cortina} aria-hidden="true" className="cortina" /><div ref={cursor} aria-hidden="true" className="cursor"><span /></div></>;
}
