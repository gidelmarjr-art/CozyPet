// A calopsita da loja. Poleiro (balcão) = y 0, frente = +z.
import { achata, capsula, cor, derrete, elipsoide, esfera, espelha, fio, mistura, passa, uniao } from './sdf.mjs';

const { abs, hypot } = Math;

export const ossos = {
  raiz: [null, [0, 0, 0]],
  corpo: ['raiz', [0, 0.1, 0]],
  cabeca: ['corpo', [0, 0.45, 0.03]],
  crista: ['cabeca', [0, 0.63, 0.02]],
  asaE: ['corpo', [0.12, 0.4, 0]],
  asaD: ['corpo', [-0.12, 0.4, 0]],
  cauda: ['corpo', [0, 0.14, -0.12]],
};

const asa = (s) => achata(derrete(0.03, capsula([0.112 * s, 0.38, 0.01], [0.085 * s, 0.13, -0.13], 0.085, 0.034), capsula([0.112 * s, 0.36, -0.02], [0.035 * s, 0.05, -0.2], 0.06, 0.018)), [0.13 * s, 0.3, 0], [1, 0.1 * s, 0.1], 2.4);
const cauda = achata(derrete(0.01, capsula([0, 0.15, -0.1], [0, -0.22, -0.27], 0.05, 0.022), capsula([0, 0.1, -0.12], [0, -0.33, -0.31], 0.03, 0.014)), [0, 0, -0.2], [0, -0.35, 1], 1.8);
const partes = [
  ['corpo', derrete(0.08, elipsoide([0, 0.27, 0], [0.132, 0.19, 0.13]), capsula([0, 0.34, 0.02], [0, 0.5, 0.04], 0.11, 0.09))],
  ['cabeca', elipsoide([0, 0.56, 0.045], [0.112, 0.105, 0.112])],
  ['asaE', asa(1)], ['asaD', asa(-1)], ['cauda', cauda],
];
const so = Object.fromEntries(partes);
const pena = derrete(0.012, derrete(0.05, so.corpo, so.cabeca), so.asaE, so.asaD, cauda);

const CINZA = cor('#a9b4bc'), ESCURO = cor('#66727c'), BRANCO = cor('#fffaf0'), AMARELO = cor('#ffd84d'), LARANJA = cor('#ef6a24');
function corDaPena(x, y, z) {
  let c = mistura(CINZA, BRANCO, passa(0.2, 0.45, y) * passa(0, 0.1, z) * 0.35);
  const a = Math.min(so.asaE(x, y, z), so.asaD(x, y, z));
  c = mistura(c, ESCURO, passa(0.012, 0, a) * passa(0.36, 0.2, y));
  c = mistura(c, BRANCO, passa(0.012, 0, a) * passa(0.05, 0.035, abs(y - 0.36 + z * 0.4)));
  c = mistura(c, ESCURO, passa(0.03, 0, cauda(x, y, z)) * passa(0.1, 0, y));
  c = mistura(c, AMARELO, passa(0.47, 0.53, y + z * 0.25) * passa(-0.09, 0.02, z + 0.02));
  return mistura(c, LARANJA, passa(0.045, 0.034, hypot(z - 0.055, y - 0.54)) * passa(0.07, 0.085, abs(x)));
}
const pluma = (x, z0, alto, recuo) => fio([[x * 0.4, 0.63, z0], [x, 0.63 + alto * 0.6, z0 - recuo * 0.35], [x * 1.3, 0.63 + alto, z0 - recuo]], [0.021, 0.016, 0.006]);
const olho = (s) => [0.082 * s, 0.578, 0.1];

export default {
  nome: 'calopsita',
  ossos,
  malhas: [
    { nome: 'pelo', f: pena, de: [-0.22, -0.4, -0.38], ate: [0.22, 0.7, 0.2], passo: 0.009, cor: corDaPena, pelo: (x, y, z) => 0.42 - 0.27 * passa(0.05, 0.02, Math.min(hypot(abs(x) - 0.082, y - 0.578, z - 0.1), hypot(x, y - 0.54, z - 0.16) - 0.02)), partes, maciez: 0.014, simplifica: 0.5 },
    { nome: 'crista', f: derrete(0.012, pluma(0, 0.06, 0.15, 0.03), pluma(0.012, 0.035, 0.2, 0.07), pluma(-0.012, 0.01, 0.2, 0.12), pluma(0, -0.015, 0.15, 0.15)), de: [-0.05, 0.58, -0.2], ate: [0.05, 0.86, 0.1], passo: 0.006, cor: (x, y) => mistura(AMARELO, cor('#fff0a8'), passa(0.7, 0.83, y)), osso: 'crista', simplifica: 0.5 },
    { nome: 'nariz', f: derrete(0.02, elipsoide([0, 0.548, 0.155], [0.032, 0.03, 0.034]), elipsoide([0, 0.518, 0.17], [0.018, 0.028, 0.018])), de: [-0.05, 0.47, 0.1], ate: [0.05, 0.6, 0.21], passo: 0.006, cor: () => cor('#8b8f94'), osso: 'cabeca', simplifica: 0.6 },
    { nome: 'pe', f: uniao(...espelha((s) => uniao(capsula([0.05 * s, 0.1, 0.02], [0.055 * s, 0.018, 0.04], 0.017), ...[-0.025, 0, 0.025].map((d) => capsula([0.055 * s, 0.014, 0.04], [0.055 * s + d, 0.012, 0.1 - abs(d) * 0.4], 0.013, 0.01))))), de: [-0.12, -0.02, -0.02], ate: [0.12, 0.13, 0.13], passo: 0.007, cor: () => cor('#d9938a'), osso: 'corpo', simplifica: 0.5 },
    ...espelha((s) => ({ nome: 'olho', f: esfera(olho(s), 0.019), de: olho(s).map((v) => v - 0.025), ate: olho(s).map((v) => v + 0.025), passo: 0.005, cor: () => cor('#15100c'), osso: 'cabeca', simplifica: 0.8 })),
    ...espelha((s) => ({ nome: 'brilho', f: esfera([0.0955 * s, 0.587, 0.109], 0.0055), de: [0.0955 * s - 0.01, 0.577, 0.099], ate: [0.0955 * s + 0.01, 0.597, 0.119], passo: 0.0028, cor: () => [1, 1, 1], osso: 'cabeca', simplifica: 0.8 })),
  ],
};
