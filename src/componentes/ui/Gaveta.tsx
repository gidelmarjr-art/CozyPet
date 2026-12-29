'use client';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

/** Painel lateral em um <dialog> nativo: foco preso, Esc e fundo já vêm do navegador. */
export function Gaveta({ titulo, aberta, fechar, children }: { titulo: string; aberta: boolean; fechar: () => void; children: ReactNode }) {
  const caixa = useRef<HTMLDialogElement>(null), id = useId();
  // segura o último conteúdo enquanto a gaveta desliza para fora
  const [guardado, setGuardado] = useState<{ titulo: string; children: ReactNode } | null>(null);
  if (aberta && (!guardado || guardado.children !== children || guardado.titulo !== titulo)) setGuardado({ titulo, children });
  const dentro = aberta ? { titulo, children } : guardado;

  useEffect(() => {
    const d = caixa.current;
    if (aberta && !d?.open) d?.showModal();
    if (!aberta && d?.open) d.close();
  }, [aberta]);

  return (
    <dialog ref={caixa} data-lenis-prevent aria-labelledby={id} className="gaveta bg-white text-tinta" onClose={() => { if (aberta) fechar(); }} onClick={(e) => { if (e.target === e.currentTarget) fechar(); }} onTransitionEnd={(e) => { if (!aberta && e.target === e.currentTarget) setGuardado(null); }}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 px-6 pt-5 pb-3 max-md:px-5">
          <h2 id={id} className="text-[1.875rem]">{dentro?.titulo ?? titulo}</h2>
          <button type="button" onClick={fechar} className="grid size-11 shrink-0 place-items-center rounded-full bg-nevoa transition-colors hover:bg-nevoa2" aria-label="Fechar"><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg></button>
        </div>
        {dentro?.children}
      </div>
    </dialog>
  );
}
