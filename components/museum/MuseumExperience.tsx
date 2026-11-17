"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import ExhibitionIntro from "./ExhibitionIntro";
import ExhibitionOverlay from "./ExhibitionOverlay";
import type { TourPlayback, TourSnapshot } from "./AutomaticCameraTour";

const MuseumScene = dynamic(() => import("./MuseumScene"), { ssr: false });

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error) {
    console.error("Museum rendering error:", error);
    this.props.onError();
  }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function MuseumExperience() {
  const playback = useRef<TourPlayback>({ elapsed: 0, paused: false });
  const lastPhase = useRef("intro:-1");
  const [snapshot, setSnapshot] = useState<TourSnapshot>({ elapsed: 0, artwork: -1, phase: "intro" });
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [sceneKey, setSceneKey] = useState(0);
  const retryCount = useRef(0);

  const onProgress = useCallback((value: TourSnapshot) => {
    const phase = `${value.phase}:${value.artwork}`;
    if (phase !== lastPhase.current) {
      lastPhase.current = phase;
      setSnapshot(value);
    }
  }, []);
  const onReady = useCallback(() => {
    setReady(true);
    setError("");
    retryCount.current = 0;
  }, []);
  const onError = useCallback(() => {
    setError("전시 화면을 다시 연결하고 있습니다.");
  }, []);
  const onContextLost = useCallback(() => setError("전시 화면을 복구하고 있습니다."), []);
  const onContextRestored = useCallback(() => {
    setError("");
    setSceneKey(value => value + 1);
  }, []);

  useEffect(() => { playback.current.paused = Boolean(error); }, [error]);
  useEffect(() => {
    if (!error) return;
    // An unattended display recovers itself; no retry button or input required.
    const retry = window.setTimeout(() => {
      retryCount.current += 1;
      setError("");
      setReady(false);
      setSceneKey(value => value + 1);
    }, Math.min(4000 * 2 ** retryCount.current, 30000));
    return () => window.clearTimeout(retry);
  }, [error]);

  return <main className={`museum-experience ${ready ? "scene-ready" : ""}`}
    data-phase={snapshot.phase} data-artwork={snapshot.artwork >= 0 ? snapshot.artwork + 1 : undefined}>
    <div className="scene-container" aria-label="우리 학교 이야기. 여섯 점의 어린이 손그림을 감상하는 자동 3D 전시입니다.">
      <SceneBoundary key={sceneKey} onError={onError}>
        <MuseumScene playback={playback} onProgress={onProgress} onReady={onReady}
          onContextLost={onContextLost} onContextRestored={onContextRestored} />
      </SceneBoundary>
    </div>
    <div className="exhibition-signature" aria-hidden="true">
      <span>IRIBUK</span><i />DIGITAL MUSEUM
    </div>
    <div className={`intro-scrim ${snapshot.phase === "intro" ? "is-visible" : ""}`} />
    <ExhibitionIntro visible={snapshot.phase === "intro" && ready && !error}
      closing={snapshot.phase === "closing" && !error} />
    <ExhibitionOverlay index={snapshot.phase === "artwork" && !error ? snapshot.artwork : -1} />
    {(!ready || error) && <div className="loading-screen" role="status">
      <span className="loading-mark">03</span>
      <p>{error || "우리 학교 이야기"}</p>
      <div className="loading-line" />
      <span>{error ? "RECONNECTING THE EXHIBITION" : "THE EXHIBITION IS ABOUT TO BEGIN"}</span>
    </div>}
    <noscript><div className="webgl-fallback">이 전시를 감상하려면 브라우저의 JavaScript를 허용해 주세요.</div></noscript>
  </main>;
}
