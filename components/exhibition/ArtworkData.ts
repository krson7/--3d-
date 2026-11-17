export type FrameStyle = "paper" | "pastel" | "tape" | "rounded";

export interface Artwork {
  id: string;
  title: string;
  studentName: string;
  grade: number;
  classNumber: number;
  image: string;
  backgroundColor: string;
  /** Every bundled illustration and student identity is explicitly a sample. */
  isSample: boolean;
  imageWidth: number;
  imageHeight: number;
  x: number;
  y: number;
  width: number;
  rotation: number;
  frame: FrameStyle;
}

export const SCHOOL_NAME = "이리북초등학교";
export const EXHIBITION_TITLE = "우리들의 작은 미술관";

export const PALETTE = {
  blue: "#A8D8FF", yellow: "#FFE680", coral: "#FF9EAA", green: "#B8E6A0",
  lavender: "#CDB4F6", orange: "#FFBD80", paper: "#FFFDF5",
} as const;

// The names below are the fictional examples supplied in the brief, not actual
// enrolled students. Replace them only with information authorized for display.
const sampleStudent = (index: number) => ({
  studentName: index % 2 ? "춘향이" : "홍길동",
  grade: 1,
  classNumber: 1,
  isSample: true,
});

export const artworks: Artwork[] = [
  { id: "school", title: "우리 학교 운동장", image: "/artworks/playground.webp", ...sampleStudent(0),
    backgroundColor: PALETTE.blue, imageWidth: 1000, imageHeight: 760,
    x: -720, y: -470, width: 560, rotation: -3.5, frame: "paper" },
  { id: "family", title: "행복한 우리 가족", image: "/artworks/family.webp", ...sampleStudent(1),
    backgroundColor: PALETTE.coral, imageWidth: 900, imageHeight: 900,
    x: 180, y: -960, width: 500, rotation: 2.7, frame: "pastel" },
  { id: "animals", title: "내가 좋아하는 동물", image: "/artworks/animals.webp", ...sampleStudent(2),
    backgroundColor: PALETTE.yellow, imageWidth: 760, imageHeight: 1000,
    x: 1050, y: -480, width: 450, rotation: -2, frame: "tape" },
  { id: "forest", title: "초록빛 학교 숲길", image: "/artworks/forest.webp", ...sampleStudent(3),
    backgroundColor: PALETTE.green, imageWidth: 1000, imageHeight: 760,
    x: 1470, y: 420, width: 610, rotation: 3, frame: "pastel" },
  { id: "dream", title: "상상 속의 세상", image: "/artworks/dream.webp", ...sampleStudent(4),
    backgroundColor: PALETTE.lavender, imageWidth: 760, imageHeight: 1000,
    x: 900, y: 1310, width: 480, rotation: -3, frame: "rounded" },
  { id: "choir", title: "우리들의 합창", image: "/artworks/choir.webp", ...sampleStudent(5),
    backgroundColor: PALETTE.blue, imageWidth: 1000, imageHeight: 760,
    x: -20, y: 1550, width: 600, rotation: 2.4, frame: "paper" },
  { id: "library", title: "책 속의 모험", image: "/artworks/library.webp", ...sampleStudent(6),
    backgroundColor: PALETTE.yellow, imageWidth: 1000, imageHeight: 760,
    x: -1040, y: 1160, width: 560, rotation: -2, frame: "pastel" },
  { id: "stage", title: "별빛마루의 추억", image: "/artworks/stage.webp", ...sampleStudent(7),
    backgroundColor: PALETTE.coral, imageWidth: 1000, imageHeight: 760,
    x: -1580, y: 400, width: 500, rotation: 2, frame: "tape" },
  { id: "neighborhood", title: "우리 동네 무지개", image: "/artworks/neighborhood.webp", ...sampleStudent(8),
    backgroundColor: PALETTE.orange, imageWidth: 1200, imageHeight: 760,
    x: -1480, y: -550, width: 620, rotation: -4.3, frame: "pastel" },
  { id: "classroom", title: "친구들과 함께", image: "/artworks/classroom.webp", ...sampleStudent(9),
    backgroundColor: PALETTE.blue, imageWidth: 1000, imageHeight: 760,
    x: -820, y: -1330, width: 560, rotation: 2, frame: "rounded" },
];

export function studentLabel(artwork: Artwork) {
  return `${SCHOOL_NAME} ${artwork.grade}학년 ${artwork.classNumber}반 ${artwork.studentName}${artwork.isSample ? " (예시)" : ""}`;
}
