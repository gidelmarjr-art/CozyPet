import { DirectionalLight, MathUtils, Mesh, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer, type Material, type Object3D, type Texture } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { preparar, type Bicho } from './bicho';
import { ambientar, LUZ } from './luz';

export const { damp, clamp, lerp, smoothstep, degToRad } = MathUtils;
export const suave = (x: number) => x * x * (3 - 2 * x);
/** 0 antes de `a`, 1 depois de `b`, macio no meio. */
export const trecho = (x: number, a: number, b: number) => suave(clamp((x - a) / (b - a), 0, 1));

const FOV = 22, META = 1 / 45;

export type Palco = ReturnType<typeof criarPalco>;

/**
 * O que toda cena precisa: renderizador, luz e um relógio que só anda com a tela visível.
 * Se os quadros demorarem, `aoAliviar` é chamado (1, depois 2) para a cena abrir mão de detalhe.
 */
export function criarPalco(tela: HTMLCanvasElement, cenaOpcoes: { sombra: number; aoMedir: (l: number, a: number) => void; aoQuadro: (dt: number, t: number) => void; aoAliviar: (nivel: number) => void; parado?: boolean }) {
  const { sombra, aoMedir, aoQuadro, aoAliviar, parado = false } = cenaOpcoes;
  const gl = new WebGLRenderer({ canvas: tela, alpha: true, antialias: true, powerPreference: 'high-performance' });
  gl.setClearColor(0x000000, 0);
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = PCFShadowMap;
  const cena = new Scene(), camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  ambientar(gl, cena);

  const sol = new DirectionalLight(LUZ.cor, LUZ.forca);
  sol.position.set(...LUZ.posicao);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  sol.shadow.normalBias = 0.02;
  sol.shadow.radius = 5;
  Object.assign(sol.shadow.camera, { left: -sombra, right: sombra, top: sombra, bottom: -sombra, near: 0.5, far: 16 });
  cena.add(sol, sol.target);

  let densidade = Math.min(devicePixelRatio, 1.75), largura = 0, altura = 0;
  const medir = () => {
    const l = tela.clientWidth, a = tela.clientHeight;
    if (!l || !a) return;
    [largura, altura] = [l, a];
    gl.setPixelRatio(densidade);
    gl.setSize(l, a, false);
    camera.aspect = l / a;
    aoMedir(l, a);
    camera.updateProjectionMatrix();
    if (parado) desenhar(0);
  };

  let quadro = 0, antes = 0, tempo = 0, visivel = false, nivel = 0, somados = 0, soma = 0;
  const desenhar = (dt: number) => { aoQuadro(dt, tempo); gl.render(cena, camera); };
  const passo = (agora: number) => {
    quadro = requestAnimationFrame(passo);
    const cru = (agora - antes) / 1000, dt = Math.min(cru, 0.05);
    antes = agora; tempo += dt;
    desenhar(dt);
    if (nivel < 2 && cru < 0.25 && tempo > 0.8) { // ignora o tranco do começo e a volta de outra aba
      soma += cru;
      if (++somados === 50) {
        if (soma / 50 > META) { nivel++; densidade = nivel === 1 ? Math.min(densidade, 1.25) : 1; aoAliviar(nivel); medir(); }
        somados = soma = 0;
      }
    }
  };
  const ligar = () => { cancelAnimationFrame(quadro); if (!parado && visivel && !document.hidden) { antes = performance.now(); quadro = requestAnimationFrame(passo); } };
  const olho = new IntersectionObserver(([e]) => { visivel = !!e?.isIntersecting; ligar(); }), regua = new ResizeObserver(medir);

  return {
    gl, cena, camera, sol, medir,
    get largura() { return largura; }, get altura() { return altura; },
    /** Só chame depois que tudo estiver na cena: compila os materiais antes do primeiro quadro. */
    async comecar() { medir(); await gl.compileAsync(cena, camera); desenhar(0); olho.observe(tela); regua.observe(tela); document.addEventListener('visibilitychange', ligar); },
    redesenhar: () => desenhar(0),
    destruir() {
      cancelAnimationFrame(quadro); olho.disconnect(); regua.disconnect(); document.removeEventListener('visibilitychange', ligar);
      cena.traverse((o: Object3D) => { if (!(o instanceof Mesh)) return; o.geometry.dispose(); for (const m of [o.material].flat() as (Material & { map?: Texture | null })[]) { m.map?.dispose(); m.dispose(); } });
      cena.environment?.dispose();
      gl.dispose();
    },
    /**
     * Câmera de frente, com a linha do horizonte deslocada em vez de inclinada: nada entorta nas bordas.
     * No plano `z`, uma unidade mede `escala` px e o ponto (0, 0) cai em (`cx`, `cy`) da tela.
     */
    enquadrar({ escala, cx, cy, z = 0, altura: olhar }: { escala: number; cx: number; cy: number; z?: number; altura: number }) {
      const d = altura / (2 * escala * Math.tan(degToRad(FOV / 2)));
      camera.position.set(camera.position.x, olhar, z + d);
      camera.rotation.set(0, 0, 0);
      camera.setViewOffset(largura, altura, largura / 2 - cx, altura / 2 - (cy - olhar * escala), largura, altura);
    },
  };
}

const carregador = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export async function carregarBicho(nome: 'caramelo' | 'gato' | 'calopsita', camadas: number): Promise<Bicho> {
  const { scene } = await carregador.loadAsync(`/modelos/${nome}.glb`);
  return preparar(scene, { camadas });
}

/** Pisca em intervalos irregulares, como bicho de verdade. */
export function piscar(b: Bicho) {
  let falta = 1.5 + Math.random() * 2, fechado = false;
  return (dt: number, forcado = false) => {
    falta -= dt;
    if (falta <= 0) { fechado = !fechado; falta = fechado ? 0.12 : Math.random() < 0.2 ? 0.16 : 2 + Math.random() * 3.5; }
    b.fecharOlhos(fechado || forcado);
  };
}
