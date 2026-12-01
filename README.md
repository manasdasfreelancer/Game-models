# Forma — 3D Character Studio

A responsive, static-hostable character gallery and interactive GLB/GLTF viewer. The repository originally contained no model assets; the included **Wayfinder** is an original, low-poly demonstration character generated from Three.js geometry. Its thumbnail is an illustration; the viewer loads the separate GLB model.

## Run locally

```bash
npm install
npm run dev
```

Vite prints a local URL (normally `http://localhost:5173`). Create a production bundle with `npm run build`; preview it with `npm run preview`.

To open the development server from an Android phone on the same Wi-Fi network, run:

```bash
npm run dev -- --host 0.0.0.0
```

Open `http://<computer-LAN-IP>:5173` in Android Chrome. Allow the device to reach the computer through its local firewall. No app installation or filesystem permission is needed.

## Architecture

- **React + TypeScript + Vite** provide the client application and production build.
- **Three.js, React Three Fiber, and Drei** load and render only the selected GLB/GLTF model.
- `scripts/build-character-index.mjs` discovers registered character folders and validates metadata and model paths. It writes the generated `src/data/characters.json` registry before development and production builds.
- Character assets stay in `public/models/characters/<id>/` and are served as static public files. Browser filesystem access is not used.
- `src/components/CharacterViewer.tsx` contains the on-demand viewer, progress feedback, error boundary, orbit controls, lighting, wireframe, grid, fullscreen, and lightweight rendering options.

```text
public/
  models/
    characters/
      wayfinder-01/
        metadata.json
        model.glb
        thumbnail.svg
scripts/
  build-character-index.mjs
  create-sample-character.mjs
src/
  components/
  data/                   # Generated character index
  App.tsx
```

## Add a character

1. Make a folder named for a unique ID under `public/models/characters/`, for example `public/models/characters/stone-guard/`.
2. Put the `.glb` or `.gltf` model and optional thumbnail inside it. Keep referenced glTF textures alongside the model, retaining the relative paths used by the glTF file.
3. Add `metadata.json`:

   ```json
   {
     "id": "stone-guard",
     "name": "Stone Guard",
     "description": "A short, factual description of the asset.",
     "category": "Characters",
     "modelPath": "/models/characters/stone-guard/model.glb",
     "thumbnailPath": "/models/characters/stone-guard/thumbnail.webp",
     "polyCount": 18000,
     "textureResolution": "2048x2048",
     "animationList": ["Idle", "Walk"],
     "createdAt": "2026-12-01",
     "tags": ["guardian", "stone"]
   }
   ```

   `id`, `name`, and `modelPath` are required. The `id` must match the folder name. `thumbnailPath`, description, category, polygon count, texture resolution, animation list, date, and tags are optional. Omit unavailable facts rather than estimating them. Supported viewer formats are **GLB** and **GLTF**; GLTF texture dependencies must also be present. The indexer infers the model format and measured file size from the actual file.

4. Run `npm run index:characters` to validate and rebuild the registry. Restart the dev server if it is already running. `npm run build` rebuilds it automatically.

Invalid metadata, unsupported extensions, missing models, and missing declared thumbnails fail indexing with a path-specific error. Folder entries without `metadata.json` are ignored, so template or pipeline files can coexist without being registered. The indexer is the registration step for future import/thumbnail/metadata automation; AI model generation is not implemented.

To regenerate the included sample, run `npm run generate:sample`; this command refuses to overwrite an existing `wayfinder-01/model.glb`. The original sample model and every subsequently added asset should be treated as source assets.

## Deployment

The Vite configuration uses relative asset URLs (`base: "./"`), so built model files work at a domain root or a project subpath. Build with:

```bash
npm ci
npm run build
```

Deploy the contents of `dist/` as static files:

- **GitHub Pages:** configure Pages to deploy the `dist` artifact from a GitHub Actions workflow. The relative base supports repository subpaths.
- **Cloudflare Pages:** set the build command to `npm run build` and the output directory to `dist`.

No server runtime or localhost URL is required after deployment. Keep model and texture sizes suitable for mobile bandwidth; each card uses a thumbnail and models load only after a character is opened.

## Android and performance

The gallery and viewer adapt to narrow screens and touch input. OrbitControls supports one-finger orbit, pinch zoom, and two-finger pan. On narrow screens or with reduced motion enabled, lightweight rendering starts enabled; the **Lite** control can also toggle reduced pixel ratio and antialiasing. A loading indicator reports model transfer progress, and load/render errors appear in the viewer with a retry action. Large models may exceed device memory or GPU limits; optimize geometry and textures before registering them. No model previews are rendered in the gallery, so browsing does not load all model files.

FBX, OBJ, and STL are not loaded by the browser viewer. Add them through a future conversion/validation pipeline that emits GLB/GLTF and matching metadata.