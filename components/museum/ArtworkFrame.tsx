import { useCallback } from "react";
import { useTexture } from "@react-three/drei";
import { SRGBColorSpace } from "three";
import { artworkSize, type Artwork } from "./ArtworkData";
import { useCanvasTexture } from "./ProceduralTextures";

export default function ArtworkFrame({ artwork }: { artwork: Artwork }) {
  const image = useTexture(artwork.image, texture => {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
  });
  const drawLabel = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, 1024, 256);
    ctx.fillStyle = "#37414a";
    ctx.font = '500 48px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
    ctx.fillText(artwork.title, 18, 83);
    ctx.font = '400 30px "Malgun Gothic", sans-serif';
    ctx.fillStyle = "#858d94";
    ctx.fillText("이리북초등학교 · 어린이 드로잉", 18, 148);
    ctx.fillText(artwork.isSample ? "창작 예시 작품" : "학생 작품", 18, 205);
  }, [artwork]);
  const label = useCanvasTexture(drawLabel, 1024, 256);
  const { width, height } = artworkSize(artwork);
  return <group position={artwork.position} rotation={[0, artwork.rotation, 0]}>
    <mesh position={[0, 0, .022]}>
      <boxGeometry args={[width + .025, height + .025, .045]} />
      <meshStandardMaterial color="#eff0f1" roughness={1} />
    </mesh>
    <mesh position={[0, 0, .047]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={image} toneMapped={false} />
    </mesh>
    <mesh position={[-width / 2 + .68, -height / 2 - .23, .01]}>
      <planeGeometry args={[1.36, .34]} />
      <meshBasicMaterial map={label} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  </group>;
}
