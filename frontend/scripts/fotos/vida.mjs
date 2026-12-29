/*
 * Dá vida às fotos dos três: separa a cabeça do corpo (para ela virar atrás do mouse) e faz a pálpebra da piscada.
 * Tudo sai da própria foto. Coordenadas em pixels de public/img/fotos/{cachorro,gato,passaro}.webp.
 */
import sharp from 'sharp';

/** corte: linha do pescoço, da esquerda para a direita. pele: quanto do pescoço continua no corpo, por baixo da cabeça (`entre` limita a faixa, para nada sobrar dos lados). macio: largura da mistura. */
export const VIDA = {
  cachorro: { corte: 'L0 410L166 432C190 470 250 525 330 548C390 562 450 560 500 542C545 520 556 470 562 420L736 300', pele: 60, entre: [196, 545], macio: 2, frente: true, olhos: [[244, 203, 41, 33, -62, '#2a1710'], [442, 151, 41, 32, -60, '#2a1710']] },
  gato: { corte: 'L0 560L150 590C230 650 330 690 445 692C560 690 650 660 770 610L856 560', pele: 90, macio: 26, olhos: [[350, 385, 60, 56, -98, '#4c4744'], [593, 435, 63, 56, -104, '#4c4744']] },
  passaro: { corte: 'L0 455L70 430C130 470 210 480 270 440L787 440', pele: 60, macio: 16, olhos: [[172, 286, 21, 20, 0, '#6d6656', '#d9d2bd']] },
};

export async function darVida(foto, { corte, pele, entre, macio, frente, olhos }) {
  const { width: L, height: A } = await sharp(foto).metadata(), svg = (s) => Buffer.from(`<svg width="${L}" height="${A}">${s}</svg>`);
  const inicio = corte.replace(/^L/, 'M'), borra = `<filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${macio / 2}"/></filter>`;
  const acima = `${inicio}L${L + 300} -300H-300V300Z`, abaixo = `${inicio}L${L + 300} ${A + 300}H-300V300Z`;
  const cabeca = await sharp(foto).composite([{ input: svg(`${borra}<path d="${acima}" filter="url(#b)"/>`), blend: 'dest-in' }]).png().toBuffer(), faixa = entre ?? [-300, L + 300];
  const corpo = await sharp(foto).composite([{ input: svg(`${borra}<clipPath id="c"><rect x="${faixa[0]}" y="-300" width="${faixa[1] - faixa[0]}" height="${A + 600}"/></clipPath><g filter="url(#b)"><path d="${abaixo}"/><g clip-path="url(#c)"><path transform="translate(0 ${-pele})" d="${abaixo}"/></g></g>`), blend: 'dest-in' }]).png().toBuffer();
  // só no cachorro: a beirada do lenço passa por cima do pescoço
  const lenco = frente ? await sharp(foto).composite([{ input: svg(`${borra}<path d="${abaixo}" filter="url(#b)"/>`), blend: 'dest-in' }, { input: svg(`<path d="M150 400H590V2000H150Z"/>`), blend: 'dest-in' }]).png().toBuffer() : null;
  // pálpebra: o pelo de cima do olho desce sobre ele, com a linha dos cílios
  const partes = await Promise.all(olhos.map(async ([x, y, rx, ry, dy, linha, cor]) => {
    const left = Math.round(x - rx * 1.4), top = Math.round(y - ry * 1.4), width = Math.round(rx * 2.8), height = Math.round(ry * 2.8), c = [width / 2, height / 2];
    const base = cor ? sharp({ create: { width, height, channels: 4, background: cor } }) : sharp(await sharp(foto).extract({ left, top: top + dy, width, height }).modulate({ brightness: 0.94 }).png().toBuffer());
    const traco = `<path d="M${c[0] - rx * 0.86} ${c[1] + ry * 0.08}Q${c[0]} ${c[1] + ry * 0.92} ${c[0] + rx * 0.86} ${c[1] + ry * 0.02}" fill="none" stroke="${linha}" stroke-width="${ry * 0.17}" stroke-linecap="round"/>`;
    const mascara = `<svg width="${width}" height="${height}"><radialGradient id="g"><stop offset=".74"/><stop offset="1" stop-opacity="0"/></radialGradient><ellipse cx="${c[0]}" cy="${c[1]}" rx="${rx * 1.18}" ry="${ry * 1.18}" fill="url(#g)"/></svg>`;
    return { input: await sharp(await base.png().toBuffer()).composite([{ input: Buffer.from(`<svg width="${width}" height="${height}">${traco}</svg>`) }, { input: Buffer.from(mascara), blend: 'dest-in' }]).png().toBuffer(), left, top };
  }));
  const pisca = await sharp({ create: { width: L, height: A, channels: 4, background: '#0000' } }).composite(partes).png().toBuffer();
  return { cabeca, corpo, lenco, pisca };
}
