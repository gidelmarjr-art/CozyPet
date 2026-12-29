// Os produtos da loja, montados em three.js. Cada função devolve um grupo apoiado perto de y = 0.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { capsula, cor, derrete, elipsoide, espelha, malha, mistura, passa, tira } from '../modelos/sdf.mjs';
import { vestir } from '/src/cena/pelagem.ts';

const V = (x, y, z) => new T.Vector3(x, y, z);
const { sin, cos, abs, sign, PI, max, min } = Math;
const acaso = ((s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(7);

const COR = { mato: '#0d3b29', folha: '#17784d', menta: '#bfe9c8', laranja: '#f26a1b', creme: '#fff4dd', madeira: '#d9a86c', sisal: '#d3b083', dourado: '#e3a93c', vermelho: '#d9432f', ceu: '#8fc7e8', sol: '#ffc93f' };
const mat = (c, roughness = 0.7, extra = {}) => new T.MeshPhysicalMaterial({ color: c, roughness, ...extra });
const peca = (geo, m, pos, rot, esc) => {
  const o = new T.Mesh(geo, m);
  if (pos) o.position.set(...pos);
  if (rot) o.rotation.set(...rot);
  if (esc) o.scale.set(...[esc].flat().length === 1 ? [esc, esc, esc] : esc);
  o.castShadow = o.receiveShadow = true;
  return o;
};
const grupo = (...os) => { const g = new T.Group(); g.add(...os); return g; };
const tubo = (pontos, r, m, seg = 80) => peca(new T.TubeGeometry(new T.CatmullRomCurve3(pontos), seg, r, 12), m);

function tela(w, h, desenha) {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  desenha(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}
const patinha = (c, x, y, r, cor) => {
  c.fillStyle = cor;
  c.beginPath(); c.ellipse(x, y + r * 0.35, r * 0.52, r * 0.43, 0, 0, 7); c.fill();
  [[-0.66, -0.1, -0.35], [-0.25, -0.52, -0.1], [0.25, -0.52, 0.1], [0.66, -0.1, 0.35]].forEach(([a, b, g]) => { c.beginPath(); c.ellipse(x + a * r, y + b * r, r * 0.2, r * 0.28, g, 0, 7); c.fill(); });
};
const arco = (c, x, y, w, h) => { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, PI, 0); c.lineTo(x + w, y + h); c.closePath(); };

/** Arte da embalagem: nome da loja, a portinha com o bicho dentro, o produto e o peso. */
const rotulo = ({ fundo, porta, texto, titulo, sabor, peso, rosto, w = 1024, h = 1450, zoom = 1.18 }) => tela(w, h, (c) => {
  c.fillStyle = fundo; c.fillRect(0, 0, w, h);
  c.textAlign = 'center'; c.fillStyle = texto;
  c.font = `${w * 0.125}px Caprasimo`; c.fillText('CozyPet', w / 2, h * 0.17);
  const pw = w * 0.6, ph = h * 0.41, px = (w - pw) / 2, py = h * 0.215;
  c.save(); arco(c, px, py, pw, ph); c.fillStyle = porta; c.fill(); c.clip();
  const t = pw * zoom; c.drawImage(rosto, w / 2 - t / 2, py + ph - t * 0.93, t, t); c.restore();
  c.fillStyle = texto;
  titulo.forEach((l, i) => { c.font = `${w * 0.115}px Caprasimo`; c.font = `${w * 0.115 * min(1, (w * 0.8) / c.measureText(l).width)}px Caprasimo`; c.fillText(l, w / 2, h * 0.715 + i * w * 0.115); });
  c.font = `700 ${w * 0.05}px "Hanken Grotesk"`; c.fillText(sabor, w / 2, h * 0.715 + titulo.length * w * 0.115 - w * 0.03);
  c.font = `${w * 0.08}px Caprasimo`; c.fillText(peso, w / 2, h * 0.93);
});

/** Saco de ração: base cheia, topo selado, com amassados perto da solda. */
function saco({ larg, alt, fundo, arte, brilho = 0.42 }) {
  const NU = 160, NV = 120, pos = [], uv = [], idx = [], pot = (v, e) => sign(v) * abs(v) ** e;
  for (let j = 0; j <= NV; j++) {
    const v = j / NV, sela = passa(1, 0.72, v), pe = passa(0, 0.06, v);
    const D = fundo * (0.03 + 0.97 * sela ** 0.62) * (0.9 + 0.1 * pe) * (1 + 0.1 * sin(PI * min(1, v * 1.25)));
    const W = larg * (0.955 + 0.045 * passa(0.7, 1, v)) * (0.94 + 0.06 * pe);
    for (let i = 0; i <= NU; i++) {
      const a = (i / NU) * 2 * PI, x = (W / 2) * pot(cos(a), 0.42), z0 = (D / 2) * pot(sin(a), 0.62);
      const amassa = (1 - passa(0.55, 0.86, v)) * 0 + passa(0.5, 0.84, v) * passa(0.955, 0.9, v) * 0.02;
      const onda = sin(x * 21 + sin(v * 9) * 1.4) * amassa + sin(x * 47 + 2) * amassa * 0.35 + sin(x * 5 + v * 8) * 0.008 * sela * (abs(z0) > 0.02 ? 1 : 0);
      pos.push(x, v * alt, z0 + sign(sin(a)) * onda + (v > 0.945 ? sin(v * alt * 260) * 0.0022 * sign(sin(a)) : 0));
      uv.push(x / larg + 0.5, v);
      if (i < NU && j < NV) { const p = j * (NU + 1) + i; idx.push(p, p + NU + 1, p + 1, p + 1, p + NU + 1, p + NU + 2); }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return grupo(peca(g, new T.MeshPhysicalMaterial({ map: arte, roughness: brilho, clearcoat: 0.25, clearcoatRoughness: 0.4, side: T.DoubleSide })));
}

export const racaoCao = (rosto) => saco({ larg: 0.92, alt: 1.36, fundo: 0.42, arte: rotulo({ fundo: COR.mato, porta: COR.menta, texto: COR.creme, titulo: ['Cão adulto'], sabor: 'Frango e arroz integral', peso: '10 kg', rosto }) });
export const racaoGato = (rosto) => saco({ larg: 0.8, alt: 1.14, fundo: 0.36, arte: rotulo({ fundo: COR.laranja, porta: COR.creme, texto: '#ffffff', titulo: ['Gato castrado'], sabor: 'Salmão', peso: '3 kg', rosto, zoom: 1.12 }) });
export const sementes = (rosto) => saco({ larg: 0.74, alt: 1.06, fundo: 0.34, arte: rotulo({ fundo: COR.sol, porta: '#ffffff', texto: COR.mato, titulo: ['Mix de sementes'], sabor: 'Para calopsitas', peso: '500 g', rosto, zoom: 1.02 }).clone() });

export function bifinho() {
  const s = new T.Shape(), r = 0.105, L = 0.2;
  s.absarc(L, r * 0.78, r, -PI * 0.28, PI * 0.82); s.absarc(-L, r * 0.78, r, PI * 0.18, PI * 1.28); s.absarc(-L, -r * 0.78, r, PI * 0.72, PI * 1.82); s.absarc(L, -r * 0.78, r, PI * 1.18, PI * 2.28);
  const geo = new T.ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 8, curveSegments: 24 }).center();
  const p = geo.attributes.position; // superfície de biscoito assado
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + sin(p.getX(i) * 60) * sin(p.getY(i) * 55) * 0.0025);
  geo.computeVertexNormals();
  const furo = new T.SphereGeometry(0.014, 12, 8), escuro = mat('#6d3a16', 0.9);
  const pos = [[-0.36, 0.06, 0.12, 0.3], [0.32, 0.06, 0.2, -0.5], [-0.02, 0.06, -0.24, 1.2], [0.42, 0.06, -0.26, 0.9], [-0.44, 0.06, -0.3, -0.7], [0.02, 0.06, 0.42, -0.1], [-0.18, 0.18, -0.06, -0.55], [0.24, 0.18, 0, 0.5], [0.02, 0.3, 0.02, 0.05]];
  return grupo(...pos.map(([x, y, z, g], i) => {
    const o = grupo(peca(geo, mat(['#c88543', '#b9742f', '#d2935a'][i % 3], 0.82)), ...[-0.13, 0, 0.13].flatMap((d) => [peca(furo, escuro, [d, 0.028, 0.055]), peca(furo, escuro, [d, -0.028, 0.055])]));
    o.position.set(x, y, z); o.rotation.set(-PI / 2 + (y > 0.1 ? 0.12 * cos(i * 2) : 0), y > 0.1 ? 0.1 * sin(i * 3) : 0, g);
    return o;
  }));
}

export function corda() {
  const cores = [COR.laranja, COR.creme, COR.folha].map((c) => mat(c, 0.92, { sheen: 0.6, sheenRoughness: 0.6 }));
  const g = new T.Group(), R = 0.056;
  for (let k = 0; k < 3; k++) for (let f = 0; f < 5; f++) { // cada perna da trança é um feixe de fios
    const pts = [];
    for (let i = 0; i <= 120; i++) {
      const t = i / 120, x = -0.62 + t * 1.24, a = t * 26 + (k * 2 * PI) / 3, b = t * 80 + (f * 2 * PI) / 5;
      pts.push(V(x, cos(a) * R + cos(b) * 0.026, sin(a) * R + sin(b) * 0.026));
    }
    g.add(peca(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 420, 0.0235, 7), cores[k]));
  }
  for (const lado of [-1, 1]) {
    for (let k = 0; k < 3; k++) for (let f = 0; f < 4; f++) { // o nó
      const pts = Array.from({ length: 90 }, (_, i) => { const a = (i / 90) * 2 * PI, b = (f * PI) / 2 + a * 5; const r = 0.112 + 0.034 * cos(3 * a + k * 2.1); return V(lado * 0.6 + 0.07 * sin(3 * a + k * 2.1) + sin(b) * 0.02, cos(a) * (r + cos(b) * 0.02), sin(a) * (r + cos(b) * 0.02)); });
      g.add(peca(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 240, 0.024, 7, true), cores[k]));
    }
    for (let i = 0; i < 90; i++) { // a franja
      const a = acaso() * 2 * PI, r = Math.sqrt(acaso()) * 0.07, ab = 1.9 + acaso() * 0.9, L = 0.24 + acaso() * 0.1;
      g.add(peca(new T.TubeGeometry(new T.CatmullRomCurve3([V(lado * 0.66, cos(a) * r * 0.8, sin(a) * r * 0.8), V(lado * (0.66 + L * 0.5), cos(a) * r * 1.4, sin(a) * r * 1.4), V(lado * (0.66 + L), cos(a) * r * ab - 0.02, sin(a) * r * ab)]), 10, 0.0085, 5), cores[i % 3]));
    }
  }
  g.rotation.set(0, 0.62, 0); g.position.y = 0.15;
  return grupo(g);
}

/** Malha macia feita de SDF, com cor e pelo, para o que é de pelúcia. */
function pelucia(f, de, ate, passo, corDe, pelo, { camadas = 24, comprimento = 0.05, densidade = 60, caimento } = {}) {
  const { pos, nor, idx } = malha(f, de, ate, passo), g = new T.BufferGeometry(), c = [];
  for (let i = 0; i < pos.length; i += 3) c.push(...corDe(pos[i], pos[i + 1], pos[i + 2]), pelo(pos[i], pos[i + 1], pos[i + 2]));
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 4)); g.setIndex(new T.BufferAttribute(idx, 1));
  const m = peca(g, new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.9, sheen: 0.4, sheenRoughness: 0.5 })), casa = grupo(m);
  vestir(m, { camadas, comprimento, densidade }, caimento ?? V(0, -0.5, 0));
  return casa;
}

export function cama() {
  const f = (x, y, z) => {
    const r = Math.hypot(x, z * 1.08), frente = passa(0.25, 0.8, z) * passa(0.42, 0.1, abs(x)), alt = 0.24 - 0.09 * frente;
    const rolo = Math.hypot(r - 0.68, (y - alt) * 0.92) - (0.2 - 0.045 * frente + 0.008 * sin(Math.atan2(z, x) * 11));
    const colchao = max(r - 0.66, abs(y - 0.12) - 0.1 - 0.05 * passa(0.6, 0, r)) * 0.9;
    const h = max(0.1 - abs(rolo - colchao), 0) / 0.1;
    return min(rolo, colchao) - (h * h * 0.1) / 4;
  };
  const verde = cor('#2f8a5e'), creme = cor('#fbeed6');
  return pelucia(f, [-0.96, -0.04, -0.92], [0.96, 0.52, 0.92], 0.016, (x, y, z) => mistura(creme, verde, passa(0.62, 0.72, Math.hypot(x, z * 1.08) + (y - 0.3) * 0.3)), (x, y) => 0.55 + 0.45 * passa(0, 0.15, y), { comprimento: 0.06, densidade: 46 });
}

export function ratinho() {
  const corpo = derrete(0.05, elipsoide([0, 0.2, -0.08], [0.2, 0.19, 0.29]), capsula([0, 0.19, 0.1], [0, 0.135, 0.36], 0.13, 0.035));
  const orelha = (s) => tira(0.01, elipsoide([0.125 * s, 0.37, 0.1], [0.085, 0.09, 0.022]), elipsoide([0.125 * s, 0.37, 0.127], [0.062, 0.066, 0.016]));
  const f = derrete(0.02, corpo, ...espelha(orelha)), cinza = cor('#8b97a1'), rosa = cor('#f0a49a'), claro = cor('#e9ecee');
  const g = pelucia(f, [-0.26, -0.02, -0.42], [0.26, 0.5, 0.44], 0.0085,
    (x, y, z) => (y > 0.28 && abs(x) > 0.05 && z > 0.108 && Math.hypot(abs(x) - 0.125, y - 0.37) < 0.07 ? rosa : mistura(cinza, claro, passa(0.14, 0.05, y))),
    (x, y, z) => (Math.hypot(abs(x) - 0.125, y - 0.37) < 0.09 && z > 0.06 ? 0.12 : 0.9 * passa(0.38, 0.2, z) + 0.15), { comprimento: 0.026, densidade: 105, caimento: V(0, -0.4, -0.5) });
  const preto = mat('#17120f', 0.1);
  g.add(...espelha((s) => peca(new T.SphereGeometry(0.021, 24, 16), preto, [0.071 * s, 0.232, 0.242])), peca(new T.SphereGeometry(0.03, 24, 16), mat('#e27d74', 0.35), [0, 0.14, 0.4], null, [1.1, 0.9, 0.9]),
    tubo([V(0, 0.12, -0.34), V(0.05, 0.05, -0.5), V(0.22, 0.03, -0.62), V(0.36, 0.03, -0.5), V(0.5, 0.03, -0.56)], 0.018, mat(COR.laranja, 0.9)),
    ...espelha((s) => [0.02, 0, -0.018].map((d) => tubo([V(0.045 * s, 0.15 + d, 0.355), V(0.13 * s, 0.155 + d * 2.2, 0.385), V(0.2 * s, 0.14 + d * 3.4, 0.37)], 0.0028, mat('#ffffff', 0.6), 20))).flat());
  return grupo(g);
}

export function coleira() {
  const perfil = [], a = 0.085, b = 0.017, r = 0.014, R = 0.6;
  [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], q) => { for (let i = 0; i <= 6; i++) { const t = (q + i / 6) * (PI / 2); perfil.push(new T.Vector2(R + sx * (b - r) + cos(t) * r, sy * (a - r) + sin(t) * r)); } });
  perfil.push(perfil[0].clone());
  const metal = mat('#f3e3c2', 0.24, { metalness: 0.9, color: COR.dourado }), g = new T.Group();
  g.add(peca(new T.LatheGeometry(perfil, 160), mat(COR.laranja, 0.62, { side: T.DoubleSide, sheen: 0.4 })));
  const ponto = new T.CapsuleGeometry(0.0055, 0.03, 4, 8), linha = mat(COR.creme, 0.8);
  for (let i = 0; i < 74; i++) for (const y of [0.064, -0.064]) { const t = (i / 74) * 2 * PI; g.add(peca(ponto, linha, [cos(t) * (R + b), y, sin(t) * (R + b)], [PI / 2, 0, PI / 2 - 0, 'XYZ'].slice(0, 3)).rotateX(0)); g.children.at(-1).rotation.set(0, -t, 0); g.children.at(-1).rotateX(PI / 2); }
  const placa = new T.Group(), q = new T.Shape(), furo = new T.Path();
  q.absarc(0.1, 0.075, 0.045, 0, PI / 2); q.absarc(-0.1, 0.075, 0.045, PI / 2, PI); q.absarc(-0.1, -0.075, 0.045, PI, 1.5 * PI); q.absarc(0.1, -0.075, 0.045, 1.5 * PI, 2 * PI);
  furo.moveTo(-0.1, -0.082); furo.lineTo(0.1, -0.082); furo.lineTo(0.1, 0.082); furo.lineTo(-0.1, 0.082); q.holes.push(furo);
  placa.add(peca(new T.ExtrudeGeometry(q, { depth: 0.012, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 5 }), metal), peca(new T.CapsuleGeometry(0.011, 0.2, 6, 12), metal, [0, 0, 0.025], [0, 0, PI / 2]));
  placa.position.set(sin(-0.75) * (R + 0.02), 0, cos(-0.75) * (R + 0.02)); placa.rotation.y = -0.75;
  const arte = tela(512, 512, (c) => { c.fillStyle = COR.folha; c.fillRect(0, 0, 512, 512); patinha(c, 256, 250, 175, '#ffffff'); });
  const face = new T.MeshPhysicalMaterial({ map: arte, roughness: 0.25, clearcoat: 1 }), medalha = peca(new T.CylinderGeometry(0.155, 0.155, 0.026, 64), [metal, face, face]);
  medalha.rotation.set(PI / 2, PI / 2, 0, 'XYZ');
  const pingente = grupo(medalha, peca(new T.TorusGeometry(0.155, 0.014, 16, 64), metal), peca(new T.TorusGeometry(0.036, 0.009, 12, 32), metal, [0, 0.19, 0], [0, PI / 2, 0]));
  pingente.position.set(sin(0.12) * (R + 0.045), -0.27, cos(0.12) * (R + 0.045)); pingente.rotation.set(-0.1, 0.12, 0.04);
  g.add(placa, pingente); g.rotation.x = 0.3; g.position.y = 0.45;
  return grupo(g);
}

export function comedouro() {
  const p = [[0, 0.03], [0.5, 0.03], [0.6, 0], [0.64, 0.02], [0.62, 0.12], [0.56, 0.33], [0.545, 0.36], [0.52, 0.365], [0.5, 0.345], [0.46, 0.16], [0.4, 0.1], [0, 0.09]].map(([x, y]) => new T.Vector2(x, y));
  const liso = new T.SplineCurve(p.slice(1, -1)).getPoints(90);
  const g = grupo(peca(new T.LatheGeometry([p[0], ...liso, p.at(-1)], 128), mat(COR.folha, 0.22, { clearcoat: 1, clearcoatRoughness: 0.15, side: T.DoubleSide })));
  const arte = tela(1024, 256, (c) => { [128, 384, 640, 896].forEach((x) => patinha(c, x, 128, 78, COR.creme)); }), faixa = new T.LatheGeometry([[0.6465, 0.08], [0.5885, 0.3]].map(([x, y]) => new T.Vector2(x, y)), 128, -0.98, 1.96);
  g.add(peca(faixa, new T.MeshPhysicalMaterial({ map: arte, transparent: true, roughness: 0.25, clearcoat: 1 })));
  g.children.at(-1).castShadow = false;
  const grao = new T.SphereGeometry(0.047, 16, 12), tons = ['#9a5a2b', '#83481f', '#ad6b38'].map((c) => mat(c, 0.85));
  grao.scale(1, 0.62, 1);
  for (let i = 0; i < 330; i++) { const t = i * 2.39996, r = Math.sqrt(i / 330) * 0.445; g.add(peca(grao, tons[i % 3], [cos(t) * r, 0.3 + 0.13 * (1 - (r / 0.445) ** 2) + acaso() * 0.025, sin(t) * r], [acaso() * 1.6 - 0.8, acaso() * 6, acaso() * 1.6 - 0.8], 0.85 + acaso() * 0.3)); }
  return g;
}

export function shampoo() {
  const arte = tela(1024, 1024, (c) => {
    c.fillStyle = COR.creme; c.fillRect(0, 0, 1024, 1024); c.textAlign = 'center'; c.fillStyle = COR.mato;
    patinha(c, 512, 215, 120, COR.laranja); c.fillStyle = COR.mato;
    c.font = '150px Caprasimo'; c.fillText('Shampoo', 512, 520); c.fillText('neutro', 512, 660);
    c.font = '700 58px "Hanken Grotesk"'; c.fillText('Aveia e camomila', 512, 780); c.font = '92px Caprasimo'; c.fillText('500 ml', 512, 935);
  });
  const corpo = [[0, 0], [0.25, 0], [0.285, 0.03], [0.29, 0.1], [0.29, 0.74], [0.27, 0.84], [0.19, 0.92], [0.11, 0.955], [0.105, 1.0], [0, 1.0]].map(([x, y]) => new T.Vector2(x, y));
  const branco = mat('#ffffff', 0.35), g = grupo(
    peca(new T.LatheGeometry([corpo[0], ...new T.CatmullRomCurve3(corpo.slice(1, -1).map((v) => V(v.x, v.y, 0)), false, 'catmullrom', 0.25).getPoints(120).map((v) => new T.Vector2(v.x, v.y)), corpo.at(-1)], 96), mat('#7cc79a', 0.3, { clearcoat: 0.7, clearcoatRoughness: 0.2 })),
    peca(new T.CylinderGeometry(0.2925, 0.2925, 0.5, 96, 1, true, -1.04, 1.72), new T.MeshPhysicalMaterial({ map: arte, roughness: 0.5 }), [0, 0.42, 0]),
    peca(new T.CylinderGeometry(0.115, 0.12, 0.1, 64), branco, [0, 1.03, 0]), peca(new T.CylinderGeometry(0.034, 0.034, 0.13, 32), branco, [0, 1.12, 0]),
    peca(new T.CylinderGeometry(0.07, 0.078, 0.06, 40), branco, [0, 1.19, 0]), tubo([V(0, 1.2, 0.03), V(0, 1.2, 0.14), V(0, 1.185, 0.2), V(0, 1.15, 0.225)], 0.026, branco));
  g.rotation.y = 0.3;
  return grupo(g);
}

export function arranhador() {
  const disco = (r, h, y, c, x = 0, z = 0) => { const f = (a, b, d) => { const q = max(Math.hypot(a, d) - r + 0.05, 0), w = max(abs(b - h / 2) - h / 2 + 0.05, 0); return Math.hypot(q, w) - 0.05; }; const o = pelucia(f, [-r - 0.03, -0.03, -r - 0.03], [r + 0.03, h + 0.03, r + 0.03], 0.013, () => cor(c), () => 1, { comprimento: 0.032, densidade: 80 }); o.position.set(x, y, z); return o; };
  const sisal = mat(COR.sisal, 0.95), poste = (x, z, y0, y1, r = 0.075) => {
    const pts = []; const voltas = (y1 - y0) / 0.027;
    for (let i = 0; i <= voltas * 14; i++) { const a = (i / 14) * 2 * PI; pts.push(V(x + cos(a) * r, y0 + (i / (voltas * 14)) * (y1 - y0), z + sin(a) * r)); }
    return grupo(peca(new T.CylinderGeometry(r, r, y1 - y0, 24), sisal, [x, (y0 + y1) / 2, z]), peca(new T.TubeGeometry(new T.CatmullRomCurve3(pts), pts.length * 2, 0.0145, 7), sisal));
  };
  const f = (x, y, z) => { const r = Math.hypot(x, z), rolo = Math.hypot(r - 0.27, y - 0.13) - 0.075, base = max(r - 0.29, abs(y - 0.06) - 0.05); const h = max(0.05 - abs(rolo - base), 0) / 0.05; return min(rolo, base) - (h * h * 0.05) / 4; };
  const ninho = pelucia(f, [-0.4, -0.03, -0.4], [0.4, 0.26, 0.4], 0.013, (x, y, z) => mistura(cor(COR.creme), cor('#e9742c'), passa(0.2, 0.29, Math.hypot(x, z))), () => 1, { comprimento: 0.034, densidade: 80 });
  ninho.position.set(-0.14, 1.23, -0.1);
  const bola = pelucia((x, y, z) => Math.hypot(x, y, z) - 0.07, [-0.1, -0.1, -0.1], [0.1, 0.1, 0.1], 0.01, () => cor('#e9742c'), () => 1, { comprimento: 0.035, densidade: 85 });
  bola.position.set(0.33, 0.42, 0.16);
  return grupo(disco(0.52, 0.09, 0, '#2f8a5e'), poste(-0.14, -0.1, 0.09, 1.24), poste(0.22, 0.1, 0.09, 0.7, 0.062), disco(0.3, 0.075, 0.7, '#fbeed6', 0.24, 0.1), ninho, bola, tubo([V(0.33, 0.7, 0.16), V(0.33, 0.48, 0.16)], 0.006, mat(COR.creme), 8));
}

export function balanco() {
  const madeira = mat(COR.madeira, 0.55), ouro = mat(COR.dourado, 0.25, { metalness: 0.9 }), R = 0.52, cy = 0.82, g = new T.Group();
  g.add(peca(new T.TorusGeometry(R, 0.032, 24, 160), madeira, [0, cy, 0]), peca(new T.CapsuleGeometry(0.034, 0.84, 10, 32), madeira, [0, cy - 0.29, 0], [0, 0, PI / 2]));
  const cores = [COR.laranja, COR.creme, COR.folha, COR.sol, COR.ceu, COR.vermelho];
  for (let i = 0; i < 9; i++) { if (i === 4) continue; const a = -PI / 2 + (i - 4) * 0.155; g.add(peca(new T.SphereGeometry(0.066, 32, 24), mat(cores[i % 6], 0.4, { clearcoat: 0.5 }), [cos(a) * R, cy + sin(a) * R, 0])); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = PI / 2 + s * (0.5 + i * 0.15); g.add(peca(new T.SphereGeometry(0.056, 32, 24), mat(cores[(i * 2 + (s > 0 ? 0 : 1)) % 6], 0.4, { clearcoat: 0.5 }), [cos(a) * R, cy + sin(a) * R, 0])); }
  const sino = [[0, 0.13], [0.035, 0.125], [0.06, 0.09], [0.07, 0.03], [0.095, 0], [0.085, -0.004], [0.06, 0.02]].map(([x, y]) => new T.Vector2(x, y));
  g.add(peca(new T.LatheGeometry(new T.SplineCurve(sino).getPoints(50), 64), new T.MeshPhysicalMaterial({ color: COR.dourado, metalness: 0.9, roughness: 0.22, side: T.DoubleSide }), [0, cy - R - 0.2, 0]), peca(new T.SphereGeometry(0.026, 24, 16), ouro, [0, cy - R - 0.2, 0]), peca(new T.TorusGeometry(0.028, 0.007, 12, 32), ouro, [0, cy - R - 0.05, 0]),
    peca(new T.TorusGeometry(0.05, 0.011, 14, 40), ouro, [0, cy + R + 0.075, 0]));
  g.position.y = -0.06; g.rotation.y = 0.18;
  return grupo(g);
}

/** A caixa que o Caramelo leva. A mesma arte aparece nas cenas do site. */
export function caixaDePedido() {
  const kraft = mat('#cf9f68', 0.85), fita = mat(COR.laranja, 0.5), g = grupo(peca(new RoundedBoxGeometry(1, 0.7, 0.8, 4, 0.018), kraft, [0, 0.35, 0]), peca(new RoundedBoxGeometry(0.16, 0.705, 0.806, 2, 0.01), fita, [0, 0.351, 0]));
  const arte = tela(700, 420, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(0, 0, 700, 420, 26); c.fill(); patinha(c, 125, 200, 92, COR.laranja); c.fillStyle = COR.mato; c.font = '104px Caprasimo'; c.fillText('CozyPet', 245, 200); c.font = '700 48px "Hanken Grotesk"'; c.fillText('Siga o rastro', 248, 285); });
  g.add(peca(new T.PlaneGeometry(0.4, 0.24), new T.MeshPhysicalMaterial({ map: arte, transparent: true, roughness: 0.6 }), [0.28, 0.4, 0.4015]));
  return g;
}
