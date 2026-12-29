import { BoxGeometry, CanvasTexture, CapsuleGeometry, CircleGeometry, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, IcosahedronGeometry, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, Path, PlaneGeometry, ShadowMaterial, Shape, SRGBColorSpace, TextureLoader, Vector3, type BufferGeometry, type Material } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { carregarBicho, clamp, criarPalco, damp, lerp, piscar, trecho } from './palco';

/*
 * A rua inteira, da loja até a casa do cliente. Quem manda é um número só, a "história":
 *   0 a 1  recebido       o Caramelo espera na porta da loja e anda até a bancada
 *   1 a 2  em preparo     os itens caem na caixa, ela fecha e pula nas costas dele
 *   2 a 3  a caminho      ele atravessa o bairro
 *   3 a 4  entregue       a caixa fica no capacho e ele senta para esperar o carinho
 * Tudo é função desse número, então dá para ir e voltar com a rolagem.
 */
export const ETAPAS = 4;
const LOJA = 0, BANCADA = 3.5, CASA = 20.5;

const onde = (h: number) => (h < 1.75 ? lerp(LOJA, BANCADA, trecho(h, 0.55, 1.02)) : lerp(BANCADA, CASA, trechoRua(clamp((h - 1.95) / 1.05, 0, 1))));
/** Sai devagar, anda parelho e chega devagar. */
const trechoRua = (x: number) => { const a = 0.12; return x < a ? (x * x) / (2 * a * (1 - a)) : x > 1 - a ? 1 - (1 - x) ** 2 / (2 * a * (1 - a)) : (x - a / 2) / (1 - a); };

const CORES = ['#a4d3e6', '#ffc845', '#fab27f', '#83cf9b'].map((c) => new Color(c));
const COR = { mato: '#0d3b29', folha: '#17784d', laranja: '#f26a1b', creme: '#fff6e6', branco: '#ffffff', kraft: '#cf9f68', madeira: '#c08a55', vidro: '#a9dbe8', tijolo: '#e07a4f', sol: '#ffd25a', ceu: '#8cc6dd', rosa: '#f3a9a0', vermelho: '#d9432f', cinza: '#7c8a90' };

const materiais = new Map<string, MeshStandardMaterial>();
const fosco = (cor: string) => { let m = materiais.get(cor); if (!m) materiais.set(cor, (m = new MeshStandardMaterial({ color: cor, roughness: 0.85 }))); return m; };
function peca(geo: BufferGeometry, mat: Material | Material[], x = 0, y = 0, z = 0) {
  const m = new Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}
const bloco = (l: number, a: number, p: number, cor: string, x = 0, y = 0, z = 0, r = 0.03) => peca(new RoundedBoxGeometry(l, a, p, 3, Math.min(r, l / 2, a / 2, p / 2)), fosco(cor), x, y + a / 2, z);
const grupo = (...os: Object3D[]) => { const g = new Group(); g.add(...os); return g; };
const forma = (l: number, a: number) => { const s = new Shape(); s.moveTo(-l / 2, 0); s.lineTo(-l / 2, a - l / 2); s.absarc(0, a - l / 2, l / 2, Math.PI, 0, true); s.lineTo(l / 2, 0); s.closePath(); return s; };

/** A portinha em arco, a mesma da entrada do site. */
function portinha(l: number, a: number, cor: string, moldura: string) {
  const fora = forma(l + 0.12, a + 0.06), furo = new Path(forma(l, a).getPoints(24));
  fora.holes.push(furo);
  return grupo(peca(new ExtrudeGeometry(fora, { depth: 0.05, bevelEnabled: false }), fosco(moldura)), peca(new ExtrudeGeometry(forma(l, a), { depth: 0.02, bevelEnabled: false }), fosco(cor)));
}

function pintura(l: number, a: number, desenha: (c: CanvasRenderingContext2D) => void) {
  const tela = Object.assign(document.createElement('canvas'), { width: l, height: a });
  desenha(tela.getContext('2d')!);
  const t = new CanvasTexture(tela);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function patinha(c: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string) {
  c.fillStyle = cor;
  c.beginPath(); c.ellipse(x, y + r * 0.35, r * 0.52, r * 0.43, 0, 0, 7); c.fill();
  for (const [a, b, g] of [[-0.66, -0.1, -0.35], [-0.25, -0.52, -0.1], [0.25, -0.52, 0.1], [0.66, -0.1, 0.35]] as const) { c.beginPath(); c.ellipse(x + a * r, y + b * r, r * 0.2, r * 0.28, g, 0, 7); c.fill(); }
}

const janela = (l: number, a: number, x: number, y: number, z: number, caixilho: string = COR.branco) => grupo(bloco(l + 0.12, a + 0.12, 0.05, caixilho, x, y - 0.06, z, 0.02), bloco(l, a, 0.06, COR.vidro, x, y, z, 0.01), bloco(0.04, a, 0.07, caixilho, x, y, z, 0.01), bloco(l + 0.2, 0.06, 0.14, caixilho, x, y - 0.1, z + 0.04, 0.02));

function telhado(l: number, a: number, p: number, cor: string, y: number) {
  const s = new Shape();
  s.moveTo(-l / 2, 0); s.lineTo(0, a); s.lineTo(l / 2, 0); s.closePath();
  const m = peca(new ExtrudeGeometry(s, { depth: p, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }), fosco(cor), 0, y, -p / 2);
  return m;
}

function casa({ l, a, cor, teto, porta, tipo }: { l: number; a: number; cor: string; teto: string; porta: string; tipo: 'duasAguas' | 'reto' }) {
  const g = grupo(bloco(l, a, 1.5, cor), bloco(0.62, 1.22, 0.08, porta, -l * 0.24, 0, 0.75), bloco(0.08, 0.08, 0.06, COR.sol, -l * 0.24 + 0.2, 0.56, 0.82, 0.03), janela(0.62, 0.6, l * 0.22, 0.72, 0.75));
  if (a > 2.1) g.add(janela(0.5, 0.52, -l * 0.24, 1.6, 0.75), janela(0.5, 0.52, l * 0.22, 1.6, 0.75));
  if (tipo === 'duasAguas') g.add(telhado(l + 0.34, 0.78, 1.7, teto, a)); else g.add(bloco(l + 0.16, 0.16, 1.64, teto, 0, a));
  return g;
}

const copa = new IcosahedronGeometry(1, 3);
function arvore(alt: number, cor: string) {
  const g = grupo(peca(new CylinderGeometry(0.06, 0.09, alt, 12), fosco(COR.madeira), 0, alt / 2, 0));
  for (const [x, y, z, r] of [[0, 0.3, 0, 0.5], [-0.3, 0.08, 0.1, 0.34], [0.32, 0.12, 0.05, 0.36], [0.05, 0.62, -0.05, 0.36]] as const) { const m = peca(copa, fosco(cor), x, alt + y, z); m.scale.setScalar(r); g.add(m); }
  return g;
}

function fachada(fonte: string) {
  const g = grupo(bloco(4.6, 2.75, 1.6, COR.creme), bloco(4.64, 0.5, 1.64, COR.folha), bloco(4.8, 0.2, 1.8, COR.mato, 0, 2.72));
  const toldo = new Group();
  for (let i = 0; i < 12; i++) { const c = i % 2 ? COR.branco : COR.laranja; toldo.add(bloco(0.37, 0.05, 0.74, c, -2.035 + i * 0.37, 0, 0.3, 0.02), peca(new CylinderGeometry(0.185, 0.185, 0.05, 20, 1, false, -Math.PI / 2, Math.PI), fosco(c), -2.035 + i * 0.37, 0.025, 0.665)); }
  toldo.position.set(0, 1.98, 0.78); toldo.rotation.x = 0.42;
  const placa = peca(new PlaneGeometry(2.5, 0.62), new MeshStandardMaterial({ roughness: 0.8, map: pintura(1250, 310, (c) => { c.fillStyle = COR.mato; c.fillRect(0, 0, 1250, 310); patinha(c, 190, 150, 92, COR.laranja); c.fillStyle = COR.creme; c.font = `210px ${fonte}`; c.fillText('CozyPet', 340, 226); }) }), 0, 2.38, 0.86);
  const porta = portinha(0.92, 1.52, COR.laranja, COR.mato); porta.position.set(-1.35, 0, 0.8);
  const pequena = portinha(0.44, 0.52, COR.mato, COR.creme); pequena.position.set(-1.35, 0.04, 0.83);
  g.add(toldo, bloco(2.62, 0.74, 0.06, COR.mato, 0, 2.01, 0.8, 0.02), placa, porta, pequena, janela(2, 1.12, 0.85, 0.72, 0.8));
  return g;
}

function lar() {
  const g = grupo(bloco(3.5, 2.05, 1.6, '#fbe3c8'), bloco(3.54, 0.3, 1.64, COR.tijolo), telhado(3.95, 1, 1.9, COR.tijolo, 2.05));
  const porta = portinha(0.86, 1.46, COR.folha, COR.branco); porta.position.set(0.1, 0, 0.8);
  const pequena = portinha(0.42, 0.5, COR.mato, COR.creme); pequena.position.set(0.1, 0.04, 0.83);
  g.add(porta, pequena, janela(0.66, 0.66, -1.1, 0.8, 0.8), janela(0.66, 0.66, 1.2, 0.8, 0.8), peca(new CircleGeometry(0.22, 32), fosco(COR.vidro), 0.05, 2.5, 0.99));
  for (const x of [-0.62, 0.84]) { const p = arvore(0.12, COR.folha); p.scale.setScalar(0.42); p.position.set(x, 0.2, 1.1); g.add(p, peca(new CylinderGeometry(0.15, 0.11, 0.26, 20), fosco(COR.tijolo), x, 0.13, 1.1)); }
  return g;
}

/** Caixa de papelão com as abas soltas para poder fechar. A etiqueta leva o código do pedido. */
function caixa(fonte: string, codigo: string) {
  const L = 0.62, A = 0.4, P = 0.46, e = 0.02, k = fosco(COR.kraft), g = new Group();
  g.add(...[[L, A, e, 0, P / 2], [L, A, e, 0, -P / 2], [e, A, P, L / 2, 0], [e, A, P, -L / 2, 0]].map(([l, a, p, x, z]) => peca(new BoxGeometry(l, a, p), k, x, A / 2, z)), peca(new BoxGeometry(L, e, P), k, 0, e / 2, 0));
  const abas = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([dx, dz]) => {
    const eixo = new Group(), aba = peca(dx ? new BoxGeometry(L * 0.36, e * 0.8, P) : new BoxGeometry(L, e * 0.8, P / 2), k, dx ? -dx * L * 0.18 : 0, 0, dz ? -dz * P * 0.25 : 0);
    eixo.position.set(dx * (L / 2), A + (dz ? 0.012 : 0), dz * (P / 2)); eixo.add(aba); g.add(eixo);
    return { eixo, dx, dz };
  });
  const fita = grupo(peca(new BoxGeometry(0.11, 0.008, P + 0.026), fosco(COR.laranja), 0, A + 0.024, 0), peca(new BoxGeometry(0.11, 0.13, 0.006), fosco(COR.laranja), 0, A - 0.04, P / 2 + 0.012));
  const papel = new MeshStandardMaterial({ roughness: 0.7 }), etiqueta = peca(new PlaneGeometry(0.4, 0.2), papel, 0, 0.16, P / 2 + 0.0165);
  etiqueta.castShadow = false;
  const escrever = (texto: string) => { papel.map?.dispose(); papel.map = pintura(560, 280, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 560, 280); patinha(c, 92, 128, 60, COR.laranja); c.fillStyle = COR.mato; c.font = `68px ${fonte}`; c.fillText('CozyPet', 178, 112); c.font = `58px ${fonte}`; c.fillText(texto, 178, 200, 360); }); papel.needsUpdate = true; };
  escrever(codigo);
  g.add(fita, etiqueta);
  return { g, escrever, fechar(t: number) { abas.forEach(({ eixo, dx, dz }) => { const a = (1 - t) * (dz ? 2.3 : 2.5); eixo.rotation.set(dz * a, 0, -dx * a); }); fita.visible = t > 0.97; } };
}

type Opcoes = { itens: string[]; codigo: string; parado?: boolean; /** Trechos por segundo. Sem isso, a cena persegue a rolagem de perto. */ ritmo?: number; /** Onde o chão cruza a tela, de 0 (alto) a 1 (baixo). */ chao?: number; tamanho?: number };

export async function montarRua(tela: HTMLCanvasElement, { itens, codigo, parado = false, ritmo, chao = 0.84, tamanho = 0.17 }: Opcoes) {
  const fonte = getComputedStyle(document.documentElement).getPropertyValue('--fonte-titulo').trim() || 'serif';
  const fotos = new TextureLoader();
  const [cao, ave, texturas] = await Promise.all([carregarBicho('caramelo', 10), carregarBicho('calopsita', 5), Promise.all(itens.slice(0, 4).map((i) => fotos.loadAsync(i).catch(() => null))).then((t) => t.filter((x) => x !== null)), document.fonts.load(`40px ${fonte}`, 'CozyPet')]);

  let alvo = 0, h = 0, xAntes = LOJA, passada = 0, andando = 0, olhar = 0, feliz = 0;
  const palco = criarPalco(tela, {
    sombra: 4.4, parado,
    aoAliviar(nivel) { cao.camadas(nivel === 1 ? 5 : 3); ave.camadas(nivel === 1 ? 2 : 0); if (nivel === 2) palco.sol.castShadow = false; },
    aoMedir(l, a) { palco.enquadrar({ escala: a * (l < 760 ? tamanho * 0.85 : tamanho), cx: l * (l < 760 ? 0.5 : 0.52), cy: a * chao, altura: 2.3 }); },
    aoQuadro: quadro,
  });
  const { cena, camera, sol } = palco;

  // Chão: cor lisa que acompanha a etapa, com a sombra por cima.
  const cor = new MeshBasicMaterial({ color: CORES[0], toneMapped: false }), piso = new Mesh(new PlaneGeometry(70, 16), cor), sombra = new Mesh(new PlaneGeometry(70, 16), new ShadowMaterial({ color: '#0a2a1d', opacity: 0.24 }));
  for (const [m, y] of [[piso, 0], [sombra, 0.002]] as const) { m.rotation.x = -Math.PI / 2; m.position.set(11, y, 4.9); cena.add(m); }
  sombra.receiveShadow = true;

  const por = (o: Object3D, x: number, z: number) => { o.position.x += x; o.position.z += z; cena.add(o); return o; };
  por(fachada(fonte), LOJA - 0.4, -2);
  por(casa({ l: 2.3, a: 1.75, cor: COR.rosa, teto: COR.mato, porta: COR.creme, tipo: 'duasAguas' }), 7.6, -2.2);
  por(casa({ l: 1.9, a: 2.5, cor: COR.ceu, teto: COR.creme, porta: COR.laranja, tipo: 'reto' }), 10, -2.3);
  por(casa({ l: 2.4, a: 1.7, cor: COR.sol, teto: COR.tijolo, porta: COR.folha, tipo: 'duasAguas' }), 13.6, -2.2);
  por(casa({ l: 2, a: 2.4, cor: '#a9d8b4', teto: COR.mato, porta: COR.vermelho, tipo: 'reto' }), 16.1, -2.4);
  por(lar(), CASA + 0.9, -2);
  for (const [x, z, a, c] of [[-3.7, -1.8, 0.9, COR.folha], [3.1, -2.4, 1.05, '#2f9561'], [5.3, -1.7, 0.85, COR.folha], [11.8, -1.9, 1, '#2f9561'], [17.9, -1.9, 0.9, COR.folha], [24.3, -1.9, 1.05, '#2f9561'], [27, -2.2, 0.9, COR.folha]] as const) por(arvore(a, c), x, z);
  const h2o = new Group(), v = fosco(COR.vermelho);
  h2o.add(peca(new CylinderGeometry(0.11, 0.12, 0.44, 20), v, 0, 0.22), peca(new CapsuleGeometry(0.1, 0.04, 8, 20), v, 0, 0.46), peca(new CylinderGeometry(0.155, 0.155, 0.05, 20), v, 0, 0.03));
  const bocas = peca(new CylinderGeometry(0.05, 0.05, 0.36, 14), v, 0, 0.3); bocas.rotation.z = Math.PI / 2; h2o.add(bocas);
  por(h2o, 15.1, -0.62);

  // Bancada de separação, com a caixa aberta esperando.
  const bancada = grupo(bloco(1.3, 0.07, 0.72, COR.madeira, 0, 0.5), ...([[-0.55, -0.26], [0.55, -0.26], [-0.55, 0.26], [0.55, 0.26]] as const).map(([x, z]) => bloco(0.08, 0.5, 0.08, COR.madeira, x, 0, z)));
  por(bancada, BANCADA + 1.35, -0.75);
  const pacote = caixa(fonte, codigo), NA_BANCADA = new Vector3(BANCADA + 1.35, 0.57, -0.75), NO_CAPACHO = new Vector3(CASA + 1.62, 0.02, -0.42);
  cena.add(pacote.g);
  por(bloco(1.15, 0.03, 0.52, COR.mato, 0, 0, 0, 0.012), CASA + 1.62, -0.42);

  const produtos = texturas.map((t, i) => {
    t.colorSpace = SRGBColorSpace;
    const m = new Mesh(new PlaneGeometry(0.62, 0.62), new MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.35, side: DoubleSide, toneMapped: false }));
    m.renderOrder = 60 + i;
    cena.add(m);
    return m;
  });

  // Rastro: uma patinha por pisada, da loja até a porta.
  const PASSO = 0.235, quantas = Math.floor((CASA - LOJA) / PASSO), marca = new Object3D();
  // compridas no sentido da câmera, como pintura de asfalto: vistas de longe, têm forma de patinha
  const rastro = new InstancedMesh(new PlaneGeometry(0.78, 0.23), new MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false, map: pintura(128, 128, (c) => patinha(c, 64, 64, 56, COR.laranja)) }), quantas);
  rastro.frustumCulled = false; rastro.renderOrder = 1;
  cena.add(rastro);

  cena.add(cao.grupo, ave.grupo);
  ave.grupo.scale.setScalar(0.72);
  const o = Object.fromEntries(['quadril', 'tronco', 'pescoco', 'cabeca', 'orelhaE', 'orelhaD', 'rabo1', 'rabo2', 'rabo3', 'ombroE', 'ombroD', 'cotoveloE', 'cotoveloD', 'pulsoE', 'pulsoD', 'coxaE', 'coxaD', 'joelhoE', 'joelhoD', 'tornozeloE', 'tornozeloD'].map((n) => [n, cao.osso(n)])) as Record<string, Object3D>;
  const asas = [ave.osso('asaE'), ave.osso('asaD')] as const, bico = ave.osso('cabeca'), corpoAve = ave.osso('corpo');
  const pisca = piscar(cao), costas = new Vector3(), pouso = new Vector3(), temp = new Color();
  const PLACA = new Vector3(LOJA + 1.55, 2.92, -1.2), PEITORIL = new Vector3(CASA + 2.55, 0.8, -1.05);

  function quadro(dt: number, t: number) {
    if (parado) h = alvo;
    else if (ritmo) h += clamp(alvo - h, -ritmo * 4 * dt, ritmo * dt);
    else h = damp(h, alvo, 9, dt);

    const x = onde(h), vel = dt ? (x - xAntes) / dt : 0;
    passada += (x - xAntes) * 6.1;
    xAntes = x;
    andando = damp(andando, clamp(Math.abs(vel) / 0.7, 0, 1), 10, dt || 0.016);
    const sentado = trecho(h, 3.3, 3.55), chegou = trecho(h, 3.02, 3.2);

    // rumo: de perfil andando, de três quartos parado
    const conversa = Math.max(1 - trecho(h, 0.42, 0.62), trecho(h, 0.98, 1.1) * (1 - trecho(h, 1.82, 1.98)) * 0.35, trecho(h, 3, 3.25));
    cao.grupo.rotation.y = lerp(Math.PI / 2, 0.42, conversa);
    cao.grupo.position.set(x, Math.abs(Math.sin(passada)) * 0.028 * andando, 0.25);

    // trote: as patas em diagonal andam juntas
    const pata = (l: 'E' | 'D', frente: boolean, fase: number) => {
      const s = Math.sin(passada + fase), c = Math.max(0, Math.cos(passada + fase));
      if (frente) {
        o[`ombro${l}`]!.rotation.x = -s * 0.5 * andando - c * 0.18 * andando + sentado * 0.36;
        o[`cotovelo${l}`]!.rotation.x = c * 0.75 * andando - sentado * 0.06;
        o[`pulso${l}`]!.rotation.x = c * 0.4 * andando + sentado * 0.28;
      } else {
        o[`coxa${l}`]!.rotation.x = -s * 0.46 * andando - sentado * 1.0;
        o[`joelho${l}`]!.rotation.x = c * 0.5 * andando + sentado * 1.35;
        o[`tornozelo${l}`]!.rotation.x = -c * 0.3 * andando - sentado * 0.92;
        o[`coxa${l}`]!.rotation.z = sentado * (l === 'E' ? 0.2 : -0.2);
      }
    };
    pata('E', true, 0); pata('D', false, 0); pata('D', true, Math.PI); pata('E', false, Math.PI);
    o.quadril!.rotation.x = -sentado * 0.58;
    o.quadril!.position.y = 0.6 - sentado * 0.3;
    o.tronco!.rotation.set(sentado * 0.12 + Math.sin(t * 2.2) * 0.01, 0, Math.sin(passada) * 0.03 * andando);

    // cabeça: acompanha a caixa caindo, espia o hidrante, agradece no fim
    const curioso = trecho(Math.abs(x - 12), 1.5, 0.4), vendo = trecho(h, 1.02, 1.12) * (1 - trecho(h, 1.72, 1.85));
    feliz = damp(feliz, Math.max(chegou, h < 0.5 ? 0.45 : 0, trecho(h, 1.72, 1.85) * (1 - trecho(h, 1.95, 2.1))), 5, dt || 1);
    olhar = damp(olhar, vendo * 0.55 + curioso * 0.75, 6, dt || 1);
    o.pescoco!.rotation.set(sentado * 0.3 + Math.sin(passada * 2) * 0.035 * andando + vendo * 0.05, olhar * 0.4, 0);
    o.cabeca!.rotation.set(sentado * 0.16 - vendo * 0.12 - Math.sin(passada * 2 + 0.6) * 0.045 * andando, olhar * 0.6 + Math.sin(t * 0.5) * 0.12 * (1 - andando) * (1 - vendo), Math.sin(t * 0.6) * 0.09 * (1 - andando) + sentado * 0.12);
    const quica = Math.sin(passada * 2) * 0.16 * andando;
    o.orelhaE!.rotation.set(quica, 0, -Math.abs(quica) * 0.6); o.orelhaD!.rotation.set(quica, 0, Math.abs(quica) * 0.6);
    const abana = Math.sin(t * (6 + feliz * 9)) * (0.12 + feliz * 0.5);
    o.rabo1!.rotation.set(0, abana * 0.5, abana * 0.55); o.rabo2!.rotation.z = abana * 0.45; o.rabo3!.rotation.z = abana * 0.4;
    pisca(dt, sentado > 0.9 && Math.sin(t * 0.7) > 0.55);
    cao.grupo.updateMatrixWorld(true);

    // itens caindo na caixa, um depois do outro
    produtos.forEach((m, i) => {
      const a = 1.05 + (i * 0.42) / produtos.length, q = clamp((h - a) / 0.2, 0, 1), lado = i % 2 ? 1 : -1;
      m.visible = q > 0 && q < 1;
      m.position.set(NA_BANCADA.x + lado * (1 - q) * 0.34, NA_BANCADA.y + 0.34 + (1 - q * q) * 1.75, NA_BANCADA.z + 0.02);
      m.rotation.z = lado * (1 - q) * 0.7;
      m.scale.setScalar(trecho(q, 0, 0.18) * lerp(1, 0.62, trecho(q, 0.6, 1)));
    });

    // a caixa: fecha, pula nas costas, atravessa a rua e desce no capacho
    pacote.fechar(trecho(h, 1.52, 1.66));
    o.tronco!.localToWorld(costas.set(0, 0.235, -0.1));
    const sobe = trecho(h, 1.68, 1.86), desce = trecho(h, 3.04, 3.26), arco = Math.sin(sobe * Math.PI) * 0.55 + Math.sin(desce * Math.PI) * 0.45;
    pacote.g.position.lerpVectors(NA_BANCADA, costas, sobe).lerp(NO_CAPACHO, desce);
    pacote.g.position.y += arco;
    pacote.g.rotation.set(0, lerp(0, cao.grupo.rotation.y - Math.PI / 2, sobe * (1 - desce)) + desce * 0.12, Math.sin(passada) * 0.025 * andando * sobe);
    pacote.g.scale.setScalar(lerp(1, 0.86, sobe) + desce * 0.2);

    // a calopsita vai de carona em cima da caixa
    const monta = trecho(h, 1.86, 2.02), sai = trecho(h, 2.98, 3.14);
    pouso.copy(pacote.g.position); pouso.y += 0.36 * pacote.g.scale.y + 0.02;
    ave.grupo.position.lerpVectors(PLACA, pouso, monta).lerp(PEITORIL, sai);
    ave.grupo.position.y += Math.sin(monta * Math.PI) * 0.5 + Math.sin(sai * Math.PI) * 0.5;
    const voo = Math.max(Math.sin(monta * Math.PI), Math.sin(sai * Math.PI)), bate = voo > 0.02 ? voo * (0.9 + Math.sin(t * 34) * 0.75) : 0;
    asas[0].rotation.z = bate; asas[1].rotation.z = -bate;
    ave.grupo.rotation.y = lerp(0.3, 1.1, monta) - sai * 1.3;
    corpoAve.rotation.x = voo * 0.45 + Math.sin(passada * 2) * 0.05 * andando;
    bico.rotation.set(0, Math.sin(Math.floor(t * 1.1) * 2.3) * 0.5, 0);

    for (let i = 0; i < quantas; i++) {
      const px = LOJA + 0.1 + i * PASSO, s = trecho(x - px, 0.1, 0.34);
      marca.position.set(px, 0.004, 0.5 + (i % 2 ? 0.3 : -0.3));
      marca.rotation.set(-Math.PI / 2, 0, -Math.PI / 2 + (i % 2 ? 0.14 : -0.14));
      marca.scale.setScalar(Math.max(0.0001, s * (1.25 - 0.25 * s)));
      marca.updateMatrix(); rastro.setMatrixAt(i, marca.matrix);
    }
    rastro.instanceMatrix.needsUpdate = true;

    const e = clamp(h, 0, 3.999), i = Math.floor(e);
    cor.color.copy(temp.copy(CORES[i]!).lerp(CORES[Math.min(3, i + 1)]!, trecho(e - i, 0.86, 1)));

    const avanco = trecho(h, 0.1, 0.6) * 0.5 * (1 - trecho(h, 2.8, 3.2));
    camera.position.x = x + lerp(0.15, 0, avanco) + avanco + vendo * 0.35 + trecho(h, 2.8, 3.2) * 0.75;
    sol.position.set(camera.position.x + 2.4, 5, 4.4); sol.target.position.set(camera.position.x, 0.6, 0);
  }

  await palco.comecar();
  return {
    /** Leva a história até `valor`, de 0 a 4. */
    contar(valor: number) { alvo = clamp(valor, 0, ETAPAS); if (parado) palco.redesenhar(); },
    /** Começa já nesse ponto, sem andar até lá. */
    comecarEm(valor: number) { alvo = h = clamp(valor, 0, ETAPAS); xAntes = onde(h); palco.redesenhar(); },
    etiquetar: pacote.escrever,
    destruir: palco.destruir,
  };
}
export type Rua = Awaited<ReturnType<typeof montarRua>>;
