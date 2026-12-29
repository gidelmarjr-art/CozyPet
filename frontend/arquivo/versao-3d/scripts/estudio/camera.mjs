// A "máquina fotográfica": tira a média de muitas exposições, cada uma com a luz em outro ponto.
// O resultado tem sombra macia e escurecimento nos cantos, sem precisar de path tracer.
import * as T from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { ambientar, LUZ } from '/src/cena/luz.ts';

export const gl = new T.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true });
gl.shadowMap.enabled = true;
gl.shadowMap.type = T.PCFShadowMap;
export const cena = new T.Scene();
ambientar(gl, cena);
cena.environmentIntensity = 0.3;

const luzes = [LUZ.forca, 1.5].map((forca) => {
  const l = new T.DirectionalLight(LUZ.cor, forca);
  l.castShadow = true;
  l.shadow.mapSize.set(1024, 1024);
  l.shadow.normalBias = 0.012;
  l.shadow.bias = -0.0004;
  cena.add(l, l.target);
  return l;
});
luzes[1].color.set('#ffffff');
const chao = new T.Mesh(new T.PlaneGeometry(12, 12), new T.ShadowMaterial({ color: '#0b3222', opacity: 0.34 }));
chao.rotation.x = -Math.PI / 2;
chao.receiveShadow = true;
cena.add(chao);

const soma = new FullScreenQuad(new T.ShaderMaterial({
  uniforms: { t: { value: null }, p: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false,
  blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor,
  vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D t; uniform float p; varying vec2 v; void main() { gl_FragColor = texture2D(t, v) * p; }',
}));
const revela = new FullScreenQuad(new T.ShaderMaterial({
  uniforms: { t: { value: null } }, blending: T.NoBlending, toneMapped: true,
  vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: 'uniform sampler2D t; varying vec2 v; void main() { vec4 c = texture2D(t, v); gl_FragColor = vec4(c.a > 0. ? c.rgb / c.a : vec3(0.), 1.); if (c.a < 0.34) c.a *= smoothstep(0.03, 0.15, c.a); /* some com o resto de sombra longe do objeto */\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n gl_FragColor = vec4(gl_FragColor.rgb * c.a, c.a); }',
}));

/** Fotografa a cena e devolve um PNG transparente. `alcance` é o raio do que precisa caber na sombra. */
export async function fotografar({ largura = 900, altura = 900, camera, alvo = [0, 0.5, 0], alcance = 1.2, exposicoes = 72, sombra = true }) {
  gl.setPixelRatio(1);
  gl.setSize(largura, altura, false);
  chao.visible = sombra;
  const quadro = new T.WebGLRenderTarget(largura, altura, { type: T.HalfFloatType, samples: 4 }), total = new T.WebGLRenderTarget(largura, altura, { type: T.FloatType });
  const centro = new T.Vector3(...alvo), direta = new T.Vector3(...LUZ.posicao).normalize();
  luzes.forEach((l) => { l.target.position.copy(centro); Object.assign(l.shadow.camera, { left: -alcance, right: alcance, top: alcance, bottom: -alcance, near: 0.1, far: 14 }); l.shadow.camera.updateProjectionMatrix(); });
  gl.setClearColor(0, 0);
  gl.setRenderTarget(total); gl.clear();
  for (let i = 0; i < exposicoes; i++) {
    const a = (i + 0.5) / exposicoes, g = i * 2.399963, r = Math.sqrt(a);
    luzes[0].position.copy(centro).addScaledVector(direta, 6).add(new T.Vector3(Math.cos(g) * r, Math.sin(g * 1.7) * r * 0.6, Math.sin(g) * r).multiplyScalar(1.1));
    luzes[1].position.copy(centro).add(new T.Vector3(Math.cos(g) * r, Math.max(0.12, Math.sqrt(1 - a)), Math.sin(g) * r).multiplyScalar(6)); // o céu inteiro, um ponto por vez
    camera.setViewOffset(largura, altura, ((i * 0.7549) % 1) - 0.5, ((i * 0.5698) % 1) - 0.5, largura, altura);
    gl.setRenderTarget(quadro); gl.clear(); gl.render(cena, camera);
    soma.material.uniforms.t.value = quadro.texture; soma.material.uniforms.p.value = 1 / exposicoes;
    gl.autoClear = false; gl.setRenderTarget(total); soma.render(gl); gl.autoClear = true;
  }
  camera.clearViewOffset();
  revela.material.uniforms.t.value = total.texture;
  gl.setRenderTarget(null); gl.clear(); revela.render(gl);
  quadro.dispose(); total.dispose();
  return new Promise((ok) => gl.domElement.toBlob(ok, 'image/png'));
}
