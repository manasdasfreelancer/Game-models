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
const outputDirectory = path.join(root, "public", "models", "characters", "dev-ahuja-01");
const modelPath = path.join(outputDirectory, "model.glb");
await access(modelPath).then(
  () => { throw new Error(`${modelPath} already exists; refusing to overwrite the asset.`); },
  (error) => { if (error.code !== "ENOENT") throw error; },
);
await mkdir(outputDirectory, { recursive: true });

const material = (color, roughness = 0.72, metalness = 0) => new THREE.MeshStandardMaterial({
  color,
  roughness,
  metalness,
});
const materials = {
  skin: material("#9b654a", 0.82),
  skinLight: material("#ad7658", 0.78),
  skinShadow: material("#754936", 0.84),
  lips: material("#613c32", 0.82),
  hair: material("#171513", 0.8),
  hairLight: material("#29221d", 0.78),
  beard: material("#241c19", 0.92),
  eyes: material("#f1e7d8", 0.33),
  iris: material("#54372a", 0.38),
  pupil: material("#171311", 0.22),
  shirt: material("#202322", 0.78),
  shirtLight: material("#303431", 0.8),
  shirtSeam: material("#454642", 0.88),
  pants: material("#242724", 0.86),
  pantsLight: material("#343631", 0.84),
  boots: material("#171918", 0.72),
  sole: material("#0d0f0f", 0.92),
  steel: material("#77786f", 0.35, 0.72),
  brass: material("#a37c48", 0.35, 0.72),
  watchFace: material("#131716", 0.23, 0.38),
};

const character = new THREE.Group();
character.name = "Dev Ahuja — Original Character";
const sphere = new THREE.SphereGeometry(0.5, 28, 20);
const parts = new THREE.Group();
parts.name = "Character model";
character.add(parts);

function addMesh(name, geometry, surface, position, scale = [1, 1, 1], rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry, surface);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parts.add(mesh);
  return mesh;
}

function ellipsoid(name, surface, position, scale, rotation) {
  return addMesh(name, sphere, surface, position, scale, rotation);
}

function box(name, surface, position, size, rotation = [0, 0, 0]) {
  return addMesh(name, new THREE.BoxGeometry(1, 1, 1), surface, position, size, rotation);
}

function cylinder(name, surface, start, end, radiusStart, radiusEnd, segments = 20) {
  const from = new THREE.Vector3(...start);
  const to = new THREE.Vector3(...end);
  const direction = new THREE.Vector3().subVectors(to, from);
  const mesh = addMesh(
    name,
    new THREE.CylinderGeometry(radiusEnd, radiusStart, direction.length(), segments, 1),
    surface,
    from.clone().add(to).multiplyScalar(0.5).toArray(),
  );
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return mesh;
}

function tube(name, points, radius, surface, radialSegments = 7) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  return addMesh(name, new THREE.TubeGeometry(curve, Math.max(12, points.length * 8), radius, radialSegments, false), surface, [0, 0, 0]);
}

function makeVolume(name, profile, surface, sides = 40) {
  const curve = new THREE.CatmullRomCurve3(
    profile.map(([y, radiusX, radiusZ]) => new THREE.Vector3(radiusX, y, radiusZ)),
    false,
    "centripetal",
  );
  const rings = curve.getPoints(48);
  const positions = [];
  const indices = [];
  for (const ring of rings) {
    for (let side = 0; side < sides; side += 1) {
      const angle = (side / sides) * Math.PI * 2;
      positions.push(ring.x * Math.cos(angle), ring.y, ring.z * Math.sin(angle));
    }
  }
  for (let ring = 0; ring < rings.length - 1; ring += 1) {
    for (let side = 0; side < sides; side += 1) {
      const next = (side + 1) % sides;
      const a = ring * sides + side;
      const b = ring * sides + next;
      const c = (ring + 1) * sides + side;
      const d = (ring + 1) * sides + next;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return addMesh(name, geometry, surface, [0, 0, 0]);
}

function surfacePatch(name, points, surface, centerY = 1.7, radiusX = 0.125, radiusY = 0.17, centerZ = 0) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (const point of points.slice(1)) shape.lineTo(point[0], point[1]);
  shape.closePath();
  const geometry = new THREE.ShapeGeometry(shape, 8);
  const positions = geometry.attributes.position;
  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index);
    const y = positions.getY(index);
    const normalized = Math.max(0.035, 1 - (x / radiusX) ** 2 - ((y - centerY) / radiusY) ** 2);
    positions.setZ(index, centerZ + 0.5 * Math.sqrt(normalized) + 0.002);
  }
  geometry.computeVertexNormals();
  return addMesh(name, geometry, new THREE.MeshStandardMaterial({
    color: surface.color,
    roughness: surface.roughness,
    side: THREE.DoubleSide,
  }), [0, 0, 0]);
}

// Tailored trousers, boots, and the relaxed, slightly asymmetrical stance.
makeVolume("Tailored trousers", [
  [0.77, 0.205, 0.115],
  [0.84, 0.215, 0.12],
  [0.94, 0.207, 0.115],
  [1.015, 0.222, 0.125],
], materials.pants);
box("Belt", materials.boots, [0, 0.99, 0], [0.445, 0.055, 0.26]);
box("Belt front", materials.pantsLight, [0, 0.99, 0.137], [0.443, 0.033, 0.025]);
box("Original brushed-metal belt clasp", materials.steel, [0, 0.99, 0.155], [0.066, 0.046, 0.018]);
box("Belt clasp inset", materials.boots, [0, 0.99, 0.166], [0.031, 0.019, 0.006]);

for (const side of [-1, 1]) {
  const label = side < 0 ? "Left" : "Right";
  const x = side * 0.105;
  cylinder(`${label} trouser leg`, materials.pants, [x, 0.115, 0.018], [side * 0.112, 0.855, 0], 0.075, 0.099, 28);
  ellipsoid(`${label} shaped knee`, materials.pants, [side * 0.107, 0.46, 0.004], [0.084, 0.14, 0.119]);
  tube(`${label} outer trouser seam`, [[side * 0.185, 0.82, 0.02], [side * 0.19, 0.52, 0.025], [side * 0.184, 0.22, 0.04]], 0.0024, materials.pantsLight, 5);
  box(`${label} tailored cargo pocket`, materials.pantsLight, [side * 0.205, 0.66, 0.039], [0.066, 0.16, 0.045], [0, 0, side * -0.035]);
  box(`${label} cargo pocket flap`, materials.pants, [side * 0.205, 0.735, 0.064], [0.07, 0.035, 0.012], [0, 0, side * -0.035]);
  ellipsoid(`${label} pocket stud`, materials.brass, [side * 0.205, 0.735, 0.073], [0.007, 0.007, 0.003]);
  box(`${label} boot sole`, materials.sole, [side * 0.112, 0.045, 0.064], [0.17, 0.055, 0.31]);
  ellipsoid(`${label} boot toe`, materials.boots, [side * 0.112, 0.108, 0.105], [0.082, 0.075, 0.15]);
  cylinder(`${label} boot shaft`, materials.boots, [side * 0.112, 0.08, -0.012], [side * 0.112, 0.3, -0.018], 0.075, 0.067, 24);
  box(`${label} boot tongue`, materials.boots, [side * 0.112, 0.177, 0.075], [0.068, 0.12, 0.026]);
  for (let lace = 0; lace < 4; lace += 1) {
    const y = 0.13 + lace * 0.026;
    tube(`${label} boot lace ${lace + 1}`, [[side * 0.137, y, 0.091], [side * 0.112, y - 0.006, 0.103], [side * 0.087, y, 0.091]], 0.0032, materials.shirtLight, 5);
  }
}

// Shirt body follows a broad chest and a naturally tapered waist.
makeVolume("Fitted charcoal shirt", [
  [0.985, 0.218, 0.126],
  [1.045, 0.213, 0.128],
  [1.16, 0.218, 0.137],
  [1.31, 0.258, 0.15],
  [1.405, 0.292, 0.129],
  [1.465, 0.264, 0.105],
  [1.485, 0.105, 0.085],
], materials.shirt);
box("Front button placket", materials.shirtLight, [0, 1.25, 0.148], [0.03, 0.31, 0.009]);
for (let button = 0; button < 5; button += 1) {
  ellipsoid(`Shirt button ${button + 1}`, materials.steel, [0, 1.15 + button * 0.052, 0.158], [0.006, 0.006, 0.002]);
}
for (const side of [-1, 1]) {
  const label = side < 0 ? "Left" : "Right";
  const collar = new THREE.Shape();
  collar.moveTo(0, 1.466);
  collar.lineTo(side * 0.092, 1.464);
  collar.lineTo(side * 0.034, 1.355);
  collar.lineTo(side * 0.012, 1.404);
  collar.closePath();
  const collarMesh = addMesh(`${label} shirt collar`, new THREE.ShapeGeometry(collar), materials.shirtLight, [0, 0, 0]);
  collarMesh.material.side = THREE.DoubleSide;
  box(`${label} shirt chest seam`, materials.shirtSeam, [side * 0.18, 1.31, 0.142], [0.003, 0.18, 0.003]);
  box(`${label} trouser front crease`, materials.pantsLight, [side * 0.105, 0.48, 0.116], [0.0025, 0.45, 0.002]);
}

// Shoulder line, rolled sleeves, exposed forearms, hands, and articulated fingers.
const armData = [
  { side: -1, shoulder: [-0.275, 1.405, 0], elbow: [-0.39, 1.14, 0.027], wrist: [-0.405, 0.88, 0.07], hand: [-0.408, 0.785, 0.084] },
  { side: 1, shoulder: [0.275, 1.405, 0], elbow: [0.39, 1.135, 0.018], wrist: [0.405, 0.875, 0.055], hand: [0.408, 0.78, 0.068] },
];
for (const arm of armData) {
  const { side, shoulder, elbow, wrist, hand } = arm;
  const label = side < 0 ? "Left" : "Right";
  ellipsoid(`${label} shoulder`, materials.shirt, shoulder, [0.12, 0.13, 0.125]);
  cylinder(`${label} rolled shirt sleeve`, materials.shirt, shoulder, [elbow[0], elbow[1] + 0.045, elbow[2]], 0.107, 0.073, 24);
  ellipsoid(`${label} rolled cuff`, materials.shirtLight, [elbow[0], elbow[1] + 0.07, elbow[2]], [0.077, 0.035, 0.078]);
  ellipsoid(`${label} elbow`, materials.skin, elbow, [0.062, 0.069, 0.067]);
  cylinder(`${label} forearm`, materials.skin, [elbow[0], elbow[1] - 0.018, elbow[2]], wrist, 0.058, 0.039, 24);
  ellipsoid(`${label} wrist`, materials.skinLight, wrist, [0.041, 0.045, 0.044]);
  ellipsoid(`${label} palm`, materials.skin, hand, [0.054, 0.075, 0.031]);
  for (let finger = 0; finger < 4; finger += 1) {
    const offset = (finger - 1.5) * 0.024;
    const start = [hand[0] + offset, hand[1] - 0.035, hand[2] + 0.006];
    const mid = [start[0] + side * 0.004, hand[1] - 0.075, hand[2] + 0.014];
    const end = [mid[0], hand[1] - 0.102 + Math.abs(offset) * 0.45, hand[2] + 0.007];
    cylinder(`${label} finger ${finger + 1}`, materials.skin, start, end, 0.011, 0.008, 10);
    ellipsoid(`${label} finger joint ${finger + 1}`, materials.skinLight, mid, [0.009, 0.011, 0.009]);
  }
  cylinder(`${label} thumb`, materials.skin, [hand[0] + side * 0.045, hand[1] + 0.002, hand[2] + 0.004], [hand[0] + side * 0.075, hand[1] - 0.047, hand[2] + 0.023], 0.015, 0.01, 12);
}

// Original rectangular field watch and a restrained signet ring.
const watchX = armData[0].wrist[0];
const watchY = armData[0].wrist[1] + 0.012;
const watchCase = addMesh("Original brushed-steel watch case", new THREE.BoxGeometry(1, 1, 1), materials.steel, [watchX, watchY, 0.104], [0.072, 0.063, 0.023], [0, 0, -0.12]);
watchCase.castShadow = true;
box("Watch strap upper", materials.boots, [watchX, watchY + 0.043, 0.085], [0.047, 0.036, 0.018]);
box("Watch strap lower", materials.boots, [watchX, watchY - 0.043, 0.085], [0.047, 0.036, 0.018]);
box("Watch glass", materials.watchFace, [watchX, watchY, 0.118], [0.047, 0.039, 0.006]);
box("Watch hand", materials.brass, [watchX + 0.004, watchY + 0.003, 0.122], [0.003, 0.025, 0.002]);
ellipsoid("Watch crown", materials.steel, [watchX - 0.042, watchY, 0.104], [0.009, 0.012, 0.009]);
const ring = addMesh("Understated signet ring", new THREE.TorusGeometry(0.012, 0.003, 8, 16), materials.brass, [0.49, 0.762, 0.107]);
ring.rotation.x = Math.PI / 2;
ellipsoid("Signet face", materials.steel, [0.49, 0.762, 0.12], [0.008, 0.008, 0.003]);

// Neck and a bespoke, asymmetrical face; details are modeled geometry, not a portrait texture.
ellipsoid("Neck", materials.skin, [0, 1.505, -0.006], [0.073, 0.106, 0.073]);
ellipsoid("Head", materials.skin, [0, 1.705, 0], [0.124, 0.17, 0.108]);
ellipsoid("Jaw", materials.skin, [0, 1.632, 0.012], [0.099, 0.094, 0.094]);
ellipsoid("Left cheek", materials.skinLight, [-0.058, 1.674, 0.034], [0.054, 0.045, 0.061], [0, 0, -0.12]);
ellipsoid("Right cheek", materials.skin, [0.059, 1.675, 0.033], [0.053, 0.044, 0.061], [0, 0, 0.1]);
ellipsoid("Left ear", materials.skin, [-0.126, 1.699, 0.001], [0.022, 0.043, 0.027]);
ellipsoid("Right ear", materials.skin, [0.126, 1.701, 0.001], [0.021, 0.04, 0.026]);
ellipsoid("Left ear shadow", materials.skinShadow, [-0.135, 1.699, 0.021], [0.008, 0.022, 0.006]);
ellipsoid("Right ear shadow", materials.skinShadow, [0.135, 1.701, 0.021], [0.007, 0.02, 0.006]);

for (const side of [-1, 1]) {
  const label = side < 0 ? "Left" : "Right";
  const y = side < 0 ? 1.729 : 1.731;
  ellipsoid(`${label} eye socket`, materials.skinShadow, [side * 0.049, y, 0.083], [0.035, 0.022, 0.018]);
  ellipsoid(`${label} eye`, materials.eyes, [side * 0.049, y, 0.094], [0.025, 0.012, 0.008]);
  ellipsoid(`${label} iris`, materials.iris, [side * 0.048, y, 0.101], [0.008, 0.009, 0.0035]);
  ellipsoid(`${label} pupil`, materials.pupil, [side * 0.048, y, 0.104], [0.0035, 0.005, 0.0018]);
  ellipsoid(`${label} eye catchlight`, materials.eyes, [side * 0.05, y + 0.003, 0.106], [0.002, 0.002, 0.001]);
  tube(`${label} eyelid`, [[side * 0.078, y - 0.002, 0.09], [side * 0.051, y - 0.014, 0.101], [side * 0.023, y - 0.001, 0.092]], 0.0032, materials.skinShadow, 6);
  tube(`${label} brow`, [[side * 0.08, y + 0.024, 0.084], [side * 0.051, y + 0.034, 0.101], [side * 0.022, y + 0.025, 0.094]], 0.007, materials.hair, 7);
}

ellipsoid("Nose bridge", materials.skinLight, [0, 1.704, 0.098], [0.021, 0.047, 0.025]);
ellipsoid("Nose tip", materials.skin, [0, 1.678, 0.119], [0.026, 0.019, 0.022]);
ellipsoid("Left nostril", materials.skinShadow, [-0.015, 1.667, 0.123], [0.006, 0.004, 0.004]);
ellipsoid("Right nostril", materials.skinShadow, [0.015, 1.667, 0.123], [0.006, 0.004, 0.004]);
ellipsoid("Upper lip", materials.lips, [0, 1.645, 0.104], [0.031, 0.006, 0.006]);
ellipsoid("Lower lip", materials.skinLight, [0, 1.635, 0.105], [0.026, 0.006, 0.005]);

surfacePatch("Left close-cropped beard", [
  [-0.103, 1.704], [-0.087, 1.681], [-0.067, 1.644], [-0.052, 1.62],
  [-0.031, 1.616], [-0.038, 1.656], [-0.055, 1.678], [-0.081, 1.696],
], materials.beard);
surfacePatch("Right close-cropped beard", [
  [0.103, 1.704], [0.087, 1.681], [0.067, 1.644], [0.052, 1.62],
  [0.031, 1.616], [0.038, 1.656], [0.055, 1.678], [0.081, 1.696],
], materials.beard);
surfacePatch("Defined beard line", [
  [-0.058, 1.651], [-0.044, 1.626], [-0.026, 1.608], [0, 1.601],
  [0.028, 1.608], [0.047, 1.628], [0.059, 1.652], [0.035, 1.64],
  [0, 1.633], [-0.034, 1.64],
], materials.beard);
tube("Left natural moustache", [[-0.041, 1.654, 0.105], [-0.023, 1.659, 0.11], [-0.005, 1.652, 0.111]], 0.006, materials.beard, 7);
tube("Right natural moustache", [[0.005, 1.652, 0.111], [0.023, 1.659, 0.11], [0.041, 1.654, 0.105]], 0.006, materials.beard, 7);

// Thick, naturally swept black hair with a subtle side part and tapered locks.
ellipsoid("Hair cap", materials.hair, [0, 1.824, -0.003], [0.13, 0.075, 0.116]);
ellipsoid("Hair back", materials.hair, [0, 1.778, -0.055], [0.119, 0.073, 0.074]);
ellipsoid("Left side hair", materials.hair, [-0.105, 1.775, -0.002], [0.032, 0.088, 0.084]);
ellipsoid("Right side hair", materials.hair, [0.105, 1.779, -0.004], [0.031, 0.083, 0.08]);
tube("Swept crown lock", [[-0.095, 1.828, 0.032], [-0.048, 1.883, 0.035], [0.025, 1.887, 0.021], [0.094, 1.849, 0.004]], 0.023, materials.hairLight, 9);
tube("Crown contour", [[-0.081, 1.837, 0.069], [-0.032, 1.865, 0.085], [0.037, 1.87, 0.071], [0.085, 1.841, 0.04]], 0.009, materials.hair, 7);
tube("Side-part ridge", [[0.024, 1.88, 0.02], [0.043, 1.873, 0.054], [0.06, 1.858, 0.07]], 0.003, materials.hairLight, 5);
for (const side of [-1, 1]) {
  const label = side < 0 ? "Left" : "Right";
  tube(`${label} temple lock`, [[side * 0.096, 1.822, 0.04], [side * 0.112, 1.78, 0.045], [side * 0.106, 1.735, 0.035]], 0.012, materials.hair, 7);
}

// A quiet, upright pose with a small shoulder and gaze asymmetry.
character.rotation.y = -0.025;
character.position.y = 0;

const exporter = new GLTFExporter();
const result = await exporter.parseAsync(character, { binary: true });
await writeFile(modelPath, Buffer.from(result), { flag: "wx" });
console.log("Generated original Dev Ahuja character GLB.");
