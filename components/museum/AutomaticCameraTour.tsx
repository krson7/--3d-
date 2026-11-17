/* eslint-disable react-hooks/immutability -- R3F's frame callback intentionally mutates the Three.js camera and a shared playback ref, never React state. */
import { useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CatmullRomCurve3, MathUtils, Matrix4, PerspectiveCamera, Quaternion, Vector3 } from "three";
import { artworks, galleryAngles, TOUR_DURATION, type Point3 } from "./ArtworkData";

export interface TourPlayback { elapsed: number; paused: boolean }
export interface TourSnapshot { elapsed: number; artwork: number; phase: "intro" | "transition" | "artwork" | "closing" }

// Camera and artwork poses share a radial coordinate system. The camera follows
// the inside of the curved gallery, leaving more than five metres to the wall.
function viewingPosition(index: number, radius = 9.7): Point3 {
  return [Math.sin(galleryAngles[index]) * radius, 3.05, -Math.cos(galleryAngles[index]) * radius];
}
export const tourStops: { time: number; position: Point3; target: Point3 }[] = [
  { time: 0, position: [2, 3.25, 10], target: [-1, 3, -10] },
  { time: 4, position: [-3, 3.15, 4], target: artworks[0].position },
  { time: 8, position: viewingPosition(0), target: artworks[0].position },
  { time: 11, position: viewingPosition(0, 10), target: artworks[0].position },
  { time: 15, position: viewingPosition(1), target: artworks[1].position },
  { time: 18, position: viewingPosition(1, 10), target: artworks[1].position },
  { time: 22, position: viewingPosition(2), target: artworks[2].position },
  { time: 25, position: viewingPosition(2, 10), target: artworks[2].position },
  { time: 28.5, position: [0, 3.2, -9.6], target: [0, 3.1, -16.05] },
  { time: 32, position: viewingPosition(3), target: artworks[3].position },
  { time: 35, position: viewingPosition(3, 10), target: artworks[3].position },
  { time: 39, position: viewingPosition(4), target: artworks[4].position },
  { time: 42, position: viewingPosition(4, 10), target: artworks[4].position },
  { time: 46, position: viewingPosition(5), target: artworks[5].position },
  { time: 49, position: viewingPosition(5, 10.4), target: artworks[5].position },
  { time: 53, position: [5, 3.4, 4.5], target: [-1, 3, -10] },
];

const positionCurve = new CatmullRomCurve3(tourStops.map(s => new Vector3(...s.position)), true, "catmullrom", .18);
const viewRotations = tourStops.map(s => new Quaternion().setFromRotationMatrix(
  new Matrix4().lookAt(new Vector3(...s.position), new Vector3(...s.target), new Vector3(0, 1, 0)),
));
const viewDistances = tourStops.map(s => new Vector3(...s.position).distanceTo(new Vector3(...s.target)));
const sampledRotation = new Quaternion();
const smootherstep = (v: number) => v * v * v * (v * (v * 6 - 15) + 10);

// Exported sampler also allows verifying every point of the route without WebGL.
export function sampleTour(elapsed: number, position: Vector3, target: Vector3) {
  const time = ((elapsed % TOUR_DURATION) + TOUR_DURATION) % TOUR_DURATION;
  let index = tourStops.length - 1;
  for (let i = 0; i < tourStops.length - 1; i++) {
    if (time < tourStops[i + 1].time) { index = i; break; }
  }
  const start = tourStops[index].time;
  const end = tourStops[index + 1]?.time ?? TOUR_DURATION;
  const blend = smootherstep((time - start) / (end - start));
  const next = (index + 1) % tourStops.length;
  const u = (index + blend) / tourStops.length;
  positionCurve.getPoint(u, position);
  // Spherical gaze interpolation avoids the sharp pivot produced when a world
  // target crosses near the camera. Both ends have zero angular acceleration.
  sampledRotation.slerpQuaternions(viewRotations[index], viewRotations[next], blend);
  target.set(0, 0, -1).applyQuaternion(sampledRotation)
    .multiplyScalar(MathUtils.lerp(viewDistances[index], viewDistances[next], blend)).add(position);
}

export function getTourSnapshot(elapsed: number): TourSnapshot {
  const t = elapsed % TOUR_DURATION;
  if (t < 6.5) return { elapsed: t, artwork: -1, phase: "intro" };
  if (t >= 51) return { elapsed: t, artwork: -1, phase: "closing" };
  // Captions appear only after the camera arrives; hide them during travel.
  const windows = [[7.7, 11.7], [14.5, 18.7], [21.5, 25.5], [31.5, 35.7], [38.5, 42.7], [45.5, 49.8]];
  const artwork = windows.findIndex(([from, to]) => t >= from && t < to);
  if (artwork >= 0) return { elapsed: t, artwork, phase: "artwork" };
  const next = windows.findIndex(([from]) => t < from);
  return { elapsed: t, artwork: next, phase: "transition" };
}

export default function AutomaticCameraTour({ playback, onProgress }: {
  playback: RefObject<TourPlayback>;
  onProgress: (snapshot: TourSnapshot) => void;
}) {
  const { camera, size } = useThree();
  const vectors = useRef({ position: new Vector3(), target: new Vector3() });
  const lastReport = useRef(-1);
  useFrame((_, delta) => {
    if (!playback.current.paused && !document.hidden) {
      // Clamp after a suspended GPU or background tab: no fast-forward on return.
      playback.current.elapsed = (playback.current.elapsed + Math.min(delta, .1)) % TOUR_DURATION;
    }
    const elapsed = playback.current.elapsed;
    sampleTour(elapsed, vectors.current.position, vectors.current.target);
    camera.position.copy(vectors.current.position);
    camera.lookAt(vectors.current.target);
    if (camera instanceof PerspectiveCamera) {
      const aspect = size.width / size.height;
      // Preserve horizontal artwork coverage on narrow screens.
      const fov = aspect < 1 ? Math.min(96, 2 * Math.atan(Math.tan(48 * Math.PI / 360) / aspect) * 180 / Math.PI) : 48;
      if (Math.abs(camera.fov - fov) > .01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    }
    if (Math.abs(elapsed - lastReport.current) > .08) {
      lastReport.current = elapsed;
      onProgress(getTourSnapshot(elapsed));
    }
  });
  return null;
}
