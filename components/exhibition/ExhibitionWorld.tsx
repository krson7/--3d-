import Image from "next/image";
import { memo, type CSSProperties, type RefObject } from "react";
import { artworks, PALETTE } from "./ArtworkData";
import { artworkHeight, FRAME_PADDING } from "./exhibitionGeometry";

const decorations = [
  { x: -1190, y: -960, scale: 1.2, color: PALETTE.blue, shape: "cloud" },
  { x: 550, y: -520, scale: .7, color: PALETTE.yellow, shape: "star" },
  { x: 1450, y: -1100, scale: 1.1, color: PALETTE.coral, shape: "loop" },
  { x: 1930, y: 50, scale: 1.4, color: PALETTE.lavender, shape: "blob" },
  { x: 1300, y: 1040, scale: .7, color: PALETTE.orange, shape: "star" },
  { x: 350, y: 1080, scale: 1.1, color: PALETTE.green, shape: "loop" },
  { x: -620, y: 1590, scale: .8, color: PALETTE.coral, shape: "star" },
  { x: -1410, y: 920, scale: 1.4, color: PALETTE.blue, shape: "cloud" },
  { x: -1920, y: -100, scale: 1.3, color: PALETTE.yellow, shape: "blob" },
  { x: -330, y: -1090, scale: 1, color: PALETTE.lavender, shape: "loop" },
  { x: 40, y: 230, scale: .45, color: PALETTE.blue, shape: "star" },
  { x: -410, y: 540, scale: .65, color: PALETTE.orange, shape: "loop" },
];

function Doodle({ shape, color }: { shape: string; color: string }) {
  return <svg viewBox="0 0 220 180" fill="none" aria-hidden="true">
    {shape === "cloud" && <path d="M34 129C-5 113 9 66 43 65C44 9 122 1 138 55C192 31 221 84 196 111C219 144 163 158 132 147C102 165 62 152 34 129Z" fill={color} />}
    {shape === "star" && <path d="m106 12 23 57 62 4-48 40 16 58-53-33-53 32 17-59-48-39 62-4Z" stroke={color} strokeWidth="8" strokeLinejoin="round" />}
    {shape === "loop" && <path d="M17 130C59 17 184 9 184 78C184 133 72 147 59 90C51 54 113 35 154 52C198 72 205 129 190 162" stroke={color} strokeWidth="10" strokeLinecap="round" />}
    {shape === "blob" && <path d="M35 15C82-15 112 32 149 26C215 15 228 89 197 130C166 177 112 155 72 170C6 192-26 95 13 61C27 46 12 32 35 15Z" fill={color} />}
  </svg>;
}

function ExhibitionWorld({ worldRef, decorationRef }: {
  worldRef: RefObject<HTMLDivElement | null>;
  decorationRef: RefObject<HTMLDivElement | null>;
}) {
  return <>
    <div className="decoration-world" ref={decorationRef} aria-hidden="true">
      {decorations.map((decoration, i) => <div key={i} className="doodle"
        style={{ left: decoration.x, top: decoration.y, transform: `scale(${decoration.scale})` }}>
        <Doodle shape={decoration.shape} color={decoration.color} />
      </div>)}
    </div>
    <div className="gallery-world" ref={worldRef}>
      {artworks.map((artwork, i) => <figure key={artwork.id}
        data-artwork-id={artwork.id} data-sample={artwork.isSample}
        className={`artwork-card frame-${artwork.frame}`}
        style={{
          left: artwork.x - artwork.width / 2 - FRAME_PADDING,
          top: artwork.y - artworkHeight(artwork) / 2 - FRAME_PADDING,
          width: artwork.width + FRAME_PADDING * 2,
          height: artworkHeight(artwork) + FRAME_PADDING * 2,
          transform: `rotate(${artwork.rotation}deg)`,
          "--frame-color": artwork.backgroundColor,
        } as CSSProperties}>
        <div className="artwork-image">
          <Image src={artwork.image} width={artwork.imageWidth} height={artwork.imageHeight}
            alt={artwork.title} loading="eager" fetchPriority={i === 0 ? "high" : "auto"}
            unoptimized draggable={false} />
        </div>
      </figure>)}
    </div>
  </>;
}

export default memo(ExhibitionWorld);
