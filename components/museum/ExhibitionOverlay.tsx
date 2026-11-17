import { artworks } from "./ArtworkData";

export default function ExhibitionOverlay({ index }: { index: number }) {
  const artwork = artworks[index];
  return <div className={`artwork-overlay ${artwork ? "is-visible" : ""}`} aria-live="polite" aria-atomic="true">
    {artwork && <div key={artwork.id} className="artwork-caption">
      <div className="artwork-index"><span>{artwork.id}</span><i />06</div>
      <h2>{artwork.title}</h2>
      <p>“{artwork.description}”</p>
    </div>}
  </div>;
}
