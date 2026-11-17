import { useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import { artworks, GALLERY_RADIUS } from "./ArtworkData";
import { useEffect } from "react";

export default function MuseumLighting() {
  const glow = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128; canvas.height = 256;
    const context = canvas.getContext("2d")!;
    const gradient = context.createRadialGradient(64, 90, 2, 64, 100, 100);
    gradient.addColorStop(0, "rgba(255,255,255,0.58)");
    gradient.addColorStop(.5, "rgba(255,255,255,0.2)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient; context.fillRect(0, 0, 128, 256);
    const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace;
    return texture;
  }, []);
  useEffect(() => () => glow.dispose(), [glow]);
  return <>
    <ambientLight intensity={1.7} color="#ffffff" />
    <hemisphereLight args={["#ffffff", "#c7cdd5", .7]} />
    <directionalLight position={[1, 8, 3]} intensity={.65} color="#ffffff" />
    {artworks.map(artwork => <mesh key={artwork.id}
      position={[artwork.position[0] / 7.22 * (GALLERY_RADIUS - .025), 3.4, artwork.position[2] / 7.22 * (GALLERY_RADIUS - .025)]}
      rotation={[0, artwork.rotation, 0]}>
      <planeGeometry args={[3.8, 5.3]} />
      <meshBasicMaterial map={glow} transparent opacity={.55} depthWrite={false} toneMapped={false} />
    </mesh>)}
  </>;
}
