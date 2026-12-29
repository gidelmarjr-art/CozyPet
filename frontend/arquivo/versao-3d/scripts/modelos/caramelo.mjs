// O Caramelo: vira-lata, orelha dobrada, lenço verde. Frente = +z, chão = y 0, altura perto de 1,45.
import { achata, capsula, casca, cor, corta, curva, derrete, elipsoide, esfera, espelha, fio, mistura, passa, tira, uniao } from './sdf.mjs';

const { abs, max } = Math;

export const ossos = {
  raiz: [null, [0, 0, 0]],
  quadril: ['raiz', [0, 0.6, -0.28]],
  tronco: ['quadril', [0, 0.62, 0]],
  pescoco: ['tronco', [0, 0.76, 0.29]],
  cabeca: ['pescoco', [0, 1.03, 0.42]],
  orelhaE: ['cabeca', [0.15, 1.35, 0.43]],
  orelhaD: ['cabeca', [-0.15, 1.35, 0.43]],
  rabo1: ['quadril', [0, 0.7, -0.44]],
  rabo2: ['rabo1', [0, 0.86, -0.59]],
  rabo3: ['rabo2', [0, 1.02, -0.6]],
  ...Object.fromEntries([['E', 1], ['D', -1]].flatMap(([l, s]) => [
    [`ombro${l}`, ['tronco', [0.125 * s, 0.57, 0.26]]],
    [`cotovelo${l}`, [`ombro${l}`, [0.125 * s, 0.33, 0.24]]],
    [`pulso${l}`, [`cotovelo${l}`, [0.125 * s, 0.1, 0.265]]],
    [`coxa${l}`, ['quadril', [0.12 * s, 0.55, -0.3]]],
    [`joelho${l}`, [`coxa${l}`, [0.125 * s, 0.34, -0.25]]],
    [`tornozelo${l}`, [`joelho${l}`, [0.125 * s, 0.2, -0.4]]],
  ])),
};

const pata = (x, z) => derrete(0.025, elipsoide([x, 0.058, z], [0.07, 0.056, 0.082]), ...[-0.038, 0, 0.038].map((d) => elipsoide([x + d, 0.042, z + 0.062 - abs(d) * 0.35], [0.027, 0.04, 0.034])));

const membros = [['E', 1], ['D', -1]].flatMap(([l, s]) => {
  const x = 0.125 * s;
  return [
    [`ombro${l}`, capsula([x, 0.56, 0.26], [x, 0.33, 0.24], 0.098, 0.066)],
    [`cotovelo${l}`, capsula([x, 0.33, 0.24], [x, 0.1, 0.265], 0.064, 0.054)],
    [`pulso${l}`, pata(x, 0.3)],
    [`coxa${l}`, elipsoide([x, 0.47, -0.3], [0.098, 0.18, 0.14])],
    [`joelho${l}`, capsula([x, 0.35, -0.26], [x, 0.2, -0.4], 0.074, 0.05)],
    [`tornozelo${l}`, derrete(0.03, capsula([x, 0.2, -0.4], [x, 0.08, -0.375], 0.05, 0.047), pata(x, -0.335))],
  ];
});

const corpo = {
  quadril: elipsoide([0, 0.61, -0.29], [0.195, 0.195, 0.21]),
  tronco: derrete(0.12, capsula([0, 0.62, -0.2], [0, 0.65, 0.18], 0.195, 0.21), elipsoide([0, 0.64, 0.24], [0.2, 0.235, 0.185])),
  pescoco: capsula([0, 0.76, 0.3], [0, 1.02, 0.42], 0.155, 0.14),
};

const rabo = curva([[0, 0.68, -0.42], [0, 0.86, -0.59], [0, 1.03, -0.6], [0, 1.14, -0.5], [0, 1.12, -0.39]]);

const orelha = (s) => {
  const dobra = [0.225 * s, 1.415, 0.44], ponta = [0.315 * s, 1.235, 0.555];
  return derrete(0.05,
    achata(capsula([0.13 * s, 1.31, 0.43], dobra, 0.095, 0.07), dobra, [-0.35 * s, -0.2, 1], 2.1),
    achata(capsula(dobra, ponta, 0.082, 0.03), dobra, [0.85 * s, 0.42, 0.28], 2.3));
};

const OLHO = [0.112, 1.225, 0.632];
const cranio = derrete(0.09,
  elipsoide([0, 1.2, 0.46], [0.232, 0.205, 0.22]),
  ...espelha((s) => elipsoide([0.095 * s, 1.105, 0.58], [0.115, 0.1, 0.12])),
  achata(capsula([0, 1.115, 0.62], [0, 1.09, 0.795], 0.112, 0.09), [0, 1.1, 0.7], [0, 1, 0], 1.18));
const cabeca = derrete(0.022,
  tira(0.03, derrete(0.045, cranio, capsula([0, 1.02, 0.6], [0, 1.02, 0.755], 0.07, 0.05)), uniao(...espelha((s) => esfera([OLHO[0] * s, OLHO[1], OLHO[2] + 0.012], 0.05)))),
  ...espelha((s) => capsula([0.065 * s, 1.307, 0.628], [0.135 * s, 1.302, 0.6], 0.02, 0.013)));

/** Partes do pelo, cada uma com o osso que a move. */
const partes = [
  ...Object.entries(corpo), ...membros, ['cabeca', cabeca],
  ['orelhaE', orelha(1)], ['orelhaD', orelha(-1)],
  ['rabo1', fio(rabo.slice(0, 5), [0.064, 0.062, 0.06, 0.058, 0.056])], ['rabo2', fio(rabo.slice(4, 9), [0.056, 0.055, 0.055, 0.054, 0.053])], ['rabo3', fio(rabo.slice(8), [0.053, 0.052, 0.051, 0.05, 0.049, 0.047, 0.044, 0.04, 0.034])],
];
const so = Object.fromEntries(partes);
const semCabeca = derrete(0.075, ...partes.filter(([o]) => !/cabeca|orelha|rabo/.test(o)).map(([, f]) => f), uniao(so.rabo1, so.rabo2, so.rabo3));
const topo = derrete(0.035, cabeca, so.orelhaE, so.orelhaD);
const pelo = derrete(0.07, semCabeca, topo);

const CARAMELO = cor('#bd7d45'), CREME = cor('#f7dfbd'), ESCURO = cor('#93582a');
function corDoPelo(x, y, z) {
  let c = mistura(CARAMELO, ESCURO, 0.55 * passa(0.72, 0.9, y) * passa(0.2, -0.1, z) * passa(0.16, 0, abs(x)));
  const claro = (t) => { c = mistura(c, CREME, t); };
  claro(passa(0.05, 0.4, z) * passa(0.8, 0.6, y) * passa(0.17, 0.07, abs(x)) * passa(0.3, 0.4, z)); // peito
  claro(passa(0.5, 0.42, y) * passa(0.1, 0.03, abs(x)) * passa(0.3, 0.1, abs(z))); // barriga
  claro(passa(0.19, 0.12, y)); // meias
  claro(max(0, 1 - so.rabo3(x, y, z) / 0.02) * passa(1.06, 1.12, y) * passa(-0.7, -0.5, z)); // ponta do rabo
  const foc = Math.hypot(x / 0.135, (y - 1.075) / 0.115, (z - 0.8) / 0.2);
  claro(passa(1.12, 0.86, foc)); // focinho
  claro(0.75 * passa(0.05, 0.024, Math.hypot((abs(x) - 0.1) * 0.8, y - 1.308)) * passa(0.5, 0.56, z)); // sobrancelha
  const o = Math.min(so.orelhaE(x, y, z), so.orelhaD(x, y, z));
  c = mistura(c, ESCURO, passa(0.035, 0, o) * passa(1.33, 1.4, y + abs(x) * 0.1) * 0.35 + passa(0.03, 0, o) * passa(1.4, 1.25, y) * passa(0.235, 0.27, abs(x)) * 0.9);
  return c;
}

/** Comprimento do pelo: curto no focinho e em volta dos olhos, para a expressão aparecer. */
function compridoDoPelo(x, y, z) {
  let c = mistura([1], [0.62], passa(0.95, 1.08, y) * passa(0, 0.25, z))[0];
  c *= 1 - 0.78 * passa(1.25, 0.9, Math.hypot(x / 0.135, (y - 1.075) / 0.115, (z - 0.8) / 0.2));
  c *= 1 - 0.6 * passa(0.095, 0.055, Math.hypot(abs(x) - OLHO[0], y - OLHO[1], z - OLHO[2]));
  c *= 1 - 0.75 * passa(0.03, 0.005, lenco(x, y, z));
  return c * (1 - 0.35 * passa(0.16, 0.08, y));
}

// Lenço: uma casca sobre o pescoço, presa por uma faixa, com a ponta caindo no peito.
const pele = derrete(0.075, corpo.tronco, corpo.pescoco, so.ombroE, so.ombroD);
const eixo = [0, 0.905, 0.42];
const faixa = (x, y, z) => abs((y - 0.87) * eixo[1] + (z - 0.35) * eixo[2]) - 0.046;
const ponta = (x, y, z) => max(abs(x) - 0.175 * (y - 0.565) / 0.3, y - 0.87, 0.3 - z) * 0.85;
const lenco = corta(0.012, casca(pele, 0.006, 0.02), (x, y, z) => Math.min(faixa(x, y, z), ponta(x, y, z)));

const nariz = derrete(0.03, elipsoide([0, 1.142, 0.872], [0.056, 0.034, 0.036]), elipsoide([0, 1.118, 0.878], [0.028, 0.03, 0.028]));

// Boca: um fio encostado no focinho.
const encosta = (f, x, y, z0) => { let z = z0; for (let i = 0; i < 40; i++) z -= f(x, y, z) * 0.7; return [x, y, z + 0.001]; };
const boca = uniao(
  fio([1.1, 1.078, 1.058].map((y) => encosta(cabeca, 0, y, 1)), [0.007]),
  ...espelha((s) => fio([[0, 1.058], [0.022, 1.044], [0.05, 1.042], [0.078, 1.056], [0.098, 1.082]].map(([x, y]) => encosta(cabeca, x * s, y, 1)), [0.007, 0.0075, 0.007, 0.006, 0.004])));

export default {
  nome: 'caramelo',
  ossos,
  malhas: [
    { nome: 'pelo', f: pelo, de: [-0.42, -0.02, -0.74], ate: [0.42, 1.54, 0.96], passo: 0.0135, cor: corDoPelo, pelo: compridoDoPelo, partes, maciez: 0.022, simplifica: 0.45 },
    { nome: 'lenco', f: lenco, de: [-0.3, 0.5, 0.05], ate: [0.3, 1.1, 0.62], passo: 0.009, cor: () => cor('#0f6b43'), partes: [['pescoco', corpo.pescoco], ['tronco', corpo.tronco]], maciez: 0.05, simplifica: 0.4 },
    { nome: 'nariz', f: nariz, de: [-0.09, 1.06, 0.8], ate: [0.09, 1.2, 0.94], passo: 0.006, cor: () => cor('#21140d'), osso: 'cabeca', simplifica: 0.5 },
    { nome: 'boca', f: boca, de: [-0.13, 1.01, 0.62], ate: [0.13, 1.13, 0.94], passo: 0.0035, cor: () => cor('#5a3014'), osso: 'cabeca', simplifica: 0.35 },
    ...espelha((s) => ({ nome: 'olho', f: esfera([OLHO[0] * s, OLHO[1], OLHO[2]], 0.05), de: [OLHO[0] * s - 0.06, 1.16, 0.57], ate: [OLHO[0] * s + 0.06, 1.29, 0.7], passo: 0.008, cor: () => cor('#1c0f07'), osso: 'cabeca', simplifica: 0.8 })),
    ...espelha((s) => ({ nome: 'brilho', f: uniao(esfera([OLHO[0] * s + 0.013, OLHO[1] + 0.021, OLHO[2] + 0.04], 0.0125), esfera([OLHO[0] * s - 0.015, OLHO[1] - 0.016, OLHO[2] + 0.0435], 0.006)), de: [OLHO[0] * s - 0.03, 1.19, 0.64], ate: [OLHO[0] * s + 0.03, 1.27, 0.7], passo: 0.003, cor: () => [1, 1, 1], osso: 'cabeca', simplifica: 0.6 })),
    // olho fechado: fica escondido e aparece no piscar e no sono
    ...espelha((s) => ({ nome: 'palpebra', f: elipsoide([OLHO[0] * s, OLHO[1], OLHO[2] + 0.004], [0.054, 0.054, 0.036]), de: OLHO.map((v, i) => (i ? v : v * s) - 0.054 - 0.01), ate: OLHO.map((v, i) => (i ? v : v * s) + 0.054 + 0.01), passo: 0.008, cor: () => CARAMELO, osso: 'cabeca', simplifica: 0.7 })),
    ...espelha((s) => ({ nome: 'risco', f: fio([-0.036, -0.02, 0, 0.02, 0.036].map((d) => encosta(elipsoide([OLHO[0] * s, OLHO[1], OLHO[2] + 0.004], [0.054, 0.054, 0.036]), OLHO[0] * s + d, OLHO[1] - 0.026 + (d / 0.036) ** 2 * 0.02, 1)), [0.005, 0.0065, 0.007, 0.0065, 0.005]), de: [OLHO[0] * s - 0.05, OLHO[1] - 0.05, OLHO[2]], ate: [OLHO[0] * s + 0.05, OLHO[1] + 0.02, OLHO[2] + 0.07], passo: 0.0035, cor: () => cor('#3a2010'), osso: 'cabeca', simplifica: 0.4 })),
  ],
};
