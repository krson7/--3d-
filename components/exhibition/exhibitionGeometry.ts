import { artworks, type Artwork } from "./ArtworkData";

export const TIMING = {
  intro: 3,
  move: 3,
  captionIn: .8,
  hold: 7,
  captionOut: .6,
} as const;

export const FRAME_PADDING = 18;
export const ARTWORK_PERIOD = TIMING.captionIn + TIMING.hold + TIMING.captionOut + TIMING.move;
export const LOOP_DURATION = ARTWORK_PERIOD * artworks.length;
export const LOOP_START = TIMING.intro + TIMING.move;

export interface CameraPose { x: number; y: number; scale: number; anchor: number }
export interface Viewport { width: number; height: number }
export interface ExhibitionPhase { kind: "intro" | "moving" | "viewing"; index: number }

export function artworkHeight(artwork: Artwork) {
  return artwork.width * artwork.imageHeight / artwork.imageWidth;
}

export function overviewPose(viewport: Viewport): CameraPose {
  return { x: 0, y: 0, scale: Math.min(viewport.width / 2700, viewport.height / 1700), anchor: .5 };
}

export function focusPose(artwork: Artwork, viewport: Viewport): CameraPose {
  const width = artwork.width + FRAME_PADDING * 2;
  const height = artworkHeight(artwork) + FRAME_PADDING * 2;
  return {
    x: artwork.x,
    y: artwork.y,
    scale: Math.min(viewport.width * .84 / width, viewport.height * .73 / height),
    anchor: .435,
  };
}

/** Two cubic control points create a gentle bow between any two artworks. */
export function travelPath(from: CameraPose, to: CameraPose) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const bend = Math.min(160, length * .12);
  const ox = -dy / length * bend, oy = dx / length * bend;
  return [
    { x: from.x, y: from.y },
    { x: from.x + dx / 3 + ox, y: from.y + dy / 3 + oy },
    { x: from.x + dx * 2 / 3 + ox, y: from.y + dy * 2 / 3 + oy },
    { x: to.x, y: to.y },
  ];
}

export function phaseAtTime(time: number): ExhibitionPhase {
  if (time < TIMING.intro) return { kind: "intro", index: -1 };
  if (time < LOOP_START) return { kind: "moving", index: 0 };
  const loopTime = ((time - LOOP_START) % LOOP_DURATION + LOOP_DURATION) % LOOP_DURATION;
  const index = Math.min(artworks.length - 1, Math.floor(loopTime / ARTWORK_PERIOD));
  const localTime = loopTime - index * ARTWORK_PERIOD;
  return localTime < ARTWORK_PERIOD - TIMING.move
    ? { kind: "viewing", index }
    : { kind: "moving", index: (index + 1) % artworks.length };
}
