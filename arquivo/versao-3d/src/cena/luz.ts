import { NeutralToneMapping, PMREMGenerator, type Scene, type WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/** A mesma luz em todas as cenas do site e no estúdio dos produtos. */
export const LUZ = { cor: '#fff4e4', forca: 2.5, posicao: [2.2, 4.2, 3.4] as const, ambiente: 0.55 };

export function ambientar(gl: WebGLRenderer, cena: Scene) {
  gl.toneMapping = NeutralToneMapping;
  const gerador = new PMREMGenerator(gl);
  cena.environment = gerador.fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environmentIntensity = LUZ.ambiente;
  gerador.dispose();
}
