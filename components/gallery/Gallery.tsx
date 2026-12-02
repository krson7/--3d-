"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import Artworks from "./Artworks";
import CameraTour, { type TourState } from "./CameraTour";
import Room from "./Room";
import { ARTWORKS, COUNT, EYE_Y, MUSEUM, SCHOOL, WALK_R, polar } from "./layout";

/** Tells the page the scene has finished loading its pictures. */
function Ready({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady]);
  return null;
}

export default function Gallery() {
  const tour = useRef<TourState>({ at: 0, slot: 0, view: 0 });
  const [ready, setReady] = useState(false);
  const [lap, setLap] = useState(0);
  const [caption, setCaption] = useState({ index: 0, visible: false });
  const markReady = useCallback(() => setReady(true), []);
  const onLap = useCallback(() => setLap(count => count + 1), []);
  const onFocus = useCallback((index: number | null) =>
    setCaption(current => (index === null ? { ...current, visible: false } : { index, visible: true })), []);
  const art = ARTWORKS[caption.index];

  return (
    <main className="gallery">
      <Canvas className="gallery-canvas" shadows dpr={[1, 1.75]} gl={{ antialias: true, powerPreference: "high-performance", toneMappingExposure: 1.08 }}
        camera={{ fov: 60, near: 0.1, far: 60, position: polar(WALK_R, -1.2, EYE_Y) }}>
        <color attach="background" args={["#090a0a"]} />
        <fog attach="fog" args={["#0b0d0c", 10, 34]} />
        <ambientLight color="#dfe6df" intensity={0.55} />
        <hemisphereLight args={["#ffeed6", "#3a2716", 0.42]} />
        <Environment resolution={256} frames={1} environmentIntensity={0.7}>
          <color attach="background" args={["#0c0e0d"]} />
          <Lightformer form="rect" color="#ffe9c8" intensity={3.2} position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[9, 9, 1]} />
          <Lightformer form="rect" color="#ffd9a6" intensity={1.6} position={[7, 1.5, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 2.4, 1]} />
          <Lightformer form="rect" color="#cfe0d4" intensity={1.2} position={[-7, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} scale={[6, 2.4, 1]} />
          <Lightformer form="rect" color="#ffe9c8" intensity={1} position={[0, 1.5, 7]} rotation={[0, Math.PI, 0]} scale={[6, 2.4, 1]} />
        </Environment>
        <Room />
        <Suspense fallback={null}>
          <Artworks tour={tour} />
          <Ready onReady={markReady} />
        </Suspense>
        <CameraTour tour={tour} ready={ready} onFocus={onFocus} onLap={onLap} />
      </Canvas>

      <div className="gallery-vignette" aria-hidden="true" />
      <p className="gallery-mark">{SCHOOL}</p>

      {/* Shown on arrival and again after every full circle. */}
      {ready && (
        <header key={lap} className="gallery-title">
          <p>{SCHOOL}</p>
          <h1>{MUSEUM}</h1>
        </header>
      )}

      <aside className={`gallery-caption${caption.visible ? " is-visible" : ""}`} aria-live="polite" aria-hidden={!caption.visible}>
        <span className="gallery-caption-number">{String(caption.index + 1).padStart(2, "0")} / {String(COUNT).padStart(2, "0")}</span>
        <strong>{art.title}</strong>
        <span>{art.className} · {art.student}</span>
      </aside>

      <div className={`gallery-veil${ready ? " is-open" : ""}`} aria-hidden="true">
        <span>{SCHOOL}</span>
      </div>
    </main>
  );
}
