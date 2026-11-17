import { BackSide } from "three";
import { GALLERY_RADIUS } from "./ArtworkData";

export default function GalleryRoom() {
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.015, 0]}>
      <circleGeometry args={[GALLERY_RADIUS + 1, 96]} />
      <meshStandardMaterial color="#d4d5d7" roughness={1} />
    </mesh>
    <mesh position={[0, 3.1, 0]}>
      <cylinderGeometry args={[GALLERY_RADIUS, GALLERY_RADIUS, 6.2, 160, 1, true]} />
      <meshStandardMaterial color="#ffffff" roughness={1} side={BackSide} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 6.2, 0]}>
      <circleGeometry args={[GALLERY_RADIUS + .1, 96]} />
      <meshStandardMaterial color="#f3f4f5" roughness={1} />
    </mesh>
  </group>;
}
