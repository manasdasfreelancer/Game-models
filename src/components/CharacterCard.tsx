import { ArrowUpRight, Box, Clock3, Layers3 } from "lucide-react";
import type { Character } from "../types";
import { assetUrl } from "../utils/assets";

interface Props {
  character: Character;
  layout: "grid" | "list";
  onOpen: (character: Character) => void;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[unitIndex]}`;
}

export function isRecentlyAdded(createdAt?: string): boolean {
  if (!createdAt) return false;
  const createdTime = Date.parse(createdAt);
  const age = Date.now() - createdTime;
  return Number.isFinite(createdTime) && age >= 0 && age <= 30 * 24 * 60 * 60 * 1000;
}

export default function CharacterCard({ character, layout, onOpen }: Props) {
  return (
    <article className={`character-card ${layout === "list" ? "character-card--list" : ""}`}>
      <button
        className="character-card__preview"
        type="button"
        onClick={() => onOpen(character)}
        aria-label={`Open ${character.name} in the 3D viewer`}
      >
        {character.thumbnailPath ? (
          <img src={assetUrl(character.thumbnailPath)} alt={`${character.name} character preview`} loading="lazy" />
        ) : (
          <span className="preview-placeholder" aria-hidden="true">
            <Box size={38} strokeWidth={1.2} />
            <span>Preview unavailable</span>
          </span>
        )}
        <span className="preview-format">{character.modelFormat}</span>
        <span className="preview-open"><ArrowUpRight size={17} /> View in 3D</span>
      </button>
      <div className="character-card__body">
        <div className="character-card__heading">
          <div>
            <p className="eyebrow">{character.category}</p>
            <h3>{character.name}</h3>
          </div>
          {isRecentlyAdded(character.createdAt) && (
            <span className="new-indicator"><Clock3 size={12} /> New</span>
          )}
        </div>
        <p className="character-id">ID <span>{character.id}</span></p>
        <div className="character-card__footer">
          <span><Layers3 size={14} /> {character.animationList.length ? `${character.animationList.length} animations` : "No animations"}</span>
          <span>{formatBytes(character.modelSizeBytes)}</span>
        </div>
      </div>
    </article>
  );
}
