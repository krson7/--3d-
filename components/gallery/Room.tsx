import { useEffect, useMemo } from "react";
import { MeshReflectorMaterial } from "@react-three/drei";
import { AdditiveBlending, BackSide, BufferGeometry, DoubleSide, Float32BufferAttribute, RepeatWrapping, Vector2 } from "three";
import { COUNT, INNER_R, OUTER_R, SLOT, WALL_H, WALK_R, polar, slotAngle } from "./layout";
import { bandTexture, ceilingLightMap, flutedWalnut, floorLightMap, glowSprite, letteringTexture, oakFloor, plasterNormal, wallLightMap } from "./textures";

const TRACK_R = 10.45;
const BAND = { inner: WALK_R - 0.3, outer: WALK_R + 0.3 };
const LETTERING = { width: 3.1, height: 3.1 * (640 / 2048), y: 1.95, angle: 0 };

/** Flat horizontal ring whose texture runs around the room (u) and across the corridor (v). */
function ringGeometry(inner: number, outer: number, uRepeat = 1, segments = 240) {
  const positions: number[] = [], uvs: number[] = [], normals: number[] = [], indices: number[] = [];
  for (let step = 0; step <= segments; step++) {
    const angle = (step / segments) * Math.PI * 2, u = (step / segments) * uRepeat;
    positions.push(...polar(inner, angle), ...polar(outer, angle));
    uvs.push(u, 0, u, 1);
    normals.push(0, 1, 0, 0, 1, 0);
    if (step < segments) {
      const a = step * 2;
      indices.push(a, a + 1, a + 3, a, a + 3, a + 2);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  return geometry;
}

function useAssets() {
  const assets = useMemo(() => {
    const lettering = letteringTexture();
    // The picture wall is seen from inside the cylinder, which mirrors u.
    lettering.wrapS = RepeatWrapping;
    lettering.repeat.x = -1;
    lettering.offset.x = 1;
    return {
      textures: {
        plaster: plasterNormal(),
        wallLight: wallLightMap(),
        walnut: flutedWalnut(INNER_R * 2 * Math.PI),
        oak: oakFloor((2 * (OUTER_R + 0.1)) / 1.9),
        floorLight: floorLightMap(),
        glow: glowSprite(),
        ceilingLight: ceilingLightMap((WALK_R - INNER_R) / (OUTER_R - INNER_R)),
        band: bandTexture(),
        lettering,
      },
      geometries: {
        ceiling: ringGeometry(INNER_R, OUTER_R),
        floorLight: ringGeometry(INNER_R, OUTER_R, COUNT),
        outerCove: ringGeometry(OUTER_R - 0.17, OUTER_R - 0.015),
        innerCove: ringGeometry(INNER_R + 0.015, INNER_R + 0.15),
        band: ringGeometry(BAND.inner, BAND.outer),
        footLight: ringGeometry(INNER_R + 0.012, INNER_R + 0.05),
      },
    };
  }, []);
  useEffect(() => () => {
    const { walnut, oak, ...single } = assets.textures;
    for (const map of [...Object.values(single), ...Object.values(walnut), ...Object.values(oak)]) map.dispose();
    for (const geometry of Object.values(assets.geometries)) geometry.dispose();
  }, [assets]);
  return assets;
}

/** Walls, floor, ceiling, light fittings and benches of the ring gallery. */
export default function Room() {
  const { textures, geometries } = useAssets();
  const plasterRelief = useMemo(() => new Vector2(0.55, 0.55), []);
  const fluteRelief = useMemo(() => new Vector2(1.6, 1.6), []);
  const slots = useMemo(() => Array.from({ length: COUNT }, (_, slot) => slotAngle(slot)), []);
  const benches = useMemo(() => Array.from({ length: COUNT / 2 }, (_, index) => index * 2 * SLOT + SLOT), []);
  const letteringArc = LETTERING.width / OUTER_R;

  return (
    <group>
      {/* Picture wall: deep green plaster with baked light scallops. */}
      <mesh position={[0, WALL_H / 2, 0]} receiveShadow>
        <cylinderGeometry args={[OUTER_R, OUTER_R, WALL_H, 240, 1, true]} />
        <meshStandardMaterial color="#263129" roughness={0.94} side={BackSide} normalMap={textures.plaster}
          normalScale={plasterRelief} emissive="#ffffff" emissiveMap={textures.wallLight} emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[OUTER_R - 0.018, OUTER_R - 0.018, 0.14, 240, 1, true]} />
        <meshStandardMaterial color="#0e0f0f" roughness={0.45} side={BackSide} />
      </mesh>
      <mesh position={[0, 0.147, 0]}>
        <cylinderGeometry args={[OUTER_R - 0.02, OUTER_R - 0.02, 0.012, 240, 1, true]} />
        <meshStandardMaterial color="#c9a465" metalness={1} roughness={0.28} side={BackSide} />
      </mesh>

      {/* Introductory lettering between the last and the first picture. */}
      <mesh position={[0, LETTERING.y, 0]}>
        <cylinderGeometry args={[OUTER_R - 0.012, OUTER_R - 0.012, 2.6, 24, 1, true, LETTERING.angle - letteringArc * 0.75, letteringArc * 1.5]} />
        <meshBasicMaterial map={textures.glow} color="#8d9a80" transparent opacity={0.3} blending={AdditiveBlending}
          depthWrite={false} side={BackSide} toneMapped={false} />
      </mesh>
      <mesh position={[0, LETTERING.y, 0]}>
        <cylinderGeometry args={[OUTER_R - 0.016, OUTER_R - 0.016, LETTERING.height, 24, 1, true, LETTERING.angle - letteringArc / 2, letteringArc]} />
        <meshBasicMaterial map={textures.lettering} transparent depthWrite={false} side={BackSide} toneMapped={false} />
      </mesh>

      {/* Inner drum: fluted walnut grazed by light from the floor and the cove. */}
      <mesh position={[0, WALL_H / 2, 0]}>
        <cylinderGeometry args={[INNER_R, INNER_R, WALL_H, 240, 1, true]} />
        <meshStandardMaterial color="#8a6a52" roughness={0.5} map={textures.walnut.map} normalMap={textures.walnut.normalMap}
          normalScale={fluteRelief} emissive="#ffffff" emissiveMap={textures.walnut.emissiveMap} emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[INNER_R + 0.012, INNER_R + 0.012, 0.1, 240, 1, true]} />
        <meshStandardMaterial color="#0e0f0f" roughness={0.45} />
      </mesh>
      <mesh geometry={geometries.footLight} position={[0, 0.101, 0]}>
        <meshBasicMaterial color="#ffc581" side={DoubleSide} toneMapped={false} />
      </mesh>

      {/* Oiled oak floor with a soft mirror finish. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[INNER_R - 0.1, OUTER_R + 0.1, 160, 1]} />
        <MeshReflectorMaterial map={textures.oak.map} roughnessMap={textures.oak.roughnessMap} color="#b9a48c" roughness={0.9}
          metalness={0} mirror={0.55} resolution={1024} blur={[420, 140]} mixBlur={0.85} mixStrength={2.4}
          depthScale={0.9} minDepthThreshold={0.25} maxDepthThreshold={1.3} />
      </mesh>
      <mesh geometry={geometries.floorLight} position={[0, 0.004, 0]}>
        <meshBasicMaterial map={textures.floorLight} transparent opacity={0.34} blending={AdditiveBlending} depthWrite={false}
          side={DoubleSide} toneMapped={false} />
      </mesh>

      {/* Dark ceiling with glowing coves, one fine line of light and the spot track. */}
      <mesh geometry={geometries.ceiling} position={[0, WALL_H, 0]}>
        <meshStandardMaterial color="#1a1c1b" roughness={1} side={DoubleSide} emissive="#ffffff" emissiveMap={textures.ceilingLight} emissiveIntensity={0.5} />
      </mesh>
      <mesh geometry={geometries.outerCove} position={[0, WALL_H - 0.004, 0]}>
        <meshBasicMaterial color="#fff0d6" side={DoubleSide} toneMapped={false} />
      </mesh>
      <mesh geometry={geometries.innerCove} position={[0, WALL_H - 0.004, 0]}>
        <meshBasicMaterial color="#ffdcae" side={DoubleSide} toneMapped={false} />
      </mesh>
      <mesh geometry={geometries.band} position={[0, WALL_H - 0.004, 0]}>
        <meshBasicMaterial map={textures.band} color="#e6dccb" side={DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[0, WALL_H - 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[TRACK_R, 0.022, 8, 240]} />
        <meshStandardMaterial color="#0b0b0b" metalness={0.6} roughness={0.5} />
      </mesh>
      {slots.map(angle => (
        <group key={angle} position={polar(TRACK_R, angle, WALL_H - 0.15)} rotation={[0, angle, 0]}>
          <mesh position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.1, 8]} />
            <meshStandardMaterial color="#0b0b0b" metalness={0.6} roughness={0.5} />
          </mesh>
          <group rotation={[-0.54, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.05, 0.044, 0.19, 20]} />
              <meshStandardMaterial color="#111111" metalness={0.7} roughness={0.42} />
            </mesh>
            <mesh position={[0, -0.097, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.036, 20]} />
              <meshBasicMaterial color="#fff4de" toneMapped={false} />
            </mesh>
            <sprite position={[0, -0.11, 0]} scale={0.3}>
              <spriteMaterial map={textures.glow} blending={AdditiveBlending} depthWrite={false} opacity={0.8} toneMapped={false} />
            </sprite>
          </group>
        </group>
      ))}

      {/* Leather benches along the walnut drum, between pictures. */}
      {benches.map(angle => (
        <group key={angle} position={polar(INNER_R + 0.62, angle)} rotation={[0, angle, 0]}>
          <mesh position={[0, 0.2, 0]} castShadow>
            <boxGeometry args={[1.42, 0.34, 0.36]} />
            <meshStandardMaterial color="#17120e" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[1.3, 0.04, 0.26]} />
            <meshStandardMaterial color="#c9a465" metalness={1} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.415, 0]}>
            <boxGeometry args={[1.6, 0.09, 0.46]} />
            <meshStandardMaterial color="#4a2c1c" roughness={0.48} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
