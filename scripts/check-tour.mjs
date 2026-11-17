// Verifies the complete route at 240 samples/second, including gaze continuity,
// wall clearance, artwork framing, and the loop boundary. No browser required.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";
import { PerspectiveCamera, Vector3 } from "three";
mkdirSync(resolve(".qa"), { recursive: true });
for (const [source, dest] of [["ArtworkData.ts", "ArtworkData.mjs"], ["AutomaticCameraTour.tsx", "AutomaticCameraTour.mjs"]]) {
  const code = ts.transpileModule(readFileSync(resolve(`components/museum/${source}`), "utf8"), {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX },
  }).outputText.replace('"./ArtworkData"', '"./ArtworkData.mjs"');
  writeFileSync(resolve(`.qa/${dest}`), code);
}
const { sampleTour, getTourSnapshot } = await import(pathToFileURL(resolve(".qa/AutomaticCameraTour.mjs")));
const { artworks, TOUR_DURATION, GALLERY_RADIUS } = await import(pathToFileURL(resolve(".qa/ArtworkData.mjs")));
const p = new Vector3(), target = new Vector3(), previous = new Vector3(), dir = new Vector3(), previousDir = new Vector3();
const captionCamera = new PerspectiveCamera(48, 16 / 9, .1, 65);
let minimumClearance = Infinity, minimumLookDistance = Infinity, maxAngularSpeed = 0, maxSpeed = 0, fastestTurnAt = 0;
for (let i = 0; i <= TOUR_DURATION * 240; i++) {
  sampleTour(i / 240, p, target);
  const radialDistance = Math.hypot(p.x, p.z);
  assert.ok(radialDistance < GALLERY_RADIUS - 2 && p.y > 2.5 && p.y < 4.0, `Unsafe camera at ${i / 240}s: ${p.toArray()}`);
  minimumClearance = Math.min(minimumClearance, GALLERY_RADIUS - radialDistance);
  minimumLookDistance = Math.min(minimumLookDistance, p.distanceTo(target));
  assert.ok(p.distanceTo(target) > 2.0, `Gaze too close to camera at ${i / 240}s`);
  dir.subVectors(target, p).normalize();
  const snapshot = getTourSnapshot(i / 240);
  if (i % 8 === 0 && snapshot.phase === "artwork") {
    captionCamera.position.copy(p); captionCamera.lookAt(target); captionCamera.updateMatrixWorld();
    const center = new Vector3(...artworks[snapshot.artwork].position).project(captionCamera);
    assert.ok(Math.abs(center.x) < .24 && Math.abs(center.y) < .24, `Caption appears before artwork is framed at ${i / 240}s`);
  }
  if (i) {
    maxSpeed = Math.max(maxSpeed, p.distanceTo(previous) * 240);
    const angularSpeed = dir.angleTo(previousDir) * 240 * 180 / Math.PI;
    if (angularSpeed > maxAngularSpeed) { maxAngularSpeed = angularSpeed; fastestTurnAt = i / 240; }
  }
  previous.copy(p); previousDir.copy(dir);
}
assert.ok(maxSpeed < 7.0, `Excessive camera speed: ${maxSpeed}`);
assert.ok(maxAngularSpeed < 60, `Abrupt camera rotation: ${maxAngularSpeed} deg/s at ${fastestTurnAt}s`);
const times = [9.5, 16.5, 23.5, 33.5, 40.5, 48];
for (let i = 0; i < artworks.length; i++) {
  assert.equal(getTourSnapshot(times[i]).artwork, i);
  sampleTour(times[i], p, target);
  const camera = new PerspectiveCamera(48, 16 / 9, .1, 65);
  camera.position.copy(p); camera.lookAt(target); camera.updateMatrixWorld();
  const center = new Vector3(...artworks[i].position).project(camera);
  assert.ok(Math.abs(center.x) < .15 && Math.abs(center.y) < .15, `${artworks[i].title} is not centered`);
  // Verify all four outer frame corners stay within the 16:9 camera view.
  for (const dx of [-1.92, 1.92]) for (const dy of [-1.52, 1.52]) {
    const world = new Vector3(dx, dy, .15).applyAxisAngle(new Vector3(0, 1, 0), artworks[i].rotation).add(new Vector3(...artworks[i].position));
    const projected = world.project(camera);
    assert.ok(Math.abs(projected.x) < .9 && Math.abs(projected.y) < .9, `${artworks[i].title} frame cropped`);
  }
  const mobileAspect = 390 / 844;
  const mobileFov = Math.min(96, 2 * Math.atan(Math.tan(48 * Math.PI / 360) / mobileAspect) * 180 / Math.PI);
  const mobile = new PerspectiveCamera(mobileFov, mobileAspect, .1, 65);
  mobile.position.copy(p); mobile.lookAt(target); mobile.updateMatrixWorld();
  for (const dx of [-1.92, 1.92]) for (const dy of [-1.52, 1.52]) {
    const world = new Vector3(dx, dy, .15).applyAxisAngle(new Vector3(0, 1, 0), artworks[i].rotation).add(new Vector3(...artworks[i].position));
    const projected = world.project(mobile);
    assert.ok(Math.abs(projected.x) < .95 && Math.abs(projected.y) < .95, `${artworks[i].title} cropped on mobile`);
  }
}
sampleTour(0, p, target); const start = p.clone(), startLook = target.clone();
sampleTour(TOUR_DURATION, p, target);
assert.ok(p.distanceTo(start) < .00001 && target.distanceTo(startLook) < .00001, "Loop is discontinuous");
assert.equal(getTourSnapshot(13).phase, "transition", "Hide captions during travel");
console.log(JSON.stringify({ samples: TOUR_DURATION * 240 + 1, minimumWallClearance: +minimumClearance.toFixed(2), minimumGazeDistance: +minimumLookDistance.toFixed(2), maxSpeed: +maxSpeed.toFixed(2), maxAngularSpeed: +maxAngularSpeed.toFixed(2), artworkFraming: "6/6 desktop and mobile", continuousLoop: true }, null, 2));
