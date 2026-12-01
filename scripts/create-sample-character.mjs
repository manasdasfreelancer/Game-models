import { access, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";

globalThis.FileReader = class {
  result = null;
  onloadend = null;

  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend?.();
  }
};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = path.join(root, "public", "models", "characters", "wayfinder-01");
const modelPath = path.join(outputDirectory, "model.glb");
await access(modelPath).then(
  () => { throw new Error(`${modelPath} already exists; refusing to overwrite the asset.`); },
  (error) => { if (error.code !== "ENOENT") throw error; },
);
await mkdir(outputDirectory, { recursive: true });

const materials = {
  shell: new THREE.MeshStandardMaterial({ color: "#b9b8af", metalness: 0.54, roughness: 0.36 }),
  dark: new THREE.MeshStandardMaterial({ color: "#252a29", metalness: 0.7, roughness: 0.28 }),
  gold: new THREE.MeshStandardMaterial({ color: "#c89c55", metalness: 0.68, roughness: 0.27 }),
  glow: new THREE.MeshStandardMaterial({ color: "#f1d59a", emissive: "#c8892f", emissiveIntensity: 0.32 }),
};

const character = new THREE.Group();
character.name = "Wayfinder";

function addMesh(name, geometry, material, position, scale, rotation) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  if (rotation) mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  character.add(mesh);
  return mesh;
}

const box = new THREE.BoxGeometry(1, 1, 1);
const sphere = new THREE.SphereGeometry(0.5, 16, 12);
const cylinder = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);

addMesh("Torso", box, materials.shell, [0, 1.42, 0], [0.94, 0.94, 0.48]);
addMesh("Chest plate", box, materials.dark, [0, 1.55, 0.25], [0.57, 0.52, 0.08]);
addMesh("Signal core", sphere, materials.glow, [0, 1.56, 0.31], [0.18, 0.18, 0.1]);
addMesh("Neck", cylinder, materials.gold, [0, 1.98, 0], [0.3, 0.18, 0.3]);
addMesh("Head", sphere, materials.shell, [0, 2.3, 0], [0.66, 0.58, 0.57]);
addMesh("Face visor", box, materials.dark, [0, 2.28, 0.48], [0.79, 0.25, 0.12]);
addMesh("Left eye", sphere, materials.glow, [-0.19, 2.29, 0.55], [0.08, 0.08, 0.04]);
addMesh("Right eye", sphere, materials.glow, [0.19, 2.29, 0.55], [0.08, 0.08, 0.04]);
addMesh("Antenna", cylinder, materials.gold, [0, 2.83, 0], [0.07, 0.28, 0.07]);
addMesh("Antenna beacon", sphere, materials.glow, [0, 2.99, 0], [0.13, 0.13, 0.13]);

for (const side of [-1, 1]) {
  const prefix = side < 0 ? "Left" : "Right";
  addMesh(`${prefix} shoulder`, sphere, materials.gold, [side * 0.61, 1.77, 0], [0.25, 0.25, 0.25]);
  addMesh(`${prefix} upper arm`, cylinder, materials.shell, [side * 0.7, 1.4, 0], [0.16, 0.48, 0.16], [0, 0, side * -0.08]);
  addMesh(`${prefix} elbow`, sphere, materials.dark, [side * 0.72, 1.12, 0], [0.17, 0.17, 0.17]);
  addMesh(`${prefix} forearm`, cylinder, materials.shell, [side * 0.74, 0.88, 0], [0.14, 0.35, 0.14]);
  addMesh(`${prefix} hand`, sphere, materials.gold, [side * 0.74, 0.64, 0], [0.19, 0.16, 0.17]);
  addMesh(`${prefix} hip`, sphere, materials.dark, [side * 0.23, 0.91, 0], [0.2, 0.2, 0.2]);
  addMesh(`${prefix} leg`, cylinder, materials.shell, [side * 0.24, 0.53, 0], [0.2, 0.53, 0.2]);
  addMesh(`${prefix} boot`, box, materials.dark, [side * 0.24, 0.15, 0.09], [0.38, 0.28, 0.55]);
  addMesh(`${prefix} boot trim`, box, materials.gold, [side * 0.24, 0.28, 0.09], [0.39, 0.06, 0.56]);
}

const exporter = new GLTFExporter();
const result = await exporter.parseAsync(character, { binary: true });
await writeFile(modelPath, Buffer.from(result), { flag: "wx" });
console.log("Generated original Wayfinder sample model.");
