'use client';
import { motion, useScroll, useTransform } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';
import { Entra } from '@/componentes/ui/Movimento';

/** A última foto toma a tela toda e se acomoda devagar enquanto se rola. */
export function Cochilo() {
  const secao = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: secao, offset: ['start end', 'end end'] }), scale = useTransform(scrollYProgress, [0, 1], [1.1, 1]);
  return (
    <section ref={secao} aria-labelledby="cochilo-t" className="escuro relative overflow-hidden bg-mato text-white md:h-[max(100svh,64vw)]">
      <Entra className="relative z-10 px-margem pt-20 pb-10 md:ml-[35%] md:pt-[min(11svh,7vw)]">
        <h2 id="cochilo-t" className="text-[clamp(2.375rem,4vw,5rem)]">Entregue. Hora do cochilo</h2>
        <p className="mt-4 max-w-[44ch] text-lead">O Caramelo descansa até o próximo pedido. Quando a ração acabar, é só chamar.</p>
        <Link href="/produtos" className="botao botao-1 mt-6">Fazer um pedido</Link>
      </Entra>
      <motion.div style={{ scale }} className="origin-[45%_100%] md:absolute md:inset-0"><Image src="/img/fotos/cochilo.webp" alt="Caramelo e a gata dormindo juntos na cama verde de pelúcia, com a bolinha laranja ao lado" width={1536} height={1024} sizes="100vw" className="size-full object-cover object-[50%_100%] max-md:h-[78vw]" /></motion.div>
    </section>
  );
}
