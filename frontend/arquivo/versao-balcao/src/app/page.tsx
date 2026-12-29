import { Abertura } from '@/componentes/inicio/Abertura';
import { Caminho } from '@/componentes/inicio/Caminho';
import { Cochilo } from '@/componentes/inicio/Cochilo';
import { Duvidas } from '@/componentes/inicio/Duvidas';
import { Faixa } from '@/componentes/inicio/Faixa';
import { Favoritos } from '@/componentes/inicio/Favoritos';
import { Portas } from '@/componentes/inicio/Portas';
import { Prateleira } from '@/componentes/inicio/Prateleira';
import { Rodape } from '@/componentes/layout/Rodape';
import { Topo } from '@/componentes/layout/Topo';

export default function Inicio() {
  return (
    <>
      <Topo sobre />
      <main id="conteudo">
        <Abertura />
        <Faixa />
        <Favoritos />
        <Prateleira />
        <Portas />
        <Caminho />
        <Duvidas />
        <Cochilo />
      </main>
      <Rodape />
    </>
  );
}
