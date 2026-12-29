'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Marca } from '@/componentes/ui/Marca';
import { api, demonstracao } from '@/lib/api';
import { SAIU } from '@/lib/api/contrato';
import { recomecar } from '@/lib/api/demo';

const ABAS = [['/painel', 'Pedidos'], ['/painel/produtos', 'Produtos']] as const;

export function Barra() {
  const caminho = usePathname();
  return (
    <header className="border-b border-nevoa2">
      <div className="flex min-h-16 flex-wrap items-center gap-x-8 px-margem">
        <Link href="/painel" aria-label="Painel CozyPet" className="py-3"><Marca className="text-[1.375rem]" /></Link>
        <nav aria-label="Painel" className="flex gap-1 font-semibold max-md:order-3 max-md:-mx-4 max-md:w-[calc(100%+2rem)]">
          {ABAS.map(([href, nome]) => <Link key={href} href={href} aria-current={caminho === href ? 'page' : undefined} className="flex h-16 items-center border-b-[3px] border-transparent px-4 text-tinta2 hover:text-tinta aria-[current]:border-tinta aria-[current]:text-tinta max-md:h-12">{nome}</Link>)}
        </nav>
        <Link href="/" className="elo ml-auto text-peq">Ver a loja</Link>
        {!demonstracao && <button type="button" className="elo -ml-3 min-h-11 text-peq" onClick={() => void api.sair().finally(() => window.dispatchEvent(new Event(SAIU)))}>Sair</button>}
      </div>
      {demonstracao && <p className="bg-sol px-margem py-2 text-peq">Demonstração: os dados ficam só neste navegador. <button type="button" className="elo" onClick={() => { recomecar(); location.reload(); }}>Voltar aos dados iniciais</button></p>}
    </header>
  );
}
