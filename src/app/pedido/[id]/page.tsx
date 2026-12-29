import type { Metadata } from 'next';
import { Rodape } from '@/componentes/layout/Rodape';
import { Topo } from '@/componentes/layout/Topo';
import { Acompanhar } from '@/componentes/pedido/Acompanhar';
import { lerCodigo } from '@/lib/formato';

type Props = { params: Promise<{ id: string }> };
const codigo = async ({ params }: Props) => { const { id } = await params; return lerCodigo(id) ?? id.slice(0, 12).toUpperCase(); };

export const generateMetadata = async (p: Props): Promise<Metadata> => ({ title: `Pedido ${await codigo(p)}`, robots: { index: false } });

export default async function Pagina(p: Props) {
  const id = await codigo(p);
  return <><Topo sobre="cor" /><main id="conteudo" className="min-h-svh"><Acompanhar key={id} id={id} /></main><Rodape compra /></>;
}
