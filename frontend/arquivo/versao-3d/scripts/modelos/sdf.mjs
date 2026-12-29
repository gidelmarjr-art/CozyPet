// Formas por campo de distância (SDF): cada função recebe um ponto e devolve a distância até a superfície.
// Unir formas com "derrete" dá a emenda macia de um boneco de vinil, coisa que primitivas soltas não dão.

const { sqrt, min, max, abs, exp } = Math;

export const esfera = ([cx, cy, cz], r) => (x, y, z) => sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) - r;

export const elipsoide = ([cx, cy, cz], [rx, ry, rz]) => (x, y, z) => {
  const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz;
  const k0 = sqrt(a * a + b * b + c * c);
  const k1 = sqrt((a / rx) ** 2 + (b / ry) ** 2 + (c / rz) ** 2);
  return k1 < 1e-9 ? -min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
};

/** Cápsula de `a` até `b`, com raio que muda de `ra` para `rb`. */
export const capsula = (a, b, ra, rb = ra) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], q = dx * dx + dy * dy + dz * dz;
  return (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    const h = min(1, max(0, (px * dx + py * dy + pz * dz) / q));
    return sqrt((px - dx * h) ** 2 + (py - dy * h) ** 2 + (pz - dz * h) ** 2) - (ra + (rb - ra) * h);
  };
};

/** Fio por vários pontos: bom para rabo, boca e bigode. */
export const fio = (pontos, raios) => uniao(...pontos.slice(1).map((p, i) => capsula(pontos[i], p, raios[i] ?? raios[0], raios[i + 1] ?? raios[0])));

/** Pontos intermediários de uma curva suave que passa por todos os `pontos`. */
export const curva = (pontos, n = 4) => pontos.slice(0, -1).flatMap((b, i) => {
  const a = pontos[i - 1] ?? b, c = pontos[i + 1], d = pontos[i + 2] ?? c;
  return Array.from({ length: n }, (_, k) => { const t = k / n; return b.map((_, e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3)); });
}).concat([pontos.at(-1)]);

export const caixa = ([cx, cy, cz], [hx, hy, hz], r = 0) => (x, y, z) => {
  const a = abs(x - cx) - hx + r, b = abs(y - cy) - hy + r, c = abs(z - cz) - hz + r;
  return sqrt(max(a, 0) ** 2 + max(b, 0) ** 2 + max(c, 0) ** 2) + min(max(a, b, c), 0) - r;
};

export const uniao = (...fs) => (x, y, z) => { let d = 1e9; for (const f of fs) d = min(d, f(x, y, z)); return d; };

export const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - (h * h * k) / 4; };
export const smax = (a, b, k) => -smin(-a, -b, k);

/** União macia: quanto maior o k, mais as formas derretem uma na outra. */
export const derrete = (k, ...fs) => (x, y, z) => { let d = fs[0](x, y, z); for (let i = 1; i < fs.length; i++) d = smin(d, fs[i](x, y, z), k); return d; };
export const tira = (k, f, g) => (x, y, z) => smax(f(x, y, z), -g(x, y, z), k);
export const corta = (k, f, g) => (x, y, z) => smax(f(x, y, z), g(x, y, z), k);

/** Achata a forma na direção `n`, a partir de `c`: orelha, asa, pena. */
export const achata = (f, c, n, fator) => {
  const m = sqrt(n[0] ** 2 + n[1] ** 2 + n[2] ** 2), nx = n[0] / m, ny = n[1] / m, nz = n[2] / m;
  return (x, y, z) => {
    const t = ((x - c[0]) * nx + (y - c[1]) * ny + (z - c[2]) * nz) * (fator - 1);
    return f(x + nx * t, y + ny * t, z + nz * t) / (1 + (fator - 1) * 0.6);
  };
};

/** Casca de `espessura` por fora de `f`: pano e cinta que acompanham o corpo. */
export const casca = (f, folga, espessura) => (x, y, z) => abs(f(x, y, z) - folga - espessura / 2) - espessura / 2;

export const espelha = (cria) => [cria(1), cria(-1)];

export const gradiente = (f, x, y, z, e = 0.0015) => {
  const gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e);
  const m = sqrt(gx * gx + gy * gy + gz * gz) || 1;
  return [gx / m, gy / m, gz / m];
};

/** Superfície do campo por "surface nets". Só avalia de perto os blocos que encostam na superfície. */
export function malha(f, [x0, y0, z0], [x1, y1, z1], passo) {
  const B = 4;
  const n = [x1 - x0, y1 - y0, z1 - z0].map((v) => Math.ceil(v / passo / B) * B + 1);
  const [nx, ny, nz] = n, id = (i, j, k) => i + nx * (j + ny * k);
  const v = new Float32Array(nx * ny * nz).fill(1);
  const meio = (B * passo) / 2, raio = meio * sqrt(3) * 1.9;
  for (let k = 0; k < nz - 1; k += B) for (let j = 0; j < ny - 1; j += B) for (let i = 0; i < nx - 1; i += B) {
    const d = f(x0 + i * passo + meio, y0 + j * passo + meio, z0 + k * passo + meio);
    const perto = abs(d) < raio;
    for (let c = 0; c <= B; c++) for (let b = 0; b <= B; b++) for (let a = 0; a <= B; a++) {
      const q = id(i + a, j + b, k + c);
      if (perto) v[q] = f(x0 + (i + a) * passo, y0 + (j + b) * passo, z0 + (k + c) * passo);
      else if (v[q] === 1) v[q] = d < 0 ? -0.999 : 0.999;
    }
  }
  const celula = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  const quinas = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1];
  const arestas = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = id(i, j, k);
    let m = 0;
    for (let c = 0; c < 8; c++) if (v[q + quinas[c]] < 0) m |= 1 << c;
    if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, t = 0;
    for (const [a, b] of arestas) {
      if (((m >> a) & 1) === ((m >> b) & 1)) continue;
      const va = v[q + quinas[a]], vb = v[q + quinas[b]], h = va / (va - vb);
      sx += (a & 1) + ((b & 1) - (a & 1)) * h;
      sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * h;
      sz += (a >> 2) + ((b >> 2) - (a >> 2)) * h;
      t++;
    }
    let x = x0 + (i + sx / t) * passo, y = y0 + (j + sy / t) * passo, z = z0 + (k + sz / t) * passo;
    for (let r = 0; r < 2; r++) { // encosta o vértice na superfície de verdade
      const d = max(-passo * 0.5, min(passo * 0.5, f(x, y, z))), g = gradiente(f, x, y, z);
      x -= g[0] * d; y -= g[1] * d; z -= g[2] * d;
    }
    celula[q] = pos.length / 3;
    pos.push(x, y, z);
  }
  const quad = (a, b, c, d, vira) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (vira) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const q = id(i, j, k), s = v[q] < 0;
    if (s !== v[q + 1] < 0) quad(celula[q - nx - nx * ny], celula[q - nx * ny], celula[q], celula[q - nx], !s);
    if (s !== v[q + nx] < 0) quad(celula[q - 1 - nx * ny], celula[q - 1], celula[q], celula[q - nx * ny], !s);
    if (s !== v[q + nx * ny] < 0) quad(celula[q - 1 - nx], celula[q - nx], celula[q], celula[q - 1], !s);
  }
  const nor = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) nor.set(gradiente(f, pos[i], pos[i + 1], pos[i + 2], passo * 0.35), i);
  return { pos: new Float32Array(pos), nor, idx: new Uint32Array(idx) };
}

/** Quanto cada osso manda em um vértice: pela distância até a parte do corpo que é dele. */
export function pesos(partes, x, y, z, maciez) {
  const w = partes.map(([osso, f]) => [osso, exp(-max(0, f(x, y, z)) / maciez)]).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const s = w.reduce((t, [, p]) => t + p, 0);
  return w.map(([osso, p]) => [osso, p / s]);
}

/* ---------- Cor ---------- */
export const cor = (hex) => [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
export const mistura = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const passa = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
