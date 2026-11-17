import { artworks as samples, studentLabel, type Artwork as StudentArtwork } from "../exhibition/ArtworkData";
export type Point3 = [number, number, number];
export interface Artwork extends StudentArtwork {
  position: Point3;
  rotation: number;
  accent: string;
  description: string;
  english: string;
  medium: string;
}
export const GALLERY_RADIUS = 7.5;
export const ARTWORK_RADIUS = 7.22;
export const galleryAngles = samples.map((_, index) => -Math.PI / 3 + index * Math.PI * 2 / samples.length);
export const artworks: Artwork[] = samples.map((sample, index) => ({
  ...sample,
  position: [Math.sin(galleryAngles[index]) * ARTWORK_RADIUS, 2.9, -Math.cos(galleryAngles[index]) * ARTWORK_RADIUS],
  rotation: -galleryAngles[index],
  accent: sample.backgroundColor,
  description: studentLabel(sample),
  english: "",
  medium: "어린이 드로잉",
}));
export const TIMING = { intro: 3, move: 3, captionIn: .8, hold: 7, captionOut: .6 } as const;
export const ARTWORK_PERIOD = TIMING.captionIn + TIMING.hold + TIMING.captionOut + TIMING.move;
export const LOOP_START = TIMING.intro + TIMING.move;
export const TOUR_DURATION = ARTWORK_PERIOD * artworks.length;
export function artworkSize(artwork: Artwork) {
  const ratio = artwork.imageWidth / artwork.imageHeight;
  const height = Math.min(2.8, 3.4 / ratio);
  return { width: height * ratio, height };
}
