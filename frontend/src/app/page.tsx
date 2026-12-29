import { Abertura } from '@/componentes/inicio/Abertura';
import { Brincadeira } from '@/componentes/inicio/Brincadeira';
import { Calculadora } from '@/componentes/inicio/Calculadora';
import { Caminho } from '@/componentes/inicio/Caminho';
import { Duvidas } from '@/componentes/inicio/Duvidas';
import { Motivos } from '@/componentes/inicio/Motivos';
import { Prateleira } from '@/componentes/inicio/Prateleira';
import { Rodape } from '@/componentes/layout/Rodape';
import { Topo } from '@/componentes/layout/Topo';
import { Onda } from '@/componentes/ui/Onda';

export default function Inicio() {
  return (
    <>
      <Topo sobre="cartao" />
      <main id="conteudo">
        <Abertura><Calculadora /></Abertura>
        <Onda de="bg-nevoa" para="fill-white" />
        <Prateleira />
        <Onda de="bg-white" para="fill-menta" />
        <Motivos />
        <Onda de="bg-menta" para="fill-white" />
        <Brincadeira />
        <Onda de="bg-white" para="fill-menta" />
        <Caminho />
        <Onda de="bg-menta" para="fill-white" />
        <Duvidas />
      </main>
      <Rodape />
    </>
  );
}
