// Copies the 3D model decoder from three.js to public/draco. Runs after npm install.
import { cp } from 'node:fs/promises';

const source = new URL(
  '../node_modules/three/examples/jsm/libs/draco/gltf/',
  import.meta.url,
);
const target = new URL('../public/draco/', import.meta.url);

for (const file of ['draco_decoder.wasm', 'draco_wasm_wrapper.js']) {
  await cp(new URL(file, source), new URL(file, target));
}
