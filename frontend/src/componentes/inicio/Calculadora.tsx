'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Foto } from '@/componentes/ui/Foto';
import { Risco, Titulo } from '@/componentes/ui/Movimento';
import { Pilula, PilulaBotao, Setas } from '@/componentes/ui/Pilula';
import { useBicho } from '@/lib/bichos';
import { plural, reais } from '@/lib/formato';
import { useProdutos } from '@/lib/ganchos';
import { LIMITE, gramasPorDia, racaoPara, type Dados } from '@/lib/racao';
import { useSacola } from '@/lib/sacola';

type Campos = Omit<Dados, 'pet' | 'peso'> & { peso: string };
const SAIDA = [0.23, 1, 0.32, 1] as const;

/** Quanto ele come por dia, e quanto dura o saco da casa. */
export function Calculadora() {
  const { pet: escolhido, escolher } = useBicho(), pet = escolhido === 'gato' ? 'gato' : 'cachorro';
  const [c, setC] = useState<Campos>({ idade: 'adulto', peso: '', rotina: 'normal', castrado: true });
  const [feito, setFeito] = useState<Dados | null>(null), [erro, setErro] = useState<string | null>(null);
  const { produtos } = useProdutos(), por = useSacola((s) => s.por), abrir = useSacola((s) => s.abrir);
  const mudar = (parte: Partial<Campos>) => { setC((antes) => ({ ...antes, ...parte })); setFeito(null); setErro(null); };

  const calcular = (e: React.FormEvent) => {
    e.preventDefault();
    const peso = Number(c.peso.replace(',', '.'));
    if (!(peso > 0)) return setErro('Diga o peso em quilos, por exemplo 12 ou 4,5.');
    if (peso > LIMITE[pet]) return setErro(`Confira o peso: aqui vai até ${LIMITE[pet]} kg para ${pet}.`);
    setErro(null); setFeito({ ...c, pet, peso });
  };
  const gramas = feito && gramasPorDia(feito), racao = feito && racaoPara(feito, produtos ?? []);

  return (
    <section id="calculadora" aria-labelledby="calculadora-t" className="px-margem pt-[clamp(56px,6vw,96px)] pb-[clamp(56px,7vw,110px)]">
      <div className="relative mx-auto w-fit text-center">
        <Titulo id="calculadora-t">Quanto ele come por dia?</Titulo>
        <Risco tipo="sublinha" className="absolute top-full left-[16%] mt-1 w-[clamp(140px,19vw,270px)]" />
      </div>
      <form noValidate onSubmit={calcular} className="conta mx-auto mt-[clamp(56px,5.4vw,84px)] max-w-[1300px]">
        <label className="conta-campo"><span>Quem é?</span><select value={pet} onChange={(e) => { escolher(e.target.value as 'cachorro' | 'gato'); mudar({}); }}><option value="cachorro">Cachorro</option><option value="gato">Gato</option></select></label>
        <label className="conta-campo"><span>Idade</span><select value={c.idade} onChange={(e) => mudar({ idade: e.target.value as Dados['idade'] })}><option value="filhote">Filhote</option><option value="adulto">Adulto</option><option value="idoso">Idoso</option></select></label>
        <label className="conta-campo"><span>Peso em kg</span><input inputMode="decimal" autoComplete="off" placeholder={pet === 'gato' ? '4,5' : '12'} value={c.peso} maxLength={5} aria-invalid={!!erro} aria-describedby="calculadora-r" onChange={(e) => mudar({ peso: e.target.value.replace(/[^\d.,]/g, '') })} /></label>
        <label className="conta-campo"><span>Rotina</span><select value={c.rotina} onChange={(e) => mudar({ rotina: e.target.value as Dados['rotina'] })}><option value="calma">Calma</option><option value="normal">Normal</option><option value="agitada">Agitada</option></select></label>
        <label className="conta-campo"><span>É castrado?</span><select value={c.castrado ? 'sim' : 'nao'} onChange={(e) => mudar({ castrado: e.target.value === 'sim' })}><option value="sim">Sim</option><option value="nao">Não</option></select></label>
        <button type="submit" className="conta-vai">Fazer a conta<span className="redondo" aria-hidden="true"><Setas /></span></button>
      </form>
      <div id="calculadora-r" aria-live="polite" className="mx-auto max-w-[1300px]">
        {erro && <p className="entra-linha pt-5 text-center font-semibold text-erro">{erro}</p>}
        <AnimatePresence initial={false}>
          {feito && gramas && (
            <motion.div key="r" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.55, ease: SAIDA }} className="overflow-hidden">
              <div className="mt-6 grid items-center gap-x-12 gap-y-6 rounded-peca bg-white p-[clamp(22px,3vw,44px)] md:grid-cols-[auto_1fr_auto]">
                <p><strong className="block font-titulo text-[clamp(3.5rem,7vw,6.5rem)] leading-[0.9] font-normal tracking-tight tabular-nums">{gramas} g</strong><span className="mt-3 block text-lead font-semibold">de ração seca por dia</span></p>
                {racao ? (
                  <>
                    <div className="flex items-center gap-5">
                      <span className="relative size-[clamp(96px,11vw,150px)] shrink-0"><Foto src={racao.produto.imagem} sizes="150px" /></span>
                      <p><strong className="block">{racao.produto.nome}, {reais(racao.produto.preco_centavos)}</strong>O saco dura perto de {plural(Math.max(1, Math.round((racao.quilos * 1000) / gramas)), 'dia')}. É uma estimativa: quem acerta a porção é o veterinário.</p>
                    </div>
                    <PilulaBotao tom="cheia" disabled={racao.produto.estoque < 1} onClick={() => { por(racao.produto.id); abrir(true); }}>{racao.produto.estoque < 1 ? 'Acabou' : 'Pôr na sacola'}</PilulaBotao>
                  </>
                ) : (
                  <>
                    <p className="max-w-[52ch]">{feito.idade === 'filhote' ? 'Filhote precisa de ração própria, e as da casa são para adultos.' : 'A ração de gato da casa é só para castrados.'} Use o número como estimativa e peça a marca certa ao veterinário.</p>
                    <Pilula href={`/produtos?pet=${feito.pet}`} tom="cinza">Ver o resto da loja</Pilula>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
