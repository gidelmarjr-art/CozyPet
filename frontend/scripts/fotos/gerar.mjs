/*
 * Das fotos de estúdio (scripts/fotos/originais) para as imagens do site (public/img).
 * Rode com `npm run fotos` depois de trocar um original. Para trocar a foto de um produto, use fundo liso e o mesmo nome de arquivo.
 */
import { mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { recortar } from './recorte.mjs';
import { VIDA, darVida } from './vida.mjs';

const AQUI = fileURLToPath(new URL('./originais/', import.meta.url)), IMG = fileURLToPath(new URL('../../public/img/', import.meta.url));
const orig = (n) => `${AQUI}${n}.jpg`;
const so = process.argv[2]?.split(',');
const quero = (n) => !so || so.includes(n);
mkdirSync(`${IMG}produtos`, { recursive: true }); mkdirSync(`${IMG}fotos`, { recursive: true }); mkdirSync(`${IMG}vivos`, { recursive: true });
const webp = (b, destino, quality = 88) => sharp(b).webp({ quality, alphaQuality: 92, effort: 6, smartSubsample: true }).toFile(IMG + destino);

/** O que cada produto tem de especial no recorte. */
const PRODUTOS = {
  'racao-cao': {}, 'racao-gato': {}, sementes: {}, comedouro: {}, bifinho: {}, shampoo: {},
  cama: { borda: 9 }, ratinho: { borda: 9 }, corda: { borda: 4, sombraDe: 0 }, coleira: { vaos: true }, balanco: { sombra: false, vaos: true },
  arranhador: { borda: 4, sombraDe: 0.8, miolo: [[437, 786], [741, 830], [741, 862], [606, 990], [272, 922], [270, 893]] },
  guia: { sombraDe: 0.2, vaos: true }, peitoral: { borda: 4, vaos: true }, mordedor: { sombraDe: 0.25 }, varinha: { borda: 12, sombraDe: 0, vaos: true }, 'caixa-areia': { sombraDe: 0.3 }, tunel: { sombraDe: 0.3, viva: 2 },
  graminha: { vaos: true, viva: 1.6 }, fonte: {}, escova: { sombraDe: 0.25, viva: 2.1 }, transporte: { vaos: true, viva: 1.7 }, espiga: { borda: 4, sombraDe: 0.1 }, poleiro: { vaos: true }, banheira: {},
};
const tarefas = [];
for (const [id, op] of Object.entries(PRODUTOS)) if (quero(id)) tarefas.push(recortar(orig(id), op).then((b) => webp(b, `produtos/${id}.webp`)));

// a bolinha: pequena e solta para a abertura; no produto, com a sombra que a foto (de fundo escuro) não tem
if (quero('bolinha')) tarefas.push(recortar(orig('bolinha'), { borda: 24, sombra: false }).then(async (b) => {
  const solta = await sharp(b).trim({ threshold: 12 }).png().toBuffer();
  await webp(await sharp(solta).resize({ width: 320 }).png().toBuffer(), 'fotos/bolinha.webp');
  const chao = Buffer.from('<svg width="1024" height="1024"><radialGradient id="g"><stop offset=".25" stop-opacity=".42"/><stop offset="1" stop-opacity="0"/></radialGradient><ellipse cx="524" cy="908" rx="300" ry="42" fill="url(#g)"/></svg>');
  await webp(await sharp({ create: { width: 1024, height: 1024, channels: 4, background: '#0000' } }).composite([{ input: chao }, { input: await sharp(solta).resize({ width: 760 }).png().toBuffer(), left: 132, top: 150 }]).png().toBuffer(), 'produtos/bolinha.webp');
}));

// os três da casa: aparados rente
for (const [n, op] of Object.entries({ cachorro: { borda: 9 }, gato: { borda: 14 }, passaro: { borda: 6 } })) {
  if (quero(n)) tarefas.push(recortar(orig(n), { ...op, sombra: false }).then(async (b) => {
    const r = await sharp(b).trim({ threshold: 12 }).png().toBuffer({ resolveWithObject: true });
    await webp(r.data, `fotos/${n}.webp`);
    // cabeça, corpo e pálpebras em separado, para eles se mexerem
    if (VIDA[n]) for (const [parte, img] of Object.entries(await darVida(r.data, VIDA[n]))) if (img) await webp(img, `vivos/${n}-${parte}.webp`);
    // o rosto pequeno dos botões
    const rosto = { cachorro: { left: 0, top: 0, width: 645, height: 600 }, gato: { left: 130, top: 0, width: 710, height: 700 }, passaro: { left: 50, top: 0, width: 290, height: 440 } }[n];
    if (rosto) await webp(await sharp(await sharp(r.data).extract(rosto).png().toBuffer()).resize(160, 160, { fit: 'contain', background: '#0000' }).png().toBuffer(), `vivos/${n}-rosto.webp`);
    console.log(n, r.info.width, r.info.height, 'beira do balcão em', n === 'cachorro' || n === 'gato' ? await beira(r.data) : '-');
  }));
}

// galope: quatro quadros lado a lado, alinhados pela caixinha nas costas
if (quero('galope')) tarefas.push((async () => {
  const L = 780, A = 420, X = 405, Y = 82, quadros = [[0, 0, 403, 122], [800, 0, 1180, 140], [0, 512, 424, 612], [800, 512, 1198, 613]];
  // retoque no segundo quadro: pelo da coxa por cima da barriga
  const pelo = await sharp(orig('galope')).extract({ left: 1040, top: 292, width: 34, height: 26 }).composite([{ input: Buffer.from('<svg width="34" height="26"><radialGradient id="g"><stop offset=".62"/><stop offset="1" stop-opacity="0"/></radialGradient><ellipse cx="17" cy="13" rx="17" ry="13" fill="url(#g)"/></svg>'), blend: 'dest-in' }]).png().toBuffer();
  const folha = await sharp(orig('galope')).composite([{ input: pelo, left: 1052, top: 254 }, { input: Buffer.from('<svg width="30" height="30"><path d="M4 30L8 12 20 5 30 6V30Z" fill="#fefefe"/></svg>'), left: 1076, top: 258 }]).png().toBuffer();
  const fatias = await Promise.all(quadros.map(async ([left, top, cx, cy], i) => {
    const b = await recortar(folha, { area: { left, top, width: i % 2 ? 736 : 800, height: 512 }, borda: 7, sombra: false, ruido: 18, vaos: true });
    return { input: await encaixar(b, L, A, X - (cx - left), Y - (cy - top)), left: i * L, top: 0 };
  }));
  await webp(await sharp({ create: { width: L * 4, height: A, channels: 4, background: '#0000' } }).composite(fatias).png().toBuffer(), 'fotos/galope.webp', 86);
})());

// a caixa: aberta, a frente dela (para os itens caírem atrás) e fechada no mesmo enquadramento
if (quero('caixas')) tarefas.push((async () => {
  const L = 860, A = 760, dx = 22, dy = -120;
  // a sombra do chão some antes da beira da foto
  const some = (e0, e1, d0, d1) => Buffer.from(`<svg width="${L}" height="${A}"><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" x2="${L}"><stop offset="${e0 / L}" stop-opacity="0"/><stop offset="${e1 / L}"/><stop offset="${d0 / L}"/><stop offset="${d1 / L}" stop-opacity="0"/></linearGradient><path d="M0 0H${L}V350H0Z"/><path fill="url(#g)" d="M0 350H${L}V${A}H0Z"/></svg>`);
  const suave = async (b, ...m) => sharp(b).composite([{ input: some(...m), blend: 'dest-in' }]).png().toBuffer();
  const aberta = await suave(await encaixar(await recortar(orig('caixas'), { area: { left: 0, top: 0, width: 815, height: 1024 }, borda: 3, sombraDe: 0.48 }), L, A, dx, dy), 24, 126, 748, 834);
  await webp(aberta, 'fotos/caixa-aberta.webp');
  const frente = Buffer.from(`<svg width="${L}" height="${A}"><path fill="#fff" d="M${108 + dx} ${413 + dy}H${722 + dx}L${717 + dx} ${807 + dy}H${114 + dx}Z"/></svg>`);
  await webp(await sharp(aberta).composite([{ input: frente, blend: 'dest-in' }]).png().toBuffer(), 'fotos/caixa-frente.webp');
  const f = await sharp(await recortar(orig('caixas'), { area: { left: 815, top: 0, width: 721, height: 1024 }, borda: 3, sombraDe: 0.48 })).resize({ width: Math.round(721 * 0.9475), height: 1024, fit: 'fill' }).png().toBuffer();
  const fechada = await suave(await encaixar(f, L, A, Math.round(108 + dx - 14 * 0.9475), dy), 117, 131, 748, 796);
  await webp(fechada, 'fotos/caixa-fechada.webp');
  await webp(await sharp(fechada).extract({ left: 86, top: 130, width: 716, height: 620 }).resize(900, 900, { fit: 'contain', background: '#0000' }).toBuffer(), 'produtos/caixa.webp');
})());

// a caixa vista de cima e o que voa em volta dela
if (quero('caixa-cima')) tarefas.push(recortar(orig('caixa-cima'), { borda: 3, sombraDe: 0.3, vaos: true }).then((b) => webp(b, 'fotos/caixa-cima.webp')));
if (quero('pecas')) ['osso', 'graos', 'pena', 'erva', 'sementes', 'peixes'].forEach((n, i) => tarefas.push(recortar(orig('pecas'), { area: { left: (i % 3) * 512, top: Math.floor(i / 3) * 512, width: 512, height: 512 }, borda: n === 'pena' ? 8 : 3, sombra: false, vaos: n === 'erva' }).then(async (b) => webp(await sharp(b).trim({ threshold: 12 }).toBuffer(), `fotos/solto-${n}.webp`))));
for (const n of ['porta', 'tapete']) if (quero(n)) tarefas.push(sharp(orig(n)).webp({ quality: 84, smartSubsample: true }).toFile(`${IMG}fotos/${n}.webp`));

await Promise.all(tarefas);
console.log(`${readdirSync(`${IMG}produtos`).length} produtos e ${readdirSync(`${IMG}fotos`).length} fotos prontos`);

async function encaixar(b, width, height, left, top) {
  const m = await sharp(b).metadata();
  const data = await sharp(b).extract({ left: Math.max(0, -left), top: Math.max(0, -top), width: Math.min(width - Math.max(0, left), m.width - Math.max(0, -left)), height: Math.min(height - Math.max(0, top), m.height - Math.max(0, -top)) }).png().toBuffer();
  return sharp({ create: { width, height, channels: 4, background: '#0000' } }).composite([{ input: data, left: Math.max(0, left), top: Math.max(0, top) }]).png().toBuffer();
}
/** Altura em que o corpo termina e só as patas continuam. */
async function beira(b) {
  const { data, info: { width: L, height: A } } = await sharp(b).raw().toBuffer({ resolveWithObject: true });
  for (let y = A - 1; y > 0; y--) if (data[(y * L + (L >> 1)) * 4 + 3] > 200) return y + 1;
}
