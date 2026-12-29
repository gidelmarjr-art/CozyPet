// Gera os bichos em public/modelos/*.glb. Uso: npm run modelos [caramelo gato calopsita]
import { existsSync, readdirSync, statSync } from 'node:fs';
import { Worker, isMainThread, workerData } from 'node:worker_threads';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt, prune } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { malha, pesos } from './sdf.mjs';

const TODOS = ['caramelo', 'gato', 'calopsita'];

if (isMainThread) {
  const pedidos = process.argv.slice(2);
  for (const nome of pedidos.length ? pedidos : TODOS) {
    if (existsSync(new URL(`./${nome}.mjs`, import.meta.url))) new Worker(new URL(import.meta.url), { workerData: nome });
  }
  process.on('exit', () => readdirSync('public/modelos').forEach((a) => console.log(a, `${Math.round(statSync(`public/modelos/${a}`).size / 1024)} KB`)));
} else {
  const t0 = performance.now();
  const { default: bicho } = await import(`./${workerData}.mjs`);
  await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);

  const doc = new Document(), buf = doc.createBuffer(), cena = doc.createScene(bicho.nome);
  const nomes = Object.keys(bicho.ossos), nos = {};
  for (const nome of nomes) {
    const [pai, p] = bicho.ossos[nome], q = pai ? bicho.ossos[pai][1] : [0, 0, 0];
    nos[nome] = doc.createNode(nome).setTranslation([p[0] - q[0], p[1] - q[1], p[2] - q[2]]);
    if (pai) nos[pai].addChild(nos[nome]); else cena.addChild(nos[nome]);
  }
  const inversas = new Float32Array(nomes.length * 16);
  nomes.forEach((nome, i) => { const [x, y, z] = bicho.ossos[nome][1]; inversas.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -x, -y, -z, 1], i * 16); });
  const pele = doc.createSkin().setInverseBindMatrices(doc.createAccessor().setType('MAT4').setArray(inversas).setBuffer(buf)).setSkeleton(nos[nomes[0]]);
  nomes.forEach((n) => pele.addJoint(nos[n]));

  const materiais = {}, linhas = [];
  for (const m of bicho.malhas) {
    const { pos, nor, idx } = malha(m.f, m.de, m.ate, m.passo);
    const atributos = new Float32Array(pos.length * 2); // a cor também conta: assim o desenho do pelo não serrilha
    for (let i = 0; i < pos.length; i += 3) { atributos.set(nor.subarray(i, i + 3), i * 2); atributos.set(m.cor(pos[i], pos[i + 1], pos[i + 2]), i * 2 + 3); }
    const [corte] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, atributos, 6, [0.4, 0.4, 0.4, 0.8, 0.8, 0.8], null, Math.floor((idx.length * (m.simplifica ?? 0.5)) / 3) * 3, 0.004, ['LockBorder']);
    const novo = new Int32Array(pos.length / 3).fill(-1), P = [], N = [], C = [], J = [], W = [];
    const I = new Uint32Array(corte.length);
    corte.forEach((v, i) => {
      if (novo[v] < 0) {
        novo[v] = P.length / 3;
        const [x, y, z] = pos.subarray(v * 3, v * 3 + 3);
        P.push(x, y, z); N.push(...nor.subarray(v * 3, v * 3 + 3)); C.push(...m.cor(x, y, z), m.pelo ? m.pelo(x, y, z) : 1); // alfa = comprimento do pelo
        const w = m.osso ? [[m.osso, 1]] : pesos(m.partes, x, y, z, m.maciez);
        for (let k = 0; k < 4; k++) { J.push(w[k] ? nomes.indexOf(w[k][0]) : 0); W.push(w[k] ? w[k][1] : 0); }
      }
      I[i] = novo[v];
    });
    const ac = (tipo, arr) => doc.createAccessor().setType(tipo).setArray(arr).setBuffer(buf);
    materiais[m.nome] ??= doc.createMaterial(m.nome);
    const prim = doc.createPrimitive().setMaterial(materiais[m.nome]).setIndices(ac('SCALAR', I))
      .setAttribute('POSITION', ac('VEC3', new Float32Array(P))).setAttribute('NORMAL', ac('VEC3', new Float32Array(N))).setAttribute('COLOR_0', ac('VEC4', new Float32Array(C)))
      .setAttribute('JOINTS_0', ac('VEC4', new Uint8Array(J))).setAttribute('WEIGHTS_0', ac('VEC4', new Float32Array(W)));
    cena.addChild(doc.createNode(m.nome).setMesh(doc.createMesh(m.nome).addPrimitive(prim)).setSkin(pele));
    linhas.push(`${m.nome} ${P.length / 3}v`);
  }
  await doc.transform(prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).write(`public/modelos/${bicho.nome}.glb`, doc);
  console.log(`${bicho.nome}: ${linhas.join(', ')} em ${((performance.now() - t0) / 1000).toFixed(1)}s`);
}
