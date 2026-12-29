/*
 * Tira o fundo liso de uma foto de estúdio e devolve um PNG com transparência.
 * O fundo de cada foto é conhecido (uma cor só), então dá para calcular o quanto de cada pixel de borda é pelo e o quanto é fundo.
 * A sombra suave no chão vira preto transparente: assim o recorte assenta em qualquer cor.
 */
import sharp from 'sharp';

/**
 * @param {string|Buffer} origem
 * @param {{ area?: {left:number,top:number,width:number,height:number}, borda?: number, ruido?: number, sombra?: boolean, sombraDe?: number, vaos?: boolean, viva?: number, miolo?: number[][] }} opcoes
 *   borda: até onde o pelo se mistura com o fundo, em px. sombraDe: altura (0 a 1) a partir da qual pode haver sombra. vaos: o objeto tem buracos por onde o fundo aparece.
 *   viva: a partir de quantas vezes a saturação do fundo a cor já é objeto, e não sombra (laranja sobre pêssego, verde-escuro sobre menta).
 *   miolo: polígono que é objeto com certeza, para peças da mesma cor do fundo.
 */
export async function recortar(origem, { area, borda = 3, ruido = 15, sombra = true, sombraDe = 0.5, vaos = false, viva = Infinity, miolo = [] } = {}) {
  let img = sharp(origem).removeAlpha().toColourspace('srgb');
  if (area) img = sharp(await img.extract(area).png().toBuffer());
  const { data: I, info: { width: L, height: A } } = await img.raw().toBuffer({ resolveWithObject: true });
  const N = L * A, px = (i) => [I[i * 3], I[i * 3 + 1], I[i * 3 + 2]];

  // 1. a cor do fundo, com uma variação linear suave (luz de estúdio nunca é perfeitamente igual)
  const amostras = [];
  for (let x = 0; x < L; x += 7) for (const y of [2, 8, A - 9, A - 3]) amostras.push([x, y]);
  for (let y = 0; y < A; y += 7) for (const x of [2, 8, L - 9, L - 3]) amostras.push([x, y]);
  const mediana = (v) => v.sort((a, b) => a - b)[v.length >> 1];
  const base = [0, 1, 2].map((c) => mediana(amostras.map(([x, y]) => I[(y * L + x) * 3 + c])));
  const limpas = amostras.filter(([x, y]) => Math.hypot(...px(y * L + x).map((v, c) => v - base[c])) < 26);
  const plano = [0, 1, 2].map((c) => ajustar(limpas.map(([x, y]) => [x / L, y / A, I[(y * L + x) * 3 + c]]), base[c]));
  const fundo = (i) => { const x = (i % L) / L, y = Math.floor(i / L) / A; return plano.map((p) => p[0] + p[1] * x + p[2] * y); };

  // 2. inunda a partir das bordas: o que é fundo (ou sombra sobre ele) e está ligado ao lado de fora
  const luz = new Float32Array(N), K = new Float32Array(N).fill(1), fora = new Uint8Array(N);
  for (let i = 0; i < N; i++) luz[i] = I[i * 3] * 0.3 + I[i * 3 + 1] * 0.59 + I[i * 3 + 2] * 0.11;
  const preso = dentroDe(miolo, L, A);
  const passa = (i) => {
    if (preso[i]) return false;
    const p = px(i), b = fundo(i), d = Math.hypot(p[0] - b[0], p[1] - b[1], p[2] - b[2]);
    if (d < ruido) { K[i] = Math.min(1, (p[0] + p[1] + p[2]) / (b[0] + b[1] + b[2])); return true; }
    if (!sombra || i < N * sombraDe) return false;
    const k = sombreado(p, b, viva); if (!k) return false;
    const x = i % L, y = Math.floor(i / L); // sombra é macia; a beira de um objeto, não
    if (x < 3 || y < 3 || x > L - 4 || y > A - 4 || Math.hypot(luz[i + 3] - luz[i - 3], luz[i + 3 * L] - luz[i - 3 * L]) > 60) return false;
    K[i] = k; return true;
  };
  const fila = new Int32Array(N); let q0 = 0, q1 = 0;
  const visto = new Uint8Array(N);
  const tentar = (i) => { if (visto[i]) return; visto[i] = 1; if (passa(i)) { fora[i] = 1; fila[q1++] = i; } };
  for (let x = 0; x < L; x++) { tentar(x); tentar(N - 1 - x); }
  for (let y = 0; y < A; y++) { tentar(y * L); tentar(y * L + L - 1); }
  while (q0 < q1) { const i = fila[q0++], x = i % L; if (x) tentar(i - 1); if (x < L - 1) tentar(i + 1); if (i >= L) tentar(i - L); if (i < N - L) tentar(i + L); }
  // buracos fechados (o vão de uma argola, de uma coleira): fundo quase exato e em área grande
  for (let s = 0; vaos && s < N; s++) {
    if (visto[s] || !quase(s)) continue;
    const ilha = [s]; visto[s] = 1;
    for (let j = 0; j < ilha.length; j++) for (const v of [ilha[j] - 1, ilha[j] + 1, ilha[j] - L, ilha[j] + L]) if (v >= 0 && v < N && !visto[v] && quase(v)) { visto[v] = 1; ilha.push(v); }
    if (ilha.length > 500) for (const i of ilha) { fora[i] = 1; K[i] = Math.min(1, soma(px(i)) / soma(fundo(i))); }
  }
  function quase(i) { const p = px(i), b = fundo(i); return Math.hypot(p[0] - b[0], p[1] - b[1], p[2] - b[2]) < ruido * 0.8 || (sombra && sombreado(p, b, viva) > 0.45); }

  // 3. distância até o fundo, para dentro; e o pixel de fundo mais próximo
  const { dist: dentro, perto: pertoFundo } = distancias(fora, L, A);
  const certo = new Uint8Array(N); for (let i = 0; i < N; i++) certo[i] = dentro[i] > borda ? 1 : 0;
  const { perto: pertoCerto } = distancias(certo, L, A);

  // 4. na faixa de dúvida, procura a cor do objeto que melhor explica o pixel como mistura com o fundo
  const cores = grupos(I, certo, N);
  const S = Buffer.alloc(N * 4);
  for (let i = 0; i < N; i++) {
    const p = px(i); let a = 1, f = p, k = 1;
    if (fora[i]) { a = 0; k = K[i]; }
    else if (!certo[i]) {
      k = K[pertoFundo[i]] || 1;
      const b = fundo(i).map((v) => v * k), c0 = pertoCerto[i], x = i % L, y = Math.floor(i / L), cx = c0 % L, cy = Math.floor(c0 / L), n = Math.hypot(cx - x, cy - y) || 1;
      let melhor = Infinity;
      const testar = (F, custo) => {
        const v = F.map((z, c) => z - b[c]), m = v[0] ** 2 + v[1] ** 2 + v[2] ** 2; if (m < 500) return;
        const t = Math.min(1, Math.max(0, ((p[0] - b[0]) * v[0] + (p[1] - b[1]) * v[1] + (p[2] - b[2]) * v[2]) / m));
        const r = Math.hypot(...p.map((z, c) => z - (b[c] + t * v[c]))) + custo;
        if (r < melhor) { melhor = r; a = t; f = F; }
      };
      if (c0 >= 0) for (const d of [0, 2, 5, 9]) { const X = Math.round(cx + ((cx - x) / n) * d), Y = Math.round(cy + ((cy - y) / n) * d); if (X >= 0 && Y >= 0 && X < L && Y < A && certo[Y * L + X]) testar(px(Y * L + X), 0); }
      for (const c of cores) testar(c, 7);
      const q = sombra && i > N * sombraDe && !preso[i] ? sombreado(p, fundo(i), viva) : 0; // contato com o chão: não é objeto, é sombra mais forte
      if (q) { melhor = 0; a = 0; k = q; }
      if (melhor === Infinity) a = 1;
      if (a > 0.03) { const w = Math.min(1, a * 1.15); f = f.map((z, c) => { const s = Math.min(255, Math.max(0, (p[c] - (1 - a) * b[c]) / a)); return s * w + z * (1 - w); }); }
      a = a < 0.05 ? 0 : a > 0.96 ? 1 : a;
    }
    const s = sombra ? Math.max(0, 1 - k - 0.025) : 0, T = a + (1 - a) * s;
    if (T > 0) for (let c = 0; c < 3; c++) S[i * 4 + c] = Math.round((a * f[c]) / T);
    S[i * 4 + 3] = Math.round(T * 255);
  }
  return sharp(S, { raw: { width: L, height: A, channels: 4 } }).png().toBuffer();
}

/** Plano z = a + bx + cy por mínimos quadrados. */
function ajustar(v, reserva) {
  const n = v.length; if (n < 30) return [reserva, 0, 0];
  let sx = 0, sy = 0, sz = 0, xx = 0, yy = 0, xy = 0, xz = 0, yz = 0;
  for (const [x, y, z] of v) { sx += x; sy += y; sz += z; } const mx = sx / n, my = sy / n, mz = sz / n;
  for (const [x, y, z] of v) { xx += (x - mx) ** 2; yy += (y - my) ** 2; xy += (x - mx) * (y - my); xz += (x - mx) * (z - mz); yz += (y - my) * (z - mz); }
  const D = xx * yy - xy * xy || 1, b = (xz * yy - yz * xy) / D, c = (yz * xx - xz * xy) / D;
  return [mz - b * mx - c * my, b, c];
}

/** Distância de cada pixel até o conjunto marcado, e qual pixel dele é o mais próximo. */
function distancias(marca, L, A) {
  const N = L * A, dist = new Float32Array(N).fill(1e9), perto = new Int32Array(N).fill(-1);
  for (let i = 0; i < N; i++) if (marca[i]) { dist[i] = 0; perto[i] = i; }
  const ver = (i, j) => { const p = perto[j]; if (p < 0) return; const d = Math.hypot((i % L) - (p % L), Math.floor(i / L) - Math.floor(p / L)); if (d < dist[i]) { dist[i] = d; perto[i] = p; } };
  for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) { const i = y * L + x; if (x) ver(i, i - 1); if (y) { ver(i, i - L); if (x) ver(i, i - L - 1); if (x < L - 1) ver(i, i - L + 1); } }
  for (let y = A - 1; y >= 0; y--) for (let x = L - 1; x >= 0; x--) { const i = y * L + x; if (x < L - 1) ver(i, i + 1); if (y < A - 1) { ver(i, i + L); if (x) ver(i, i + L - 1); if (x < L - 1) ver(i, i + L + 1); } }
  return { dist, perto };
}

/** As cores mais comuns do objeto: servem para bigodes e fios soltos, que não têm miolo por perto. */
function grupos(I, certo, N, k = 7) {
  const v = []; for (let i = 0; i < N; i += 97) if (certo[i]) v.push([I[i * 3], I[i * 3 + 1], I[i * 3 + 2]]);
  if (!v.length) return [];
  let c = Array.from({ length: k }, (_, j) => v[Math.floor(((j + 0.5) / k) * v.length)]);
  for (let t = 0; t < 8; t++) {
    const s = c.map(() => [0, 0, 0, 0]);
    for (const p of v) { let m = 0, d = 1e9; c.forEach((q, j) => { const e = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (e < d) { d = e; m = j; } }); s[m][0] += p[0]; s[m][1] += p[1]; s[m][2] += p[2]; s[m][3]++; }
    c = s.map((x, j) => (x[3] ? [x[0] / x[3], x[1] / x[3], x[2] / x[3]] : c[j]));
  }
  const claro = v.reduce((a, b) => (b[0] + b[1] + b[2] > a[0] + a[1] + a[2] ? b : a));
  return [...c, claro];
}

const soma = (v) => v[0] + v[1] + v[2];
/** Quanto de luz sobrou (0 a 1) se o pixel for o próprio fundo escurecido; 0 se for outra coisa. Sombra guarda o matiz e nunca perde saturação. */
function sombreado(p, b, viva) {
  const [hp, sp, vp] = hsv(p), [hb, sb, vb] = hsv(b), k = soma(p) / soma(b);
  if (vp > vb * 1.01 || k < 0.2 || sp < sb * 0.86 || sp > sb * viva) return 0;
  return Math.abs(((hp - hb + 540) % 360) - 180) < 15 ? k : 0;
}
function hsv([r, g, b]) {
  const v = Math.max(r, g, b), d = v - Math.min(r, g, b); if (!d) return [0, 0, v];
  const h = v === r ? ((g - b) / d) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, d / v, v];
}
function dentroDe(poli, L, A) {
  const m = new Uint8Array(L * A); if (poli.length < 3) return m;
  for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) { let d = false; for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) { const [a, b] = poli[i], [c, e] = poli[j]; if (b > y !== e > y && x < ((c - a) * (y - b)) / (e - b) + a) d = !d; } if (d) m[y * L + x] = 1; }
  return m;
}
