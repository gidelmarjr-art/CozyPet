// O que fotografar: retratos para os rótulos, os 12 produtos e as cenas paradas do site.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { cena, fotografar, gl } from './camera.mjs';
import { arranhador, balanco, bifinho, caixaDePedido, cama, coleira, comedouro, corda, racaoCao, racaoGato, ratinho, sementes, shampoo } from './produtos.mjs';
import { preparar } from '/src/cena/bicho.ts';

const so = new URLSearchParams(location.search).get('so')?.split(',').filter(Boolean) ?? [];
const quer = (n) => !so.length || so.includes(n);
const rad = T.MathUtils.degToRad;
const salvar = async (arquivo, png) => fetch(`/salvar?arquivo=${arquivo}`, { method: 'POST', body: png });
const carrega = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const bicho = async (nome) => preparar((await carrega.loadAsync(`/public/modelos/${nome}.glb`)).scene, { camadas: 18 });

function camera([az, el], distancia, alvo, fov = 20, aspecto = 1) {
  const c = new T.PerspectiveCamera(fov, aspecto, 0.1, 40);
  c.position.setFromSphericalCoords(distancia, Math.PI / 2 - rad(el), rad(az)).add(new T.Vector3(...alvo));
  c.lookAt(...alvo);
  return c;
}

try {
  await Promise.all([document.fonts.load('80px Caprasimo'), document.fonts.load('700 40px "Hanken Grotesk"')]);
  const [cao, gato, ave] = await Promise.all(['caramelo', 'gato', 'calopsita'].map(bicho));

  const retrato = async (arquivo, b, alvo, dist, pose = {}) => {
    b.posar(pose); cena.add(b.grupo);
    const png = await fotografar({ largura: 800, altura: 800, camera: camera([14, 4], dist, alvo), alvo, alcance: 1, exposicoes: 40, sombra: false });
    cena.remove(b.grupo);
    if (quer('retratos')) await salvar(`cenas/${arquivo}`, png);
    return createImageBitmap(png);
  };
  const rostos = {
    cao: await retrato('retrato-cachorro', cao, [0.02, 1.1, 0.4], 2.75, { cabeca: [-0.04, 0.1, 0.1] }),
    gato: await retrato('retrato-gato', gato, [0.02, 0.6, 0.1], 2.5, { cabeca: [0, 0.1, -0.08] }),
    ave: await retrato('retrato-passaro', ave, [0, 0.5, 0], 2.15, { cabeca: [0, 0.35, 0] }),
  };

  // [arquivo, montar, ângulo, ajuste do enquadramento]
  const produtos = [
    ['racao-cao', () => racaoCao(rostos.cao)], ['racao-gato', () => racaoGato(rostos.gato)], ['sementes', () => sementes(rostos.ave)],
    ['bifinho', bifinho, [20, 34]], ['corda', corda, [12, 42]], ['cama', cama, [16, 28]], ['coleira', coleira, [22, 20]], ['comedouro', comedouro, [18, 26]],
    ['shampoo', shampoo], ['arranhador', arranhador, [28, 16]], ['ratinho', ratinho, [38, 22]], ['balanco', balanco, [22, 8]], ['caixa', caixaDePedido, [30, 22]],
  ];
  for (const [nome, monta, angulo = [24, 13]] of produtos) {
    if (!quer(nome)) continue;
    const g = monta();
    const antes = new T.Box3().setFromObject(g), tam = antes.getSize(new T.Vector3()), meio = antes.getCenter(new T.Vector3());
    const raio = tam.length() / 2, e = 1 / raio;
    g.scale.multiplyScalar(e);
    g.position.set(-meio.x * e, g.position.y - antes.min.y * e, -meio.z * e);
    const alvo = [0, (tam.y * e) / 2, 0];
    cena.add(g);
    await salvar(`produtos/${nome}`, await fotografar({ camera: camera(angulo, 6.05, alvo), alvo, alcance: 1.6 }));
    cena.remove(g);
  }

  if (quer('dormindo')) {
    const leito = cama();
    leito.scale.setScalar(1.18);
    cao.posar({ raiz: [0, 0, 0], quadril: [0.04, 0.35, 0], tronco: [0.05, -0.55, 0], pescoco: [0.75, -0.55, 0], cabeca: [-0.55, -0.35, 0.3], rabo1: [-1.2, 0.9, 0.6], rabo2: [0, 0, 0.9], rabo3: [0, 0, 0.7],
      ombroE: [1.1, 0, 0], ombroD: [1.1, 0, 0], cotoveloE: [-1.6, 0, 0], cotoveloD: [-1.6, 0, 0], coxaE: [-1.2, 0, 0.35], coxaD: [-1.2, 0, -0.35], joelhoE: [1.6, 0, 0], joelhoD: [1.6, 0, 0], tornozeloE: [-0.8, 0, 0], tornozeloD: [-0.8, 0, 0], orelhaE: [0.1, 0, 0.1] }, { olhosFechados: true });
    cao.grupo.scale.setScalar(1.24); cao.grupo.position.set(-0.02, -0.32, 0); cao.grupo.rotation.y = 0.75;
    cena.add(leito, cao.grupo);
    await salvar('cenas/dormindo', await fotografar({ largura: 1500, altura: 1000, camera: camera([8, 24], 6.4, [0, 0.38, 0], 20, 1.5), alvo: [0, 0.4, 0], alcance: 1.9 }));
    cena.remove(leito, cao.grupo);
  }
} catch (e) { console.error(e.stack ?? e); }
gl.dispose();
await fetch('/fim');
