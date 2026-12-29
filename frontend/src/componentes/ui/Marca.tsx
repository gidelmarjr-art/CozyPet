import type { CSSProperties } from 'react';

/** A patinha do Caramelo. Cor pelo `currentColor`. */
export function Patinha({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 36" className={className} style={style} fill="currentColor" aria-hidden="true">
      <ellipse cx="20" cy="26" rx="10" ry="8.4" />
      <ellipse cx="6.4" cy="16.4" rx="4" ry="5.6" transform="rotate(-20 6.4 16.4)" />
      <ellipse cx="15" cy="7.4" rx="4" ry="5.8" transform="rotate(-6 15 7.4)" />
      <ellipse cx="25" cy="7.4" rx="4" ry="5.8" transform="rotate(6 25 7.4)" />
      <ellipse cx="33.6" cy="16.4" rx="4" ry="5.6" transform="rotate(20 33.6 16.4)" />
    </svg>
  );
}

/** A marca é a portinha de pet da loja. */
export function Marca({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-titulo text-[1.625rem] leading-none tracking-tight ${className}`}>
      <span className="arco grid h-9 w-7 place-items-end justify-center bg-laranja pb-1.5 text-white"><Patinha className="w-4.5" /></span>
      CozyPet
    </span>
  );
}
