"use client";

import { Suspense, useEffect, useState, type RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { NeutralToneMapping } from "three";
import GalleryRoom from "./GalleryRoom";
import MuseumLighting from "./MuseumLighting";
import ArtworkFrame from "./ArtworkFrame";
import AutomaticCameraTour, { type TourPlayback, type TourSnapshot } from "./AutomaticCameraTour";
import { artworks } from "./ArtworkData";

function Ready({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady]);
  return null;
}

export default function MuseumScene({ playback, onProgress, onReady, onContextLost, onContextRestored }: {
  playback: RefObject<TourPlayback>;
  onProgress: (snapshot: TourSnapshot) => void;
  onReady: () => void;
  onContextLost: () => void;
  onContextRestored: () => void;
}) {
  const [visible, setVisible] = useState(true);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const visibility = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);
  useEffect(() => {
    if (!canvas) return;
    const lost = (event: Event) => { event.preventDefault(); onContextLost(); };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
    };
  }, [canvas, onContextLost, onContextRestored]);

  return <Canvas className="museum-canvas" dpr={[1, 1.5]} shadows="soft"
    frameloop={visible ? "always" : "never"}
    camera={{ position: [2, 3.25, 10], fov: 48, near: .1, far: 65 }}
    gl={{ antialias: true, alpha: false, powerPreference: "high-performance", toneMapping: NeutralToneMapping }}
    onCreated={({ gl }) => { gl.toneMappingExposure = .95; setCanvas(gl.domElement); }}
    fallback={<div className="webgl-fallback">이 브라우저는 3D 전시를 지원하지 않습니다. 최신 Chrome 또는 Edge에서 열어주세요.</div>}>
    <color attach="background" args={["#f0f3f6"]} />
    <fog attach="fog" args={["#f0f3f6", 35, 70]} />
    <Suspense fallback={null}>
      <MuseumLighting />
      <GalleryRoom />
      {artworks.map(artwork => <ArtworkFrame key={artwork.id} artwork={artwork} />)}
      <AutomaticCameraTour playback={playback} onProgress={onProgress} />
      <Ready onReady={onReady} />
    </Suspense>
  </Canvas>;
}

artworks.forEach(artwork => useTexture.preload(artwork.image));
