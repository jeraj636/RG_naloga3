export interface ScenaOpisovalec {
  models: string[];
  materials: Material[];
  ambient: number[];
  zupanovKoeficient: number | undefined;
  lights: Light[];
  camera: Camera;
  scene: Scene[];
}

export interface Material {
  diffuse: number[];
  specular: number[];
  shininess: number;
  diffuseMap: string;
  specularMap: string;
}

export interface Light {
  source: number[];
  color: number[];
  intensity: number;
  type: string;
}

export interface Camera {
  fov: number;
  near: number;
  far: number;
  position: number[];
  target: number[];
}

export interface Scene {
  model: number;
  scale: number[];
  rotation: number[];
  translation: number[];
  material: number;
  parent?: number;
}

export async function ustvariOpisovalca(pot: string): Promise<ScenaOpisovalec> {
  const txt = await (await fetch(pot)).text();

  return JSON.parse(txt) as ScenaOpisovalec;
}
