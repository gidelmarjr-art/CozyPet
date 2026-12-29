import type { Metadata } from 'next';
import { Produtos } from '@/componentes/painel/Produtos';

export const metadata: Metadata = { title: 'Produtos' };
export default function Pagina() { return <Produtos />; }
