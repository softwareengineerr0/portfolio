import {
  Cache,
  TextureLoader,
  type Light,
  type Material,
  type Mesh,
  type Object3D,
  type Texture,
  type WebGLRenderer,
} from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

Cache.enabled = true;

// The 3D models are compressed. This decoder is copied to public/draco by npm install.
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('/draco/');

export const modelLoader = new GLTFLoader();
modelLoader.setDRACOLoader(dracoLoader);

export const textureLoader = new TextureLoader();

const isMesh = (object: Object3D): object is Mesh => 'isMesh' in object;

function cleanMaterial(material: Material) {
  material.dispose();

  for (const value of Object.values(material)) {
    if (value && typeof value === 'object' && 'minFilter' in value) {
      const texture = value as Texture<{ close?: () => void }>;
      texture.dispose();
      texture.source?.data?.close?.();
    }
  }
}

/** Free the graphics memory that a scene uses */
export function cleanScene(scene: Object3D) {
  scene.traverse(object => {
    if (!isMesh(object)) return;
    object.geometry.dispose();
    [object.material].flat().forEach(cleanMaterial);
  });
}

export function cleanRenderer(renderer: WebGLRenderer) {
  renderer.dispose();
}

export function removeLights(lights: Light[]) {
  lights.forEach(light => light.removeFromParent());
}
