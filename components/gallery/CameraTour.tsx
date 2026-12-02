/* eslint-disable react-hooks/immutability -- the frame loop exists to move the Three.js camera and publish the shared tour ref; neither is React state. */
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3, type PerspectiveCamera } from "three";
import { ARTWORKS, ART_Y, EYE_Y, OUTER_R, SLOT, WALK_R, frameSize, hangRadius, polar, slotAngle, wrapIndex } from "./layout";

/** What the rest of the scene may read each frame. */
export interface TourState {
  /** Visitor's angle along the corridor. */
  at: number;
  /** Artwork being approached or viewed; unbounded, wraps with wrapIndex. */
  slot: number;
  /** 0 walking the corridor … 1 standing close to the artwork. */
  view: number;
}

type Phase = "wait" | "entrance" | "walk" | "turn" | "view" | "return" | "manual";

const START = slotAngle(0) - SLOT * 0.9;
const ENTRANCE = { sweep: 0.95, seconds: 4.2 };
const SECONDS = { perRadian: 15, minWalk: 2.8, turn: 1.9, view: 6.5, back: 1.7, resume: 3 };
const CLOSE_DISTANCE = 2;
const CLOSE_MAX_FOV = 70;
const WALK_FOV = 60;

const ease = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

interface Props {
  tour: RefObject<TourState>;
  ready: boolean;
  /** Index of the artwork now being viewed, or null when the visitor moves on. */
  onFocus: (index: number | null) => void;
  /** Fired each time the visitor completes a full circle, in either direction. */
  onLap: () => void;
}

/**
 * Automatic visit: sweep in, stroll to the next picture, step up to it, linger,
 * step back, move on. Dragging, scrolling or the arrow keys take over; the
 * visit resumes a few seconds after the last input.
 */
export default function CameraTour({ tour, ready, onFocus, onLap }: Props) {
  const camera = useThree(state => state.camera) as PerspectiveCamera;
  const element = useThree(state => state.gl.domElement);
  const run = useRef({
    phase: "wait" as Phase, at: START - ENTRANCE.sweep, target: START - ENTRANCE.sweep, from: 0, to: 0, duration: 1, elapsed: 0,
    slot: 0, view: 0, resume: 0, lapOrigin: START, input: false, focused: false, placed: false,
  });
  const reducedMotion = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const scratch = useMemo(() => ({ position: new Vector3(), look: new Vector3(), close: new Vector3(), closeLook: new Vector3(), gaze: new Vector3() }), []);

  useEffect(() => {
    const state = run.current;
    const nudge = (amount: number) => {
      state.target += amount;
      state.input = true;
    };
    let dragX: number | null = null;
    const down = (event: PointerEvent) => { dragX = event.clientX; element.setPointerCapture(event.pointerId); };
    const move = (event: PointerEvent) => {
      if (dragX === null) return;
      nudge((dragX - event.clientX) * 0.0022);
      dragX = event.clientX;
    };
    const up = () => { dragX = null; };
    const wheel = (event: WheelEvent) => { event.preventDefault(); nudge(Math.max(-120, Math.min(120, event.deltaY)) * 0.0011); };
    const key = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") nudge(SLOT / 2);
      if (event.key === "ArrowLeft") nudge(-SLOT / 2);
    };
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", up);
    element.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key);
    return () => {
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", up);
      element.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
    };
  }, [element]);

  useFrame((frame, delta) => {
    const state = run.current;
    const dt = document.hidden ? 0 : Math.min(delta, 0.1);
    const hurry = reducedMotion ? 1000 : 1;
    const focus = (on: boolean) => {
      if (state.focused === on) return;
      state.focused = on;
      onFocus(on ? wrapIndex(state.slot) : null);
    };
    const walkTo = (slot: number) => {
      state.slot = slot;
      state.from = state.at;
      state.to = slotAngle(slot);
      state.duration = Math.max(SECONDS.minWalk, Math.abs(state.to - state.from) * SECONDS.perRadian);
      state.elapsed = 0;
      state.phase = "walk";
    };

    if (state.input) {
      state.input = false;
      // Outside manual mode the target tracks the visitor, so a nudge is already relative to "here".
      state.phase = "manual";
      state.resume = SECONDS.resume;
      focus(false);
    }

    state.elapsed += dt;
    switch (state.phase) {
      case "wait":
        if (ready && state.elapsed > 0.5) {
          state.elapsed = 0;
          if (reducedMotion) { state.at = START; walkTo(0); } else state.phase = "entrance";
        }
        break;
      case "entrance": {
        const progress = state.elapsed / ENTRANCE.seconds;
        state.at = START - ENTRANCE.sweep * (1 - ease(progress));
        if (progress >= 1) walkTo(0);
        break;
      }
      case "walk":
        state.at = state.from + (state.to - state.from) * ease((state.elapsed * hurry) / state.duration);
        if (state.elapsed * hurry >= state.duration) { state.at = state.to; state.phase = "turn"; state.elapsed = 0; focus(true); }
        break;
      case "turn":
        state.view = ease((state.elapsed * hurry) / SECONDS.turn);
        if (state.view >= 1) { state.phase = "view"; state.elapsed = 0; }
        break;
      case "view":
        if (state.elapsed >= SECONDS.view) { state.phase = "return"; state.elapsed = 0; focus(false); }
        break;
      case "return":
        state.view = 1 - ease((state.elapsed * hurry) / SECONDS.back);
        if (state.view <= 0) walkTo(state.slot + 1);
        break;
      case "manual":
        state.at += (state.target - state.at) * Math.min(1, 2.6 * dt);
        state.view = Math.max(0, state.view - dt * 1.4);
        state.resume -= dt;
        // Resume with the nearest picture still ahead.
        if (state.resume <= 0) walkTo(Math.ceil(state.at / SLOT - 0.5 - 0.05));
        break;
    }
    if (state.phase !== "manual") state.target = state.at;

    const lap = state.at - state.lapOrigin;
    if (state.phase !== "wait" && state.phase !== "entrance" && Math.abs(lap) >= Math.PI * 2) {
      state.lapOrigin += Math.sign(lap) * Math.PI * 2;
      onLap();
    }
    tour.current.at = state.at;
    tour.current.slot = state.slot;
    tour.current.view = state.view;

    // Corridor pose: eyes ahead, turned slightly towards the picture wall.
    const sweeping = state.phase === "entrance" ? Math.sin(Math.PI * Math.min(1, state.elapsed / ENTRANCE.seconds)) ** 2 : 0;
    const glance = 1 - 0.75 * state.view;
    const bob = reducedMotion ? 0 : 0.006 * Math.sin(frame.clock.elapsedTime * 1.5) * (1 - state.view);
    scratch.position.set(...polar(WALK_R, state.at, EYE_Y + bob + 0.1 * sweeping));
    scratch.look.set(...polar(WALK_R - 0.05, state.at + 0.46 + frame.pointer.x * 0.07 * glance, EYE_Y - 0.03 + frame.pointer.y * 0.05 * glance));

    // Close pose: square to the picture, framed to fit it with its label.
    const frameBox = frameSize(ARTWORKS[wrapIndex(state.slot)].ratio);
    const angle = slotAngle(state.slot), centreY = ART_Y - 0.13;
    const halfHeight = 1.06 * Math.max(frameBox.height / 2 + 0.3, (frameBox.width / 2 + 0.16) / camera.aspect);
    // On tall screens the visitor steps back rather than stretching the lens.
    const closeFov = Math.min(CLOSE_MAX_FOV, (2 * Math.atan(halfHeight / CLOSE_DISTANCE) * 180) / Math.PI);
    const distance = halfHeight / Math.tan((closeFov * Math.PI) / 360);
    scratch.close.set(...polar(hangRadius(frameBox.width) - distance, angle, centreY));
    scratch.closeLook.set(...polar(OUTER_R, angle, centreY));
    // Narrow screens widen the corridor view so the wall stays in frame.
    const walkFov = camera.aspect < 1 ? Math.min(100, (2 * Math.atan(Math.tan((56 * Math.PI) / 360) / camera.aspect) * 180) / Math.PI) : WALK_FOV;

    scratch.position.lerp(scratch.close, state.view);
    scratch.look.lerp(scratch.closeLook, state.view);
    const fov = walkFov + (closeFov - walkFov) * state.view + 8 * sweeping;

    // Ease towards the pose so manual input never snaps; the first frame is placed exactly.
    const follow = !state.placed || reducedMotion ? 1 : 1 - Math.exp(-7 * dt);
    state.placed = true;
    camera.position.lerp(scratch.position, follow);
    scratch.gaze.lerp(scratch.look, follow);
    camera.lookAt(scratch.gaze);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov += (fov - camera.fov) * follow;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
