import { Bone, Color, Mesh, MeshPhysicalMaterial, SkinnedMesh, type Group, type Object3D } from 'three';
import { vestir } from './pelagem';

/** Giro de cada osso, em radianos, somado à posição de descanso. */
export type Pose = Record<string, readonly [number, number, number]>;

export type Bicho = {
  grupo: Object3D;
  osso: (nome: string) => Object3D;
  posar: (pose: Pose, opcoes?: { olhosFechados?: boolean }) => void;
  fecharOlhos: (fechados: boolean) => void;
  /** Quantas camadas de pelo desenhar: menos camadas, menos trabalho para a placa de vídeo. */
  camadas: (quantas: number) => void;
};

const ASPEREZA: Record<string, number> = { olho: 0.07, pupila: 0.1, nariz: 0.28, lenco: 0.75, bigode: 0.5, pe: 0.6 };
const SEM_SOMBRA = /brilho|olho|pupila|boca|nariz|risco|bigode/;
const FECHADO = /palpebra|risco/;
const ABERTO = /olho|pupila|brilho/;

/** Troca os materiais do arquivo pelos do site, veste o pelo e devolve os controles do bicho. */
export function preparar(raiz: Group | Object3D, { camadas = 14, comprimento = 0.02, densidade = 135 } = {}): Bicho {
  const malhas: Mesh[] = [], ossos = new Map<string, Object3D>(), descanso = new Map<string, [number, number, number]>();
  raiz.traverse((o) => {
    if (o instanceof Bone) { ossos.set(o.name, o); descanso.set(o.name, [o.position.x, o.position.y, o.position.z]); }
    if (o instanceof Mesh) malhas.push(o);
  });

  const abertos: Mesh[] = [], fechados: Mesh[] = [];
  let pelos: Mesh[] = [];
  for (const m of malhas) {
    const nome = (Array.isArray(m.material) ? m.material[0] : m.material)?.name ?? '';
    const pelo = nome === 'pelo';
    m.frustumCulled = false;
    m.castShadow = !SEM_SOMBRA.test(nome);
    m.receiveShadow = !SEM_SOMBRA.test(nome);
    m.material = new MeshPhysicalMaterial({
      name: nome, vertexColors: true, roughness: ASPEREZA[nome] ?? 0.85,
      ...(pelo || nome === 'lenco' ? { sheen: 0.35, sheenRoughness: 0.5, sheenColor: new Color(pelo ? '#ffe2b8' : '#9fe0bd') } : {}),
      ...(nome === 'brilho' ? { emissive: new Color('#ffffff'), emissiveIntensity: 0.9 } : {}),
    });
    if (nome === 'palpebra') (m.material as MeshPhysicalMaterial).color.setScalar(0.85);
    if (ABERTO.test(nome)) abertos.push(m);
    if (FECHADO.test(nome)) { fechados.push(m); m.visible = false; }
    if (pelo && m instanceof SkinnedMesh && camadas > 0) pelos = vestir(m, { camadas, comprimento, densidade });
  }

  const osso = (nome: string) => {
    const o = ossos.get(nome);
    if (!o) throw new Error(`O modelo não tem o osso "${nome}"`);
    return o;
  };
  const fecharOlhos = (sim: boolean) => { abertos.forEach((m) => (m.visible = !sim)); fechados.forEach((m) => (m.visible = sim)); };

  return {
    grupo: raiz,
    osso,
    fecharOlhos,
    posar(pose, { olhosFechados = false } = {}) {
      ossos.forEach((o, nome) => { o.rotation.set(...(pose[nome] ?? [0, 0, 0])); o.position.set(...(descanso.get(nome) ?? [0, 0, 0])); });
      fecharOlhos(olhosFechados);
    },
    camadas(quantas) {
      // liga camadas espaçadas por igual, para o pelo continuar com a mesma altura
      const passo = pelos.length / Math.max(1, quantas);
      const ligadas = new Set(Array.from({ length: quantas }, (_, i) => Math.min(pelos.length - 1, Math.round((i + 1) * passo) - 1)));
      pelos.forEach((m, i) => (m.visible = ligadas.has(i)));
    },
  };
}
