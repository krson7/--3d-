/** Dimensions (metres), artwork list and placement maths for the ring gallery. */

export const SCHOOL = "익산시 이리북초등학교";
export const MUSEUM = "디지털 미술관";

export const OUTER_R = 12;
export const INNER_R = 7.2;
export const WALL_H = 4.4;
export const WALK_R = 9.5;
export const EYE_Y = 1.56;
export const ART_Y = 1.7;

export interface Artwork {
  id: string;
  title: string;
  student: string;
  className: string;
  image: string;
  /** width / height of the picture */
  ratio: number;
}

// The student names are the fictional samples from the brief, not enrolled
// students. Replace them only with information cleared for display.
const sample = (index: number) => ({ student: index % 2 ? "춘향이" : "홍길동", className: "1학년 1반" });

export const ARTWORKS: Artwork[] = [
  { id: "playground", title: "우리 학교 운동장", ratio: 1000 / 760 },
  { id: "family", title: "행복한 우리 가족", ratio: 1 },
  { id: "animals", title: "내가 좋아하는 동물", ratio: 760 / 1000 },
  { id: "forest", title: "초록빛 학교 숲길", ratio: 1000 / 760 },
  { id: "dream", title: "상상 속의 세상", ratio: 760 / 1000 },
  { id: "choir", title: "우리들의 합창", ratio: 1000 / 760 },
  { id: "library", title: "책 속의 모험", ratio: 1000 / 760 },
  { id: "stage", title: "별빛마루의 추억", ratio: 1000 / 760 },
  { id: "neighborhood", title: "우리 동네 무지개", ratio: 1200 / 760 },
  { id: "classroom", title: "친구들과 함께", ratio: 1000 / 760 },
].map((art, index) => ({ ...art, ...sample(index), image: `/artworks/${art.id}.webp` }));

export const COUNT = ARTWORKS.length;
/** Angle between neighbouring artworks. */
export const SLOT = (Math.PI * 2) / COUNT;

/** Centre angle of an artwork. Slots may run past COUNT; they wrap. */
export const slotAngle = (slot: number) => (slot + 0.5) * SLOT;
export const wrapIndex = (slot: number) => ((slot % COUNT) + COUNT) % COUNT;

/** Point on a circle of the given radius. Angle 0 faces +z and grows clockwise from above. */
export const polar = (radius: number, angle: number, y = 0): [number, number, number] =>
  [radius * Math.sin(angle), y, radius * Math.cos(angle)];

// Frame build-up around the picture.
export const MAT = 0.13;
export const MOULDING = 0.055;
export const FRAME_DEPTH = 0.075;

/** Picture size: every piece gets the same wall area whatever its proportions. */
export function pictureSize(ratio: number) {
  const height = Math.sqrt(2.4 / ratio);
  return { width: height * ratio, height };
}

export function frameSize(ratio: number) {
  const { width, height } = pictureSize(ratio);
  const border = 2 * (MAT + MOULDING);
  return { width: width + border, height: height + border };
}

/** Radius at which a flat frame of this width just touches the curved wall with its edges. */
export const hangRadius = (frameWidth: number) => Math.sqrt(OUTER_R ** 2 - (frameWidth / 2) ** 2) - 0.004;
