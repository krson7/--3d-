import { type RefObject } from "react";
import { artworks, studentLabel } from "./ArtworkData";

export default function StudentCaption({ index, captionRef }: {
  index: number;
  captionRef: RefObject<HTMLDivElement | null>;
}) {
  const artwork = artworks[index];
  return <div ref={captionRef} className="student-caption" aria-live="polite" aria-atomic="true">
    {artwork && <p>{studentLabel(artwork)}</p>}
  </div>;
}
