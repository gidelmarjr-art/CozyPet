'use client';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import Image from 'next/image';
import { useRef, type CSSProperties } from 'react';
import { Risco, Titulo, Vista } from '@/componentes/ui/Movimento';
import { Pilula } from '@/componentes/ui/Pilula';
import { useReduz } from '@/lib/ganchos';

const MOTIVOS = [
  ['Sem conta para criar', 'O pedido usa só nome, WhatsApp e endereço.', { left: 0, top: '3%' }],
  ['Você paga na entrega', 'Pix, cartão ou dinheiro. Nada é cobrado pelo site.', { right: 0, top: '14%' }],
  ['Aviso a cada passo', 'Cada mudança do pedido chega no seu WhatsApp.', { left: '5%', bottom: '6%' }],
  ['Troca em até 7 dias', 'Brinquedo e cama, com a embalagem.', { right: '3%', bottom: 0 }],
] as const;
/** [foto, onde fica, largura, quanto anda com a rolagem, giro] */
const SOLTOS = [
  ['osso', { left: '27%', top: '-3%' }, 'w-[clamp(58px,8vw,122px)]', 1, 14],
  ['graos', { left: '3%', top: '40%' }, 'w-[clamp(70px,11vw,170px)]', 0.7, -10],
  ['pena', { right: '23%', top: '-7%' }, 'w-[clamp(54px,8vw,120px)]', 1.25, 20],
  ['peixes', { right: '3%', top: '46%' }, 'w-[clamp(64px,9.5vw,146px)]', 0.85, 12],
  ['erva', { left: '34%', bottom: '-13%' }, 'w-[clamp(56px,8.5vw,130px)]', 1.1, -16],
  ['sementes', { right: '33%', bottom: '-12%' }, 'w-[clamp(60px,8vw,124px)]', 0.75, 10],
] as const;

function Solto({ nome, onde, largura, forca, giro, rolou }: { nome: string; onde: CSSProperties; largura: string; forca: number; giro: number; rolou: ReturnType<typeof useSpring> }) {
  const reduz = useReduz(), y = useTransform(rolou, [0, 1], [90 * forca, -110 * forca]), x = useTransform(rolou, [0, 1], [-16 * forca, 26 * forca]), rotate = useTransform(rolou, [0, 1], [-giro, giro]);
  return <motion.div aria-hidden="true" className={`solto ${largura}`} style={reduz ? onde : { ...onde, x, y, rotate }}><Image src={`/img/fotos/solto-${nome}.webp`} alt="" width={372} height={400} sizes="12vw" className="w-full" /></motion.div>;
}

/** A caixa do pedido vista de cima, com o que a loja promete em volta. */
export function Motivos() {
  const palco = useRef<HTMLDivElement>(null), reduz = useReduz();
  const { scrollYProgress } = useScroll({ target: palco, offset: ['start end', 'end start'] }), rolou = useSpring(scrollYProgress, { stiffness: 60, damping: 20, mass: 0.6 });
  const rotate = useTransform(rolou, [0, 1], [-7, 6]);
  return (
    <section aria-labelledby="motivos-t" className="overflow-x-clip bg-menta px-margem pt-[clamp(40px,5vw,80px)] pb-[clamp(56px,6vw,100px)]">
      <div className="text-center">
        <Titulo id="motivos-t">{'Tudo o que ele precisa\nnuma caixa só'}</Titulo>
        <Risco tipo="laco" className="mx-auto mt-6 w-[clamp(120px,14vw,200px)]" />
        <p className="text-balance mx-auto mt-6 max-w-[52ch] text-lead">A loja separa item por item e fecha a caixa no balcão. Daí em diante ela tem um código, e você vê onde ela está até tocar a campainha.</p>
      </div>
      <div className="relative mt-[clamp(36px,5vw,72px)]">
        <svg viewBox="0 0 1440 800" aria-hidden="true" className="absolute top-1/2 left-1/2 w-[max(100vw,1000px)] -translate-x-1/2 -translate-y-1/2 overflow-visible"><path d="M-80 250C160 110 420 170 640 350C880 550 1080 720 1540 640" fill="none" stroke="var(--color-laranja)" strokeWidth="112" strokeLinecap="round" /></svg>
        <Vista limiar={0.2} className="motivos"><div ref={palco} className="absolute inset-0" />
          {SOLTOS.map(([nome, onde, largura, forca, giro]) => <Solto key={nome} nome={nome} onde={onde} largura={largura} forca={forca} giro={giro} rolou={rolou} />)}
          <motion.div className="motivos-caixa" style={reduz ? undefined : { rotate }}><Image src="/img/fotos/caixa-cima.webp" alt="Caixa de papelão aberta, vista de cima, com ração, coleira laranja, corda, bolinha, ratinho e uma tigela de biscoitos" width={1024} height={1024} sizes="(max-width: 900px) 84vw, 47vw" className="w-full" /></motion.div>
          {MOTIVOS.map(([titulo, texto, onde], i) => (
            <div key={titulo} className="motivo sobe" style={{ ...(onde as CSSProperties), '--d': `${i * 0.26}s` } as CSSProperties}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 13l5.5 5.5L20 6" /></svg>
              <div><h3 className="font-corpo text-lead leading-tight font-bold tracking-normal max-md:text-base">{titulo}</h3><p className="mt-1.5 max-md:hidden">{texto}</p></div>
            </div>
          ))}
        </Vista>
      </div>
      <div className="mt-[clamp(48px,6vw,90px)] text-center"><Pilula href="/produtos" tom="cheia" className="md:min-w-[320px]">Montar a minha caixa</Pilula></div>
    </section>
  );
}
