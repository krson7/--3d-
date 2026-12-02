import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { BackSide, Object3D, SRGBColorSpace, type MeshBasicMaterial, type SpotLight, type Texture } from "three";
import {
  ARTWORKS, ART_Y, FRAME_DEPTH, MOULDING, OUTER_R, WALL_H, frameSize, hangRadius, pictureSize, polar, slotAngle, wrapIndex,
  type Artwork,
} from "./layout";
import { LABEL_SIZE, frameShadow, labelTexture } from "./textures";
import type { TourState } from "./CameraTour";

// The painted shadow has a blurred margin; the solid core is this share of the texture.
const SHADOW_CORE = 0.625;
const RESTING_BRIGHTNESS = 0.84;

interface PieceProps {
  art: Artwork;
  index: number;
  image: Texture;
  shadow: Texture;
  tour: RefObject<TourState>;
}

function Piece({ art, index, image, shadow, tour }: PieceProps) {
  const picture = pictureSize(art.ratio), frame = frameSize(art.ratio);
  const angle = slotAngle(index), radius = hangRadius(frame.width);
  const label = useMemo(() => labelTexture(art, index), [art, index]);
  useEffect(() => () => label.dispose(), [label]);
  const canvasMaterial = useRef<MeshBasicMaterial>(null);

  // The picture brightens a touch while the visitor stands in front of it.
  useFrame(() => {
    const { slot, view } = tour.current;
    const lift = wrapIndex(slot) === index ? view : 0;
    canvasMaterial.current?.color.setScalar(RESTING_BRIGHTNESS + (1 - RESTING_BRIGHTNESS) * lift);
  });

  const inner = { width: frame.width - 2 * MOULDING, height: frame.height - 2 * MOULDING };
  const matZ = FRAME_DEPTH * 0.42;
  // The label hangs on the curved wall itself, flush with the frame's left edge
  // (the visitor's left is the direction of increasing angle).
  const labelAngle = angle + Math.asin((frame.width / 2 - LABEL_SIZE.width / 2) / OUTER_R);
  const labelY = ART_Y - frame.height / 2 - 0.11 - LABEL_SIZE.height / 2;
  const shadowArc = frame.width / SHADOW_CORE / OUTER_R;

  return (
    <>
      <mesh position={[0, ART_Y - 0.075, 0]}>
        <cylinderGeometry args={[OUTER_R - 0.008, OUTER_R - 0.008, frame.height / SHADOW_CORE, 12, 1, true, angle - shadowArc / 2, shadowArc]} />
        <meshBasicMaterial map={shadow} transparent opacity={0.62} depthWrite={false} side={BackSide} toneMapped={false} />
      </mesh>
      <group position={polar(radius, angle, ART_Y)} rotation={[0, angle + Math.PI, 0]}>
        {[1, -1].map(side => (
          <mesh key={`h${side}`} position={[0, side * (frame.height - MOULDING) / 2, FRAME_DEPTH / 2]} castShadow>
            <boxGeometry args={[frame.width, MOULDING, FRAME_DEPTH]} />
            <meshStandardMaterial color="#d2b075" metalness={0.85} roughness={0.34} emissive="#7a5a2c" emissiveIntensity={0.55} />
          </mesh>
        ))}
        {[1, -1].map(side => (
          <mesh key={`v${side}`} position={[side * (frame.width - MOULDING) / 2, 0, FRAME_DEPTH / 2]} castShadow>
            <boxGeometry args={[MOULDING, inner.height, FRAME_DEPTH]} />
            <meshStandardMaterial color="#d2b075" metalness={0.85} roughness={0.34} emissive="#7a5a2c" emissiveIntensity={0.55} />
          </mesh>
        ))}
        {/* Mat board, its bevelled window and the picture. */}
        <mesh position={[0, 0, matZ]} receiveShadow>
          <planeGeometry args={[inner.width, inner.height]} />
          <meshStandardMaterial color="#efe8da" roughness={0.96} emissive="#efe8da" emissiveIntensity={0.3} />
        </mesh>
        <mesh position={[0, 0, matZ + 0.001]}>
          <planeGeometry args={[picture.width + 0.02, picture.height + 0.02]} />
          <meshBasicMaterial color="#b9b09d" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, matZ + 0.002]}>
          <planeGeometry args={[picture.width, picture.height]} />
          <meshBasicMaterial ref={canvasMaterial} map={image} toneMapped={false} />
        </mesh>
      </group>
      <mesh position={polar(OUTER_R - 0.016, labelAngle, labelY)} rotation={[0, labelAngle + Math.PI, 0]}>
        <planeGeometry args={[LABEL_SIZE.width, LABEL_SIZE.height]} />
        <meshBasicMaterial map={label} color="#dedad0" toneMapped={false} />
      </mesh>
    </>
  );
}

/** The one real spotlight. It follows the tour and comes up on the picture being viewed. */
function HeroSpot({ tour }: { tour: RefObject<TourState> }) {
  const light = useRef<SpotLight>(null);
  const target = useMemo(() => new Object3D(), []);
  useFrame(() => {
    const spot = light.current;
    if (!spot) return;
    const { slot, view } = tour.current;
    const angle = slotAngle(slot);
    spot.position.set(...polar(10.25, angle, WALL_H - 0.3));
    target.position.set(...polar(OUTER_R, angle, ART_Y - 0.1));
    target.updateMatrixWorld();
    spot.intensity = 46 * view;
    spot.visible = view > 0.01;
  });
  return (
    <>
      <spotLight ref={light} target={target} castShadow color="#fff0da" angle={0.46} penumbra={0.9} distance={10} decay={1.5}
        intensity={0} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} shadow-radius={5} />
      <primitive object={target} />
    </>
  );
}

export default function Artworks({ tour }: { tour: RefObject<TourState> }) {
  const images = useTexture(ARTWORKS.map(art => art.image), loaded => {
    for (const map of [loaded].flat()) {
      map.colorSpace = SRGBColorSpace;
      map.anisotropy = 16;
    }
  });
  const shadow = useMemo(() => frameShadow(), []);
  useEffect(() => () => shadow.dispose(), [shadow]);
  return (
    <>
      {ARTWORKS.map((art, index) => <Piece key={art.id} art={art} index={index} image={images[index]} shadow={shadow} tour={tour} />)}
      <HeroSpot tour={tour} />
    </>
  );
}
