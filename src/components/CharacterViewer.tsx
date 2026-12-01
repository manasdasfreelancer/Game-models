import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Bounds, Html, OrbitControls, useGLTF, useProgress } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Mesh, type Material, type Object3D } from "three";
import {
  ArrowLeft,
  Check,
  Expand,
  Grid2X2,
  LoaderCircle,
  Maximize2,
  RotateCcw,
  RotateCw,
  Sun,
  TriangleAlert,
  Zap,
} from "lucide-react";
import CharacterCard, { formatBytes } from "./CharacterCard";
import ModelErrorBoundary from "./ModelErrorBoundary";
import type { Character } from "../types";
import { assetUrl } from "../utils/assets";

type Lighting = "studio" | "neutral" | "dramatic";

interface Props {
  character: Character;
  onBack: () => void;
}

function LoadedModel({ path, wireframe }: { path: string; wireframe: boolean }) {
  const { scene } = useGLTF(path);
  const model = useMemo(() => {
    const clone = scene.clone(true);
    const copiedMaterials: Material[] = [];
    clone.traverse((object: Object3D) => {
      if (!(object instanceof Mesh)) return;
      const mesh = object;
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map((material) => {
          const copy = material.clone();
          copiedMaterials.push(copy);
          return copy;
        })
        : (() => {
          const copy = mesh.material.clone();
          copiedMaterials.push(copy);
          return copy;
        })();
    });
    return { clone, copiedMaterials };
  }, [scene]);

  useEffect(() => () => model.copiedMaterials.forEach((material) => material.dispose()), [model]);

  useEffect(() => {
    model.clone.traverse((object: Object3D) => {
      if (!(object instanceof Mesh)) return;
      const mesh = object;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => {
        if ("wireframe" in material) material.wireframe = wireframe;
      });
    });
  }, [model, wireframe]);

  return (
    <Bounds fit clip observe margin={1.35}>
      <primitive object={model.clone} />
    </Bounds>
  );
}

function LoadingModel() {
  return (
    <Html center>
      <span className="canvas-loading" aria-label="Loading model"><LoaderCircle size={28} /></span>
    </Html>
  );
}

function ModelFailure({ error, retry, inCanvas = false }: { error: Error; retry: () => void; inCanvas?: boolean }) {
  return (
    <div className={`model-failure${inCanvas ? " model-failure--canvas" : ""}`} role="alert">
      <span className="failure-icon"><TriangleAlert size={20} /></span>
      <h3>Model couldn’t be loaded</h3>
      <p>{error.message || "The model file is missing, unsupported, or too large for this device."}</p>
      <button className="button button--gold button--small" type="button" onClick={retry}>Try again</button>
    </div>
  );
}

function LoadingStatus() {
  const { active, progress } = useProgress();
  if (!active) return null;
  return (
    <div className="loading-status" role="status" aria-live="polite">
      <LoaderCircle size={15} /> Loading model <span>{Math.round(progress)}%</span>
    </div>
  );
}

function ModelDetails({ character }: { character: Character }) {
  const createdDate = character.createdAt && !Number.isNaN(Date.parse(character.createdAt))
    ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(character.createdAt))
    : "Not provided";

  return (
    <section className="detail-panel" aria-labelledby="details-title">
      <div className="section-title section-title--compact">
        <div><p className="eyebrow">Asset profile</p><h2 id="details-title">Character details</h2></div>
        <span className="availability"><i /> Registered</span>
      </div>
      <p className="detail-description">{character.description || "No description provided."}</p>
      <dl className="detail-grid">
        <div><dt>Character ID</dt><dd>{character.id}</dd></div>
        <div><dt>Category</dt><dd>{character.category}</dd></div>
        <div><dt>Model format</dt><dd>{character.modelFormat}</dd></div>
        <div><dt>File size</dt><dd>{formatBytes(character.modelSizeBytes)}</dd></div>
        <div><dt>Polygon count</dt><dd>{character.polyCount?.toLocaleString() ?? "Not provided"}</dd></div>
        <div><dt>Texture resolution</dt><dd>{character.textureResolution ?? "Not provided"}</dd></div>
        <div><dt>Animations</dt><dd>{character.animationList.length ? character.animationList.join(", ") : "None registered"}</dd></div>
        <div><dt>Added</dt><dd>{createdDate}</dd></div>
      </dl>
      {character.tags.length > 0 && (
        <div className="tag-row" aria-label="Tags">
          {character.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}
        </div>
      )}
    </section>
  );
}

export default function CharacterViewer({ character, onBack }: Props) {
  const [autoRotate, setAutoRotate] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [lightweight, setLightweight] = useState(() => (
    window.matchMedia("(max-width: 700px)").matches
    || window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ));
  const [lighting, setLighting] = useState<Lighting>("studio");
  const [fullscreenError, setFullscreenError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const controls = useRef<OrbitControlsImpl>(null);
  const viewerRef = useRef<HTMLDivElement>(null);
  const { active } = useProgress();
  const modelUrl = assetUrl(character.modelPath);

  useEffect(() => {
    setAutoRotate(false);
    setWireframe(false);
    setAttempt(0);
  }, [character.id]);

  const retryModel = (retry: () => void) => {
    useGLTF.clear(modelUrl);
    retry();
    setAttempt((value) => value + 1);
  };
  const resetCamera = () => controls.current?.reset();

  const toggleFullscreen = async () => {
    setFullscreenError("");
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await viewerRef.current?.requestFullscreen();
    } catch (error) {
      setFullscreenError(error instanceof Error ? error.message : "Fullscreen is not available in this browser.");
    }
  };

  const lightSettings = {
    studio: { ambient: 1.05, key: 2.7, fill: 1.1 },
    neutral: { ambient: 1.5, key: 1.6, fill: 0.7 },
    dramatic: { ambient: 0.45, key: 3.6, fill: 0.25 },
  }[lighting];

  return (
    <main className="viewer-page">
      <header className="viewer-topbar">
        <button className="back-button" type="button" onClick={onBack}><ArrowLeft size={17} /> Gallery</button>
        <div className="viewer-heading"><span className="eyebrow">Character viewer</span><h1>{character.name}</h1></div>
        <span className="viewer-id">{character.id}</span>
      </header>

      <div className="viewer-layout">
        <section className="viewer-workspace" aria-label={`${character.name} 3D model viewer`}>
          <div className="viewer-toolbar">
            <div className="tool-group">
              <button className={`tool-button ${autoRotate ? "is-active" : ""}`} type="button" aria-pressed={autoRotate} onClick={() => setAutoRotate((value) => !value)} title="Toggle automatic rotation">
                <RotateCw size={16} /><span>Auto rotate</span>
              </button>
              <button className={`tool-button ${wireframe ? "is-active" : ""}`} type="button" aria-pressed={wireframe} onClick={() => setWireframe((value) => !value)} title="Toggle wireframe">
                <Expand size={16} /><span>Wireframe</span>
              </button>
              <button className={`tool-button ${showGrid ? "is-active" : ""}`} type="button" aria-pressed={showGrid} onClick={() => setShowGrid((value) => !value)} title="Toggle grid and ground">
                <Grid2X2 size={16} /><span>Grid</span>
              </button>
            </div>
            <div className="tool-group tool-group--right">
              <label className="lighting-select"><Sun size={15} />
                <span className="sr-only">Lighting preset</span>
                <select value={lighting} onChange={(event) => setLighting(event.target.value as Lighting)}>
                  <option value="studio">Studio light</option>
                  <option value="neutral">Neutral light</option>
                  <option value="dramatic">Dramatic light</option>
                </select>
              </label>
              <button className={`tool-button lightweight-toggle ${lightweight ? "is-active" : ""}`} type="button" aria-pressed={lightweight} onClick={() => setLightweight((value) => !value)} title="Reduce rendering quality to improve performance">
                <Zap size={15} /><span>Lite</span>
              </button>
              <button className="icon-button" type="button" onClick={resetCamera} aria-label="Reset camera" title="Reset camera"><RotateCcw size={16} /></button>
              <button className="icon-button" type="button" onClick={toggleFullscreen} aria-label="Toggle fullscreen" title="Toggle fullscreen"><Maximize2 size={16} /></button>
            </div>
          </div>

          <div className="viewer-canvas" ref={viewerRef}>
            <ModelErrorBoundary
              key={`${character.id}-${attempt}`}
              fallback={(error, retry) => <ModelFailure error={error} retry={() => retryModel(retry)} />}
            >
              <Canvas
                camera={{ position: [3.4, 2.5, 4.6], fov: 38, near: 0.1, far: 100 }}
                dpr={lightweight ? [0.7, 1] : [1, 1.5]}
                gl={{ antialias: !lightweight, alpha: false, powerPreference: "low-power" }}
                shadows={!lightweight}
                onCreated={({ gl }) => gl.setClearColor("#171916")}
              >
                <color attach="background" args={["#171916"]} />
                <ambientLight intensity={lightSettings.ambient} />
                <directionalLight position={[4, 7, 5]} intensity={lightSettings.key} />
                <directionalLight position={[-4, 2, -3]} intensity={lightSettings.fill} color="#c6d0d1" />
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.025, 0]} receiveShadow>
                  <planeGeometry args={[200, 200]} />
                  <meshStandardMaterial color="#1b1d19" roughness={1} />
                </mesh>
                <ModelErrorBoundary
                  key={`model-${character.id}-${attempt}`}
                  fallback={(error, retry) => (
                    <Html center>
                      <ModelFailure error={error} retry={() => retryModel(retry)} inCanvas />
                    </Html>
                  )}
                >
                  <Suspense fallback={<LoadingModel />}>
                    <LoadedModel path={modelUrl} wireframe={wireframe} />
                  </Suspense>
                </ModelErrorBoundary>
                {showGrid && <gridHelper args={[12, 24, "#746044", "#353832"]} position={[0, -0.015, 0]} />}
                <OrbitControls
                  ref={controls}
                  makeDefault
                  enableDamping
                  dampingFactor={0.08}
                  enablePan
                  minDistance={1.1}
                  maxDistance={18}
                  autoRotate={autoRotate}
                  autoRotateSpeed={1.5}
                />
              </Canvas>
            </ModelErrorBoundary>
            <LoadingStatus />
            <div className="canvas-hint"><span>Drag to orbit</span><i /> Scroll or pinch to zoom <i /> Two-finger pan</div>
          </div>
          {fullscreenError && <p className="inline-error" role="alert">{fullscreenError}</p>}
        </section>
        <aside className="viewer-sidebar"><ModelDetails character={character} /></aside>
      </div>
      <footer className="viewer-footer"><Check size={14} /> {character.modelFormat} asset <span>·</span> Touch and mouse controls enabled</footer>
    </main>
  );
}
