import { Mesh, MeshBasicMaterial, PlaneGeometry, ShadowMaterial } from 'three';
import { carregarBicho, clamp, criarPalco, damp, piscar, trecho } from './palco';

/** Medidas da página, em px dentro da tela: a cena se encaixa no HTML, não o contrário. */
export type Encaixe = { topoBalcao: number; topoLivre: number };

const BORDA = 0.42; // a frente do balcão, em z
const APOIADO = { quadril: [-1, 0, 0], ombroE: [-0.12, 0, 0.05], ombroD: [-0.12, 0, -0.05], cotoveloE: [0.2, 0, 0], cotoveloD: [0.2, 0, 0], pulsoE: [1.7, 0, 0], pulsoD: [1.7, 0, 0] } as const;

export async function montarBalcao(tela: HTMLCanvasElement, encaixe: () => Encaixe, { parado = false } = {}) {
  const [cao, gato, ave] = await Promise.all([carregarBicho('caramelo', 14), carregarBicho('gato', 12), carregarBicho('calopsita', 7)]);
  const lugar = { gato: 2, ave: -2 };
  const mira = { x: 0, y: 0.5 };
  let ultimoGesto = -9, relogio = 0;
  // quanto cada um já apareceu: 0 escondido atrás do balcão, 1 no lugar
  const alvo = { cao: 0, gato: 0, ave: 0 }, em = { cao: 0, gato: 0, ave: 0 }, veloc = { cao: 0, gato: 0 };
  let carinho = 0, escala = 200;

  const palco = criarPalco(tela, {
    sombra: 3.2, parado,
    aoAliviar(nivel) { [cao, gato, ave].forEach((b) => b.camadas(nivel === 1 ? 7 : 4)); if (nivel === 2) palco.sol.castShadow = false; },
    aoMedir(l) {
      const { topoBalcao, topoLivre } = encaixe();
      const estreita = l < 901;
      escala = Math.min((topoBalcao - topoLivre) / 1.2, l * (estreita ? 0.62 : 0.26));
      palco.enquadrar({ escala, cx: l / 2, cy: topoBalcao, z: BORDA, altura: 0.42 });
      const meia = l / 2 / escala;
      lugar.gato = estreita ? Math.min(meia - 0.24, 2.7) : Math.min(meia * 0.68, 2.7);
      lugar.ave = estreita ? Math.max(-meia + 0.2, -2.6) : -Math.min(meia * 0.66, 2.6);
    },
    aoQuadro: quadro,
  });

  cao.posar(APOIADO);
  cao.grupo.scale.setScalar(1);
  gato.grupo.scale.setScalar(1.02);
  ave.grupo.scale.setScalar(0.92);
  palco.sol.position.set(1.8, 3.4, 4.6);

  // A frente do balcão é HTML: aqui ela só esconde quem está atrás e recebe a sombra das patas. O tampo é daqui.
  const esconde = new MeshBasicMaterial({ colorWrite: false }), madeira = new MeshBasicMaterial({ color: '#2f9d69' }), sombra = new ShadowMaterial({ color: '#04170f', opacity: 0.42 });
  for (const [mat, ordem, folga] of [[esconde, -2, 0], [sombra, 50, 0.002]] as const) {
    const frente = new Mesh(new PlaneGeometry(40, 6), mat), tampo = new Mesh(new PlaneGeometry(40, 0.34), mat === esconde ? madeira : mat);
    frente.position.set(0, -3, BORDA + folga);
    tampo.position.set(0, folga, BORDA - 0.17);
    tampo.rotation.x = -Math.PI / 2;
    frente.renderOrder = tampo.renderOrder = ordem;
    frente.receiveShadow = tampo.receiveShadow = mat === sombra;
    palco.cena.add(frente, tampo);
  }
  palco.cena.add(cao.grupo, gato.grupo, ave.grupo);

  const pisca = { cao: piscar(cao), gato: piscar(gato) };
  const giro = { cao: [0, 0], gato: [0, 0], ave: [0, 0] };
  const osso = { pescoco: cao.osso('pescoco'), cabeca: cao.osso('cabeca'), orelhaE: cao.osso('orelhaE'), orelhaD: cao.osso('orelhaD'), tronco: cao.osso('tronco') };
  const doGato = { cabeca: gato.osso('cabeca'), tronco: gato.osso('tronco'), orelhaE: gato.osso('orelhaE'), rabo: [gato.osso('rabo1'), gato.osso('rabo2'), gato.osso('rabo3')] };
  const daAve = { corpo: ave.osso('corpo'), cabeca: ave.osso('cabeca'), crista: ave.osso('crista'), asaE: ave.osso('asaE'), asaD: ave.osso('asaD') };

  /** Vira a cabeça para a mira. Sem mouse por perto, cada um olha para onde quer. */
  function olhar(quem: 'cao' | 'gato' | 'ave', x: number, y: number, lambda: number, dt: number, t: number, i: number) {
    const sozinho = relogio - ultimoGesto > 2.6;
    const dx = sozinho ? Math.sin(t * 0.43 + i * 2.1) * 1.3 * (Math.sin(t * 0.19 + i) > -0.2 ? 1 : 0) : mira.x - x, dy = sozinho ? Math.sin(t * 0.31 + i * 1.3) * 0.3 : mira.y - y;
    const g = giro[quem];
    g[0] = damp(g[0]!, clamp(Math.atan2(dx, 2.3), -0.72, 0.72), lambda, dt);
    g[1] = damp(g[1]!, clamp(-Math.atan2(dy, 2.8), -0.34, 0.3), lambda, dt);
    return g as [number, number];
  }

  function quadro(dt: number, t: number) {
    relogio = t;
    for (const q of ['cao', 'gato'] as const) { // mola curta: passa um pouco do ponto e assenta
      if (parado) { em[q] = 1; continue; }
      veloc[q] += ((alvo[q] - em[q]) * 130 - veloc[q] * 17) * dt;
      em[q] += veloc[q] * dt;
    }
    em.ave = parado ? 1 : Math.min(alvo.ave, em.ave + dt / 1.15);
    carinho = damp(carinho, 0, 1.4, dt);
    const mimo = trecho(carinho, 0.1, 0.45);

    { // Caramelo
      const [y, x] = olhar('cao', 0, 0.75, 7, dt, t, 0);
      const respira = Math.sin(t * 2.1) * 0.012;
      cao.grupo.position.set(0, -0.735 - (1 - em.cao) * 1.35, -0.02);
      osso.tronco.rotation.x = respira;
      osso.pescoco.rotation.set(0.5 + x * 0.35 - respira, y * 0.35, 0);
      osso.cabeca.rotation.set(0.42 + x * 0.65 + mimo * 0.12, y * 0.6 * (1 - mimo * 0.6), Math.sin(t * 0.5) * 0.05 + y * 0.12 + mimo * 0.32 + Math.sin(t * 9) * mimo * 0.05);
      const ouve = Math.max(0, Math.sin(t * 0.9)) ** 12 * 0.22;
      osso.orelhaE.rotation.set(-mimo * 0.15, 0, -mimo * 0.4 + ouve - veloc.cao * 0.03);
      osso.orelhaD.rotation.set(-mimo * 0.15, 0, mimo * 0.4 + veloc.cao * 0.03);
      pisca.cao(dt, mimo > 0.4);
    }
    { // a gata, sempre um pouco atrasada
      const [y, x] = olhar('gato', lugar.gato, 0.6, 3.2, dt, t, 1);
      gato.grupo.position.set(lugar.gato, -(1 - em.gato) * 1.25, 0);
      doGato.tronco.rotation.x = Math.sin(t * 1.7) * 0.01;
      doGato.cabeca.rotation.set(x * 0.9, y * 0.95, -y * 0.1 + Math.sin(t * 0.37) * 0.04);
      doGato.orelhaE.rotation.z = -(Math.max(0, Math.sin(t * 1.3 + 1)) ** 18) * 0.4;
      doGato.rabo.forEach((o, i) => { o.rotation.z = Math.sin(t * 1.5 - i * 0.7) * 0.16; });
      pisca.gato(dt);
    }
    { // a calopsita chega voando, pousa e sacode a crista
      const v = em.ave, voando = 1 - trecho(v, 0.82, 1), arco = (1 - v) ** 1.6;
      ave.grupo.visible = v > 0;
      ave.grupo.position.set(lugar.ave - arco * 2.4, arco * 2.3 + Math.sin(v * 30) * 0.03 * voando, 0.2 - arco * 0.6);
      const bate = Math.sin(t * 34) * voando;
      daAve.asaE.rotation.z = voando * 1.15 + bate * 0.75; daAve.asaD.rotation.z = -daAve.asaE.rotation.z;
      const [y, x] = olhar('ave', lugar.ave, 0.5, 14, dt, Math.floor(t * 1.4) / 1.4, 2); // cabeça de passarinho anda aos trancos
      daAve.corpo.rotation.set(voando * 0.5, 0.35 - voando * 0.2, 0);
      daAve.cabeca.rotation.set(x * 0.8 - voando * 0.3, y * 1.1 - 0.2, Math.sin(Math.floor(t * 0.8) * 2.4) * 0.16);
      daAve.crista.rotation.x = damp(daAve.crista.rotation.x, voando > 0.1 || mimo > 0.3 ? 0.25 : -0.3 + Math.sin(t * 0.7) * 0.12, 8, dt);
    }
  }

  /** Olham para quem está do outro lado da tela, até o cursor se mexer. */
  const encarar = () => { mira.x = 0; mira.y = 0.8; ultimoGesto = relogio; };

  await palco.comecar();
  return {
    /** O Caramelo põe o focinho na portinha. */
    espiar() { alvo.cao = 1; encarar(); },
    /** Os outros dois chegam ao balcão. */
    reunir() { alvo.cao = alvo.gato = 1; encarar(); setTimeout(() => { alvo.ave = 1; }, 260); },
    mirar(px: number, py: number) { const { topoBalcao } = encaixe(); mira.x = (px - palco.largura / 2) / escala; mira.y = (topoBalcao - py) / escala; ultimoGesto = relogio; },
    acariciar() { carinho = 1.5; },
    destruir: palco.destruir,
  };
}
export type Balcao = Awaited<ReturnType<typeof montarBalcao>>;
