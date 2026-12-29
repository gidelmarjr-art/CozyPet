import { Mesh, MeshPhysicalMaterial, SkinnedMesh, Vector3, type BufferGeometry, type Material } from 'three';

export type Pelagem = { camadas: number; comprimento: number; densidade: number };

const VERTICE = /* glsl */ `
  vec3 pelo = normalize(objectNormal);
  float comprimento = uComprimento * color.a;
  vec3 transformed = position + (pelo + uCaimento * uAltura) * comprimento * uAltura;
  vRaiz = position * uEscala;
  vPelo = pelo;
  vCurto = color.a;`;

/* Cada fio nasce de uma célula de uma grade 3D presa ao corpo, então o desenho não escorrega quando o bicho anda. */
const FRAGMENTO = /* glsl */ `
  vec3 p = vRaiz * uDensidade, base = floor(p), passo = step(fract(p), vec3(0.5));
  float perto = 9.0, alto = 0.0;
  for (int i = 0; i < 8; i++) {
    vec3 celula = base + vec3(i & 1, (i >> 1) & 1, (i >> 2) & 1) - passo, sorte = sorteio(celula + 17.0);
    vec3 d = p - (celula + 0.5 + (sorte - 0.5) * 0.7);
    d -= vPelo * dot(d, vPelo) * 0.85;
    float l = length(d);
    if (l < perto) { perto = l; alto = 0.45 + 0.55 * sorte.x; }
  }
  if (perto > 0.62 * (1.0 - uAltura / alto)) discard;
  diffuseColor.rgb *= mix(0.66, 1.12, uAltura) * mix(1.12, 1.0, smoothstep(0.0, 0.5, vCurto));`;

const SORTEIO = /* glsl */ `
  uniform float uAltura, uDensidade;
  varying vec3 vRaiz, vPelo;
  varying float vCurto;
  vec3 sorteio(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }`;

/**
 * Cobre a malha com camadas finas de pelo. A malha precisa de cor por vértice em RGBA: o alfa é o comprimento do pelo ali.
 * Devolve as camadas, da raiz para a ponta, para quem quiser desligar algumas em máquina lenta.
 */
export function vestir(malha: Mesh<BufferGeometry, Material | Material[]>, { camadas, comprimento, densidade }: Pelagem, caimento = new Vector3(0, -0.55, -0.35)): Mesh[] {
  const base = malha.material as MeshPhysicalMaterial;
  const pele = malha instanceof SkinnedMesh ? malha : null;
  // o arquivo guarda posições comprimidas; a escala de verdade está nas matrizes do esqueleto
  const escala = pele?.skeleton.boneInverses[0] ? new Vector3().setFromMatrixScale(pele.skeleton.boneInverses[0]).x : 1;

  const novas = Array.from({ length: camadas }, (_, i) => {
    const material = base.clone();
    material.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, {
        uAltura: { value: (i + 1) / camadas }, uComprimento: { value: comprimento / escala }, uEscala: { value: escala },
        uDensidade: { value: densidade }, uCaimento: { value: caimento },
      });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uAltura, uComprimento, uEscala; uniform vec3 uCaimento; varying vec3 vRaiz, vPelo; varying float vCurto;')
        .replace('#include <begin_vertex>', VERTICE);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${SORTEIO}`).replace('#include <color_fragment>', `#include <color_fragment>\n${FRAGMENTO}`);
    };
    material.customProgramCacheKey = () => 'pelagem';
    const camada = pele ? new SkinnedMesh(malha.geometry, material) : new Mesh(malha.geometry, material);
    if (pele && camada instanceof SkinnedMesh) camada.bind(pele.skeleton, pele.bindMatrix);
    camada.frustumCulled = false;
    camada.receiveShadow = malha.receiveShadow;
    camada.renderOrder = i + 1;
    malha.parent?.add(camada);
    return camada;
  });
  base.color.multiplyScalar(0.8); // por baixo, a pele fica na sombra do pelo
  return novas;
}
