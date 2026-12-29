import Image from 'next/image';

/** Imagem de produto. As da casa passam pelo otimizador do Next; um endereço de fora, cadastrado no painel, vai direto. */
export const Foto = ({ src, sizes, className = '', logo = false }: { src: string; sizes: string; className?: string; /** Já aparece na primeira tela. */ logo?: boolean }) =>
  src.startsWith('/img/') ? <Image src={src} alt="" fill sizes={sizes} loading={logo ? 'eager' : 'lazy'} className={`object-contain ${className}`} /> : <img src={src} alt="" loading="lazy" className={`absolute inset-0 size-full object-contain ${className}`} />;
