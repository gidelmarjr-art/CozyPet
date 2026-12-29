import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

const Flecha = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7" /></svg>;
/** Duas setas: uma sai pela direita enquanto a outra entra pela esquerda. */
export const Setas = () => <><Flecha /><Flecha /></>;

type Jeito = { children: ReactNode; className?: string; tom?: 'branca' | 'cheia' | 'cinza'; porte?: 'menor' };
const miolo = (texto: ReactNode) => <><span className="pilula-cor" aria-hidden="true" /><span className="pilula-nome">{texto}</span><span className="pilula-seta" aria-hidden="true"><Setas /></span></>;

/** O botão da casa: um círculo com seta que cresce até pintar tudo. Endereço de telefone ou de fora vira <a> comum. */
export const Pilula = ({ href, children, className = '', tom = 'branca', porte }: Jeito & { href: string }) => {
  const p = { className: `pilula ${className}`, 'data-tom': tom, 'data-porte': porte, children: miolo(children) };
  return href.startsWith('/') ? <Link href={href} {...p} /> : <a href={href} {...p} />;
};
export const PilulaBotao = ({ children, className = '', tom = 'branca', porte, ...resto }: Jeito & ButtonHTMLAttributes<HTMLButtonElement>) => <button type="button" className={`pilula ${className}`} data-tom={tom} data-porte={porte} {...resto}>{miolo(children)}</button>;
