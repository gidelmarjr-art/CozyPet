// A gata frajola, já na pose da entrada: em pé atrás do balcão, com as patas por cima dele. Balcão = y 0, frente dele = z 0,42.
import { achata, capsula, cor, curva, derrete, elipsoide, esfera, espelha, fio, mistura, passa, tira, uniao } from './sdf.mjs';

const { abs, hypot, max } = Math;

export const ossos = {
  raiz: [null, [0, 0, 0]],
  tronco: ['raiz', [0, -0.1, 0]],
  cabeca: ['tronco', [0, 0.42, 0.12]],
  orelhaE: ['cabeca', [0.13, 0.76, 0.12]],
  orelhaD: ['cabeca', [-0.13, 0.76, 0.12]],
  bracoE: ['tronco', [0.15, 0.1, 0.1]],
  bracoD: ['tronco', [-0.15, 0.1, 0.1]],
  rabo1: ['tronco', [0.1, -0.1, -0.22]],
  rabo2: ['rabo1', [0.3, 0.16, -0.3]],
  rabo3: ['rabo2', [0.4, 0.44, -0.3]],
};

const OLHO = [0.1, 0.6, 0.256];
const cranio = derrete(0.07,
  elipsoide([0, 0.585, 0.12], [0.235, 0.195, 0.205]),
  ...espelha((s) => elipsoide([0.1 * s, 0.515, 0.2], [0.118, 0.09, 0.115])));
const cabeca = derrete(0.03,
  tira(0.025, cranio, uniao(...espelha((s) => esfera([OLHO[0] * s, OLHO[1], OLHO[2] + 0.012], 0.057)))),
  ...espelha((s) => elipsoide([0.04 * s, 0.513, 0.318], [0.055, 0.044, 0.045])),
  elipsoide([0, 0.47, 0.295], [0.04, 0.034, 0.04]));
const orelha = (s) => tira(0.02,
  achata(capsula([0.135 * s, 0.7, 0.11], [0.19 * s, 0.925, 0.09], 0.098, 0.014), [0.15 * s, 0.8, 0.1], [-0.12 * s, 0, 1], 1.9),
  achata(capsula([0.137 * s, 0.725, 0.165], [0.183 * s, 0.875, 0.135], 0.058, 0.006), [0.15 * s, 0.8, 0.15], [-0.12 * s, 0, 1], 1.6));
const braco = (s) => derrete(0.03,
  capsula([0.15 * s, 0.1, 0.12], [0.165 * s, 0.07, 0.4], 0.082, 0.07),
  elipsoide([0.165 * s, 0.045, 0.455], [0.078, 0.066, 0.066]),
  capsula([0.165 * s, 0.03, 0.46], [0.165 * s, -0.03, 0.478], 0.064, 0.055),
  ...[-0.04, 0, 0.04].map((d) => elipsoide([(0.165 + d) * s, -0.055 + abs(d) * 0.3, 0.488], [0.026, 0.036, 0.034])));
const RABO = curva([[0.05, -0.2, -0.16], [0.26, 0.1, -0.3], [0.4, 0.42, -0.3], [0.34, 0.66, -0.28], [0.22, 0.68, -0.27]]);

const partes = [
  ['tronco', derrete(0.1, capsula([0, -0.45, -0.05], [0, 0.12, 0.02], 0.27, 0.2), capsula([0, 0.12, 0.02], [0, 0.44, 0.09], 0.185, 0.14))],
  ['cabeca', cabeca], ['orelhaE', orelha(1)], ['orelhaD', orelha(-1)], ['bracoE', braco(1)], ['bracoD', braco(-1)],
  ['rabo1', fio(RABO.slice(0, 5), [0.055])], ['rabo2', fio(RABO.slice(4, 9), [0.055])], ['rabo3', fio(RABO.slice(8), [0.054, 0.053, 0.052, 0.051, 0.05, 0.049, 0.047, 0.044, 0.04])],
];
const so = Object.fromEntries(partes);
const pelo = derrete(0.06, derrete(0.06, so.tronco, so.bracoE, so.bracoD, uniao(so.rabo1, so.rabo2, so.rabo3)), derrete(0.03, cabeca, so.orelhaE, so.orelhaD));

const PRETO = cor('#2c3138'), BRANCO = cor('#fdf8f0'), ROSA = cor('#eda598');
function corDoPelo(x, y, z) {
  let c = PRETO;
  const claro = (t) => { c = mistura(c, BRANCO, t); };
  const topo = 0.665 - abs(x) * 0.9; // a máscara desce em "V" a partir da testa
  if (y > 0.36) claro(passa(0, 0.02, z - 0.16) * max(passa(0.02, -0.02, y - topo) * passa(0.075, 0.045, abs(x)), passa(1.06, 0.92, hypot(x / 0.17, (y - 0.485) / 0.085))));
  claro(passa(0.46, 0.4, y) * passa(0.02, 0.09, z) * passa(0.15, 0.09, abs(x) + max(0, 0.1 - y) * 0.1) * passa(-0.5, -0.3, y));
  claro(passa(0.33, 0.37, z) * passa(0.2, 0.14, y));
  if (y > 0.7) c = mistura(c, ROSA, passa(0.012, 0.03, z - 0.098 + (y - 0.8) * 0.12) * passa(0.062, 0.035, abs(abs(x) - 0.155 - (y - 0.8) * 0.2) * (1 + (y - 0.72) * 4)) * passa(0.73, 0.77, y));
  return c;
}

function compridoDoPelo(x, y, z) {
  let c = y > 0.4 ? 0.6 : 0.95;
  c *= 1 - 0.78 * passa(1.2, 0.85, hypot(x / 0.12, (y - 0.505) / 0.07, (z - 0.33) / 0.1));
  c *= 1 - 0.65 * passa(0.1, 0.06, hypot(abs(x) - OLHO[0], y - OLHO[1], z - OLHO[2]));
  return c * (1 - 0.35 * passa(0.72, 0.78, y)) * (1 - 0.3 * passa(0.3, 0.4, z) * passa(0.2, 0.1, y));
}

const encosta = (f, x, y, z0) => { let z = z0; for (let i = 0; i < 40; i++) z -= f(x, y, z) * 0.7; return [x, y, z + 0.001]; };
const boca = uniao(fio([0.525, 0.505, 0.492].map((y) => encosta(cabeca, 0, y, 0.6)), [0.0055]),
  ...espelha((s) => fio([[0, 0.492], [0.018, 0.479], [0.042, 0.477], [0.066, 0.488]].map(([x, y]) => encosta(cabeca, x * s, y, 0.6)), [0.0055, 0.006, 0.0055, 0.003])));
const bigodes = uniao(...espelha((s) => uniao(...[[0.012, 0.05], [0, 0.012], [-0.012, -0.03]].map(([a, b]) => fio([[0.07 * s, 0.512 + a, 0.345], [0.2 * s, 0.518 + a + b * 0.6, 0.36], [0.33 * s, 0.508 + a + b * 1.2, 0.31]], [0.0042, 0.0036, 0.0018])))));

export default {
  nome: 'gato',
  ossos,
  malhas: [
    { nome: 'pelo', f: pelo, de: [-0.34, -0.7, -0.4], ate: [0.52, 0.98, 0.58], passo: 0.0125, cor: corDoPelo, pelo: compridoDoPelo, partes, maciez: 0.03, simplifica: 0.5 },
    { nome: 'nariz', f: derrete(0.012, elipsoide([0, 0.547, 0.352], [0.026, 0.014, 0.016]), elipsoide([0, 0.536, 0.355], [0.011, 0.012, 0.012])), de: [-0.05, 0.5, 0.31], ate: [0.05, 0.58, 0.39], passo: 0.004, cor: () => cor('#e58f86'), osso: 'cabeca', simplifica: 0.6 },
    { nome: 'boca', f: boca, de: [-0.09, 0.45, 0.27], ate: [0.09, 0.55, 0.4], passo: 0.003, cor: () => cor('#7b5a52'), osso: 'cabeca', simplifica: 0.4 },
    { nome: 'bigode', f: bigodes, de: [-0.36, 0.42, 0.28], ate: [0.36, 0.6, 0.39], passo: 0.0028, cor: () => [1, 1, 1], osso: 'cabeca', simplifica: 0.2 },
    ...espelha((s) => ({ nome: 'olho', f: esfera([OLHO[0] * s, OLHO[1], OLHO[2]], 0.057), de: [OLHO[0] * s - 0.066, 0.53, 0.19], ate: [OLHO[0] * s + 0.066, 0.67, 0.325], passo: 0.008, cor: (x, y) => mistura(cor('#c9cf6a'), cor('#6d9440'), passa(0.012, 0.05, hypot(x - OLHO[0] * s, y - OLHO[1]))), osso: 'cabeca', simplifica: 0.8 })),
    ...espelha((s) => ({ nome: 'pupila', f: elipsoide([OLHO[0] * s * 0.985, OLHO[1], OLHO[2] + 0.03], [0.031, 0.043, 0.029]), de: [OLHO[0] * s - 0.042, 0.545, 0.25], ate: [OLHO[0] * s + 0.042, 0.655, 0.33], passo: 0.005, cor: () => cor('#0c0f0a'), osso: 'cabeca', simplifica: 0.7 })),
    ...espelha((s) => ({ nome: 'brilho', f: uniao(esfera([OLHO[0] * s + 0.016, OLHO[1] + 0.024, OLHO[2] + 0.049], 0.012), esfera([OLHO[0] * s - 0.012, OLHO[1] - 0.018, OLHO[2] + 0.0545], 0.0055)), de: [OLHO[0] * s - 0.03, 0.565, 0.28], ate: [OLHO[0] * s + 0.04, 0.65, 0.33], passo: 0.003, cor: () => [1, 1, 1], osso: 'cabeca', simplifica: 0.6 })),
    // olho fechado: fica escondido e aparece no piscar e no sono
    ...espelha((s) => ({ nome: 'palpebra', f: elipsoide([OLHO[0] * s, OLHO[1], OLHO[2] + 0.004], [0.061, 0.061, 0.036]), de: OLHO.map((v, i) => (i ? v : v * s) - 0.061 - 0.01), ate: OLHO.map((v, i) => (i ? v : v * s) + 0.061 + 0.01), passo: 0.008, cor: () => PRETO, osso: 'cabeca', simplifica: 0.7 })),
    ...espelha((s) => ({ nome: 'risco', f: fio([-0.036, -0.02, 0, 0.02, 0.036].map((d) => encosta(elipsoide([OLHO[0] * s, OLHO[1], OLHO[2] + 0.004], [0.061, 0.061, 0.036]), OLHO[0] * s + d, OLHO[1] - 0.026 + (d / 0.036) ** 2 * 0.02, 1)), [0.005, 0.0065, 0.007, 0.0065, 0.005]), de: [OLHO[0] * s - 0.05, OLHO[1] - 0.05, OLHO[2]], ate: [OLHO[0] * s + 0.05, OLHO[1] + 0.02, OLHO[2] + 0.07], passo: 0.0035, cor: () => cor('#3a2010'), osso: 'cabeca', simplifica: 0.4 })),
  ],
};
