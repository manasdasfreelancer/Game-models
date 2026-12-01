import { lazy, Suspense, useMemo, useState } from "react";
import {
  Box,
  ChevronDown,
  CircleHelp,
  Clapperboard,
  Grid2X2,
  Layers3,
  LayoutList,
  LoaderCircle,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import characterIndex from "./data/characters.json";
import CharacterCard, { formatBytes, isRecentlyAdded } from "./components/CharacterCard";
import type { Character } from "./types";

const characters = characterIndex as Character[];
const CharacterViewer = lazy(() => import("./components/CharacterViewer"));

function StudioMark() {
  return <span className="studio-mark" aria-hidden="true"><span /><span /><span /><span /></span>;
}

export default function App() {
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [sort, setSort] = useState("recent");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [recentOnly, setRecentOnly] = useState(false);

  const categories = useMemo(
    () => [...new Set(characters.map((character) => character.category))].sort(),
    [],
  );
  const filteredCharacters = useMemo(() => {
    const query = search.trim().toLowerCase();
    return characters
      .filter((character) => category === "All categories" || character.category === category)
      .filter((character) => !recentOnly || isRecentlyAdded(character.createdAt))
      .filter((character) => !query || [
        character.name,
        character.id,
        character.category,
        character.description,
        ...character.tags,
      ].some((value) => value.toLowerCase().includes(query)))
      .sort((a, b) => {
        if (sort === "name") return a.name.localeCompare(b.name);
        if (sort === "size") return b.modelSizeBytes - a.modelSizeBytes;
        return (b.createdAt ?? "").localeCompare(a.createdAt ?? "") || a.name.localeCompare(b.name);
      });
  }, [category, recentOnly, search, sort]);

  const animationCount = characters.reduce((total, character) => total + character.animationList.length, 0);
  const storageBytes = characters.reduce((total, character) => total + character.modelSizeBytes, 0);

  if (selectedCharacter) {
    return (
      <Suspense fallback={<div className="viewer-loading-page" role="status"><LoaderCircle size={23} /> Preparing 3D viewer…</div>}>
        <CharacterViewer character={selectedCharacter} onBack={() => setSelectedCharacter(null)} />
      </Suspense>
    );
  }

  return (
    <main className="studio-shell">
      <aside className="rail">
        <a className="brand-lockup" href="./" aria-label="Forma Character Studio home">
          <StudioMark />
          <span className="brand-name">FORMA<span>STUDIO</span></span>
        </a>
        <div className="rail-divider" />
        <nav className="rail-nav" aria-label="Main navigation">
          <a className="rail-link rail-link--active" href="#gallery" aria-current="page"><Grid2X2 size={18} /><span>Characters</span></a>
          <a className="rail-link" href="#workflow"><Layers3 size={18} /><span>Adding assets</span></a>
        </nav>
        <div className="rail-bottom">
          <a className="rail-link" href="#workflow"><CircleHelp size={18} /><span>Workflow guide</span></a>
          <div className="rail-version"><span className="status-light" /> LOCAL LIBRARY <span>v0.1</span></div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumbs"><span>WORKSPACE</span><i>/</i><strong>Character gallery</strong></div>
          <div className="topbar-right"><span className="online-indicator"><i /> Asset index synced</span><span className="topbar-divider" /><span className="avatar">FS</span></div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow eyebrow--gold">ASSET WORKSPACE <span>•</span> 01</p>
              <h1>Character <em>gallery</em></h1>
              <p className="welcome-copy">A considered home for every character in your world.</p>
            </div>
            <a className="button button--outline" href="#add-character"><Plus size={16} /> Add character</a>
          </section>

          <section className="metrics" aria-label="Library statistics">
            <article className="metric-card">
              <div className="metric-top"><span>CHARACTERS</span><span className="metric-icon"><Box size={16} /></span></div>
              <strong>{characters.length.toString().padStart(2, "0")}</strong><small>Registered assets</small>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span>3D MODELS</span><span className="metric-icon"><Layers3 size={16} /></span></div>
              <strong>{characters.filter((character) => character.modelPath).length.toString().padStart(2, "0")}</strong><small>GLB · GLTF</small>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span>ANIMATIONS</span><span className="metric-icon"><Clapperboard size={16} /></span></div>
              <strong>{animationCount.toString().padStart(2, "0")}</strong><small>Registered clips</small>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span>ASSET STORAGE</span><span className="metric-icon"><SlidersHorizontal size={16} /></span></div>
              <strong className="metric-storage">{formatBytes(storageBytes)}</strong><small>Model files indexed</small>
            </article>
          </section>

          <section className="gallery-section" id="gallery">
            <div className="section-title">
              <div><p className="eyebrow">THE COLLECTION</p><h2>Characters <span>{characters.length.toString().padStart(2, "0")}</span></h2></div>
              <div className="collection-note"><Sparkles size={14} /><span>Recently added</span><strong>{characters.filter((character) => isRecentlyAdded(character.createdAt)).length.toString().padStart(2, "0")}</strong></div>
            </div>

            <div className="gallery-toolbar">
              <label className="search-field">
                <Search size={16} />
                <span className="sr-only">Search characters</span>
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search characters, IDs, tags..." />
                {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search">×</button>}
              </label>
              <div className="filter-controls">
                <label className="select-control">
                  <span className="sr-only">Filter by category</span>
                  <select value={category} onChange={(event) => setCategory(event.target.value)}>
                    <option>All categories</option>
                    {categories.map((name) => <option key={name}>{name}</option>)}
                  </select>
                  <ChevronDown size={14} />
                </label>
                <label className="select-control select-control--sort">
                  <span className="sr-only">Sort characters</span>
                  <select value={sort} onChange={(event) => setSort(event.target.value)}>
                    <option value="recent">Recently added</option>
                    <option value="name">Name A–Z</option>
                    <option value="size">Largest file</option>
                  </select>
                  <ChevronDown size={14} />
                </label>
                <button className={`filter-button ${recentOnly ? "is-active" : ""}`} type="button" aria-pressed={recentOnly} onClick={() => setRecentOnly((value) => !value)}><Sparkles size={15} /><span>Recent</span></button>
                <div className="view-switch" role="group" aria-label="Gallery layout">
                  <button type="button" aria-label="Grid view" aria-pressed={view === "grid"} className={view === "grid" ? "is-active" : ""} onClick={() => setView("grid")}><Grid2X2 size={16} /></button>
                  <button type="button" aria-label="List view" aria-pressed={view === "list"} className={view === "list" ? "is-active" : ""} onClick={() => setView("list")}><LayoutList size={17} /></button>
                </div>
              </div>
            </div>

            {filteredCharacters.length > 0 ? (
              <div className={`character-grid ${view === "list" ? "character-grid--list" : ""}`}>
                {filteredCharacters.map((character) => (
                  <CharacterCard key={character.id} character={character} layout={view} onOpen={setSelectedCharacter} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-mark"><Box size={29} strokeWidth={1.2} /></div>
                <p className="eyebrow">{characters.length === 0 ? "A NEW CANVAS" : "NO MATCHES"}</p>
                <h3>{characters.length === 0 ? "Your character library is ready." : "No characters found."}</h3>
                <p>{characters.length === 0
                  ? "Add a GLB or GLTF character to the registry to see it appear here. Your original assets stay right where they are."
                  : "Try another search or clear the current filters."}</p>
                {characters.length === 0 && <a className="text-link" href="#workflow">See how to add a character <span>↗</span></a>}
                {characters.length > 0 && <button className="text-link" type="button" onClick={() => { setSearch(""); setCategory("All categories"); setRecentOnly(false); }}>Clear filters <span>↗</span></button>}
              </div>
            )}
            <div className="gallery-endnote"><span /> Showing {filteredCharacters.length} of {characters.length} registered assets <span /></div>
          </section>

          <section className="workflow-banner" id="workflow">
            <div className="workflow-icon"><Plus size={18} /></div>
            <div><p className="eyebrow">GROW YOUR COLLECTION</p><h3>New character, same workflow.</h3><p>Drop a model and metadata into the character folder, then rebuild the index.</p></div>
            <a href="#add-character" className="button button--subtle">View workflow <span>↗</span></a>
          </section>
          <section className="add-character-guide" id="add-character">
            <p className="eyebrow">REGISTER AN ASSET</p>
            <h2>One folder. One metadata file.</h2>
            <p>Create <code>public/models/characters/&lt;id&gt;/</code>, put the model and optional thumbnail inside, then add a <code>metadata.json</code> with its ID, name, category, and model path.</p>
            <p>Run <code>npm run index:characters</code> to validate the folder and rebuild the gallery registry. Only GLB and GLTF models are currently supported.</p>
          </section>
          <footer className="page-footer"><span>FORMA STUDIO <i>·</i> CHARACTER ASSET WORKSPACE</span><span>GLB / GLTF <i>·</i> BUILT FOR THE WEB</span></footer>
        </div>
      </div>
    </main>
  );
}
