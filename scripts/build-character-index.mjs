import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const charactersRoot = path.join(root, "public", "models", "characters");
const outputPath = path.join(root, "src", "data", "characters.json");
const supportedFormats = new Set(["glb", "gltf"]);

function isSafeAssetPath(value) {
  return typeof value === "string"
    && value.startsWith("/models/characters/")
    && !value.includes("\\")
    && !value.split("/").includes("..");
}

await stat(charactersRoot).catch(async (error) => {
  if (error.code !== "ENOENT") throw error;
  await mkdir(charactersRoot, { recursive: true });
});
await mkdir(path.dirname(outputPath), { recursive: true });

const entries = await readdir(charactersRoot, { withFileTypes: true });
const characters = [];
const ids = new Set();

for (const entry of entries) {
  if (!entry.isDirectory()) continue;
  const folder = path.join(charactersRoot, entry.name);
  const metadataPath = path.join(folder, "metadata.json");
  let metadata;
  try {
    metadata = JSON.parse(await readFile(metadataPath, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") continue;
    throw new Error(`Could not read ${path.relative(root, metadataPath)}: ${error.message}`);
  }

  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    throw new Error(`${path.relative(root, metadataPath)} must contain a JSON object.`);
  }
  for (const field of ["id", "name", "modelPath"]) {
    if (typeof metadata[field] !== "string" || metadata[field].trim() === "") {
      throw new Error(`${path.relative(root, metadataPath)} requires a non-empty "${field}".`);
    }
  }
  if (metadata.id !== entry.name) {
    throw new Error(`Character id "${metadata.id}" must match its folder "${entry.name}".`);
  }
  if (ids.has(metadata.id)) throw new Error(`Duplicate character id "${metadata.id}".`);
  ids.add(metadata.id);
  if (!isSafeAssetPath(metadata.modelPath)) {
    throw new Error(`${metadata.id}: modelPath must be a safe /models/characters/ URL.`);
  }

  const modelRelativePath = metadata.modelPath.slice(1);
  const modelDiskPath = path.resolve(root, "public", modelRelativePath);
  if (!modelDiskPath.startsWith(`${folder}${path.sep}`)) {
    throw new Error(`${metadata.id}: modelPath must point inside its character folder.`);
  }
  const format = path.extname(modelDiskPath).slice(1).toLowerCase();
  if (!supportedFormats.has(format)) {
    throw new Error(`${metadata.id}: unsupported model format ".${format}". Use GLB or GLTF.`);
  }
  const modelStats = await stat(modelDiskPath).catch((error) => {
    if (error.code === "ENOENT") {
      throw new Error(`${metadata.id}: model file not found at ${metadata.modelPath}.`);
    }
    throw error;
  });
  if (!modelStats.isFile()) throw new Error(`${metadata.id}: modelPath does not point to a file.`);

  if (metadata.thumbnailPath !== undefined) {
    if (!isSafeAssetPath(metadata.thumbnailPath)) {
      throw new Error(`${metadata.id}: thumbnailPath must be a safe /models/characters/ URL.`);
    }
    const thumbnailPath = path.resolve(root, "public", metadata.thumbnailPath.slice(1));
    if (!thumbnailPath.startsWith(`${folder}${path.sep}`)) {
      throw new Error(`${metadata.id}: thumbnailPath must point inside its character folder.`);
    }
    await stat(thumbnailPath).catch((error) => {
      if (error.code === "ENOENT") {
        throw new Error(`${metadata.id}: thumbnail not found at ${metadata.thumbnailPath}.`);
      }
      throw error;
    });
  }

  if (metadata.animationList !== undefined
    && (!Array.isArray(metadata.animationList) || !metadata.animationList.every((item) => typeof item === "string"))) {
    throw new Error(`${metadata.id}: animationList must be an array of names.`);
  }

  characters.push({
    id: metadata.id,
    name: metadata.name,
    description: typeof metadata.description === "string" ? metadata.description : "",
    category: typeof metadata.category === "string" && metadata.category.trim() ? metadata.category : "Uncategorized",
    modelPath: metadata.modelPath,
    thumbnailPath: metadata.thumbnailPath,
    modelFormat: format.toUpperCase(),
    modelSizeBytes: modelStats.size,
    polyCount: Number.isFinite(metadata.polyCount) ? metadata.polyCount : undefined,
    textureResolution: typeof metadata.textureResolution === "string" ? metadata.textureResolution : undefined,
    animationList: metadata.animationList ?? [],
    createdAt: typeof metadata.createdAt === "string" ? metadata.createdAt : undefined,
    tags: Array.isArray(metadata.tags) && metadata.tags.every((tag) => typeof tag === "string") ? metadata.tags : [],
  });
}

characters.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "") || a.name.localeCompare(b.name));
await writeFile(outputPath, `${JSON.stringify(characters, null, 2)}\n`);
console.log(`Indexed ${characters.length} character${characters.length === 1 ? "" : "s"}.`);
