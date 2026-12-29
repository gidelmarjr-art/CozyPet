import type { Metadata } from 'next';
import { Pedidos } from '@/componentes/painel/Pedidos';

export const metadata: Metadata = { title: 'Pedidos' };
export default function Pagina() { return <Pedidos />; }
