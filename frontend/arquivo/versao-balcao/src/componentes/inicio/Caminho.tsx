'use client';
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll } from 'motion/react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Rastro } from '@/componentes/pedido/Rastro';
import { Viagem } from '@/componentes/pedido/Viagem';
import { Patinha } from '@/componentes/ui/Marca';
import { demonstracao } from '@/lib/api';
import { EXEMPLO } from '@/lib/api/amostra';
import { useReduz } from '@/lib/ganchos';
import { CAMINHO, TEXTOS } from '@/lib/status';

const SAIDA = [0.23, 1, 0.32, 1] as const;
const ITENS = ['racao-cao', 'corda', 'coleira', 'bifinho'].map((i) => `/img/produtos/${i}.webp`);
const CENAS = [
  ['O pedido chega no balcão', 'Você finaliza a compra e recebe um código. O Caramelo já fica de prontidão.'],
  ['Cada item vai para a caixa', 'A gente confere tudo antes de fechar. Depois a caixa vai nas costas do Caramelo.'],
  ['Ele pega o caminho de casa', 'Daqui em diante é só seguir o rastro. A página do pedido se atualiza sozinha.'],
  ['Chegou, pode abrir a porta', 'A caixa fica com você e o rastro termina no seu capacho.'],
] as const;
/** Com "reduzir movimento", cada etapa mostra um quadro parado. */
const QUADROS = [0.9, 1.46, 2.6, 3.8] as const;

/** A rolagem conta a viagem do pedido: um trecho para cada status da API. */
export function Caminho() {
  const reduz = useReduz(), trilho = useRef<HTMLElement>(null), h = useMotionValue(0);
  const [etapa, setEtapa] = useState(0);
  const { scrollYProgress } = useScroll({ target: trilho, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const i = Math.min(3, Math.floor(p * 3.9));
    h.set(reduz ? QUADROS[i]! : p * 3.9);
    setEtapa(i);
  });
  useEffect(() => { if (reduz) h.set(QUADROS[0]); }, [reduz, h]);

  const status = CAMINHO[etapa]!, [titulo, texto] = CENAS[etapa]!;
  return (
    <section ref={trilho} id="caminho" aria-label="Como o pedido chega" className="relative mt-secao h-[460svh]">
      <div className="capitulo sticky top-0 h-svh min-h-[560px] overflow-hidden" style={{ backgroundColor: TEXTOS[status].cor }}>
        <Viagem h={h} itens={ITENS} className="absolute inset-x-0 top-[calc(76px+3svh+168px)] bottom-19 max-md:top-[calc(76px+3svh+250px)] max-md:bottom-24" />

        <div className="absolute inset-x-margem top-[calc(76px+3svh)] flex items-start justify-between gap-10 max-md:block">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={etapa} initial={{ opacity: 0, transform: 'translateY(18px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} exit={{ opacity: 0, transform: 'translateY(-10px)', transition: { duration: 0.14 } }} transition={{ duration: 0.45, ease: SAIDA }}>
              <h2 className="text-[clamp(2rem,1.1rem+3.6vw,4.25rem)]">{titulo}</h2>
              <p className="mt-3 max-w-[46ch] text-lead max-md:text-base">{texto}</p>
            </motion.div>
          </AnimatePresence>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={etapa} data-ui initial={{ opacity: 0, transform: 'translateY(-24px) scale(0.96)' }} animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ delay: 0.25, duration: 0.5, ease: SAIDA }} className="flex w-[340px] shrink-0 items-start gap-3 rounded-3xl bg-white p-4 max-md:mt-4 max-md:w-full">
              <span className="arco grid h-10 w-8 shrink-0 place-items-end justify-center bg-laranja pb-2 text-white"><Patinha className="w-5" /></span>
              <p className="text-peq leading-snug"><strong className="block">CozyPet no WhatsApp</strong>{TEXTOS[status].aviso}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {etapa === 3 && demonstracao && <Link href={`/pedido/${EXEMPLO}`} style={{ animationDelay: '0.5s' }} className="entra-linha botao botao-1 absolute bottom-[calc(76px+20px)] left-[calc(var(--spacing-margem)+20px)] max-md:inset-x-[calc(var(--spacing-margem)+12px)] max-md:bottom-[calc(96px+12px)]">Ver um pedido em andamento</Link>}
        <Rastro etapa={etapa} className="absolute inset-x-margem bottom-6 max-md:bottom-4" />
      </div>
    </section>
  );
}
