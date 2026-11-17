// Local browser QA. Start the application, then node scripts/check-browser.mjs.
// --quick checks the first automatic artwork; --reference captures the design reference.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const WebSocket = require("next/dist/compiled/ws");
const base = process.env.MUSEUM_URL || "http://localhost:3100";
const chromePath = process.env.CHROME_PATH || [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium",
].find(existsSync);
if (!chromePath) throw new Error("Set CHROME_PATH to your local Chrome or Chromium executable.");
mkdirSync(resolve(".qa"), { recursive: true });
const chrome = spawn(chromePath, ["--headless=new", "--remote-debugging-port=9333",
  `--user-data-dir=${resolve(".qa/chrome-profile")}`, "--no-first-run", "--no-default-browser-check",
  "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars", "about:blank"],
  { windowsHide: true, stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let socket;
let count = 0;
const requests = new Map();
const errors = [];
const failures = [];
const checks = [];
const findWalk = `(()=>{
  const canvas=document.querySelector('canvas');
  for(let node=canvas;node;node=node.parentElement){
    const key=Object.keys(node).find(k=>k.startsWith('__reactFiber'));
    for(let fiber=key&&node[key];fiber;fiber=fiber.return){
      for(let hook=fiber.memoizedState;hook;hook=hook.next){
        const value=hook.memoizedState?.current;
        if(value&&typeof value.at==='number'&&typeof value.target==='number'&&typeof value.moved==='number')return value;
      }
    }
  }
  return null;
})()`;
async function waitFor(fn, timeout = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeout) { const value = await fn(); if (value) return value; await sleep(250); }
  throw new Error("Timed out waiting for browser condition");
}
function cdp(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++count;
    const timer = setTimeout(() => { requests.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 30000);
    requests.set(id, { resolve: value => { clearTimeout(timer); resolve(value); }, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await cdp("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
function check(name, result) {
  checks.push({ name, result });
  console.log(`${result ? "PASS" : "FAIL"}: ${name}`);
  if (!result) failures.push(name);
}
async function screenshot(name) {
  const { data } = await cdp("Page.captureScreenshot", { format: "png" });
  writeFileSync(resolve(`.qa/${name}.png`), Buffer.from(data, "base64"));
}
try {
  const tab = await waitFor(async () => {
    try { return (await (await fetch("http://localhost:9333/json/list")).json()).find(x => x.type === "page"); }
    catch { return false; }
  });
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(r => socket.addEventListener("open", r, { once: true }));
  socket.addEventListener("message", event => {
    const value = JSON.parse(event.data);
    if (value.id && requests.has(value.id)) {
      const request = requests.get(value.id); requests.delete(value.id);
      if (value.error) request.reject(new Error(JSON.stringify(value.error))); else request.resolve(value.result);
    }
    if (value.method === "Runtime.exceptionThrown") errors.push(value.params.exceptionDetails);
    if (value.method === "Runtime.consoleAPICalled" && value.params.type === "error") errors.push(value.params.args.map(x => x.value || x.description));
    if (value.method === "Network.responseReceived" && value.params.response.status >= 400) errors.push({ url: value.params.response.url, status: value.params.response.status });
  });
  await cdp("Runtime.enable"); await cdp("Page.enable"); await cdp("Network.enable");
  if (process.argv.includes("--home")) {
    await cdp("Page.addScriptToEvaluateOnNewDocument", { source: `
      window.__schoolLabels=[];
      window.__schoolLightingShaders=[];
      const shaderSource=WebGL2RenderingContext.prototype.shaderSource;
      WebGL2RenderingContext.prototype.shaderSource=function(shader,source){
        if(source.includes('#define STANDARD'))window.__schoolLightingShaders.push(source.match(/uniform SpotLight spotLights\\[\\s*(\\d+)\\s*\\]/)?.[1]);
        return shaderSource.call(this,shader,source);
      };
      const original=CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText=function(text,...args){
        if(this.canvas.width===1536&&this.canvas.height===480)window.__schoolLabels.push({text:String(text),font:this.font,color:this.fillStyle});
        return original.call(this,text,...args);
      };
    ` });
  }
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false });
  if (process.argv.includes("--reference") || process.argv.includes("--mirror")) {
    await cdp("Page.navigate", { url: process.argv.includes("--mirror") ? base : process.env.REFERENCE_URL || "https://shutabug.com/" });
    if (process.argv.includes("--home")) {
      await waitFor(() => evaluate("document.querySelector('.school-title-visible') !== null"), 60000);
      await waitFor(() => evaluate("getComputedStyle(document.querySelector('.eqSSUG_roomCaptionCentre')).opacity === '1'"), 8000);
      check("Exhibition title is visible on entry", await evaluate("getComputedStyle(document.querySelector('.eqSSUG_roomCaptionCentre')).opacity === '1'"));
      check("Entrance sweeps through the corridor before the artwork tour", await evaluate(`(()=>{const walk=${findWalk};const entrance=walk?.schoolEntrance;return entrance?.phase==='run'&&entrance.progress>0&&entrance.progress<1&&walk.schoolTour.phase==='intro'})()`));
      await screenshot("school-entry-title");
      await screenshot("school-entry-sweep");
      await waitFor(() => evaluate("document.querySelector('.eqSSUG_roomCaptionCentre')?.getAttribute('aria-hidden') === 'true'"), 15000);
      await waitFor(() => evaluate("getComputedStyle(document.querySelector('.eqSSUG_roomCaptionCentre')).opacity === '0'"), 8000);
      check("Exhibition title fades away after entry", await evaluate("getComputedStyle(document.querySelector('.eqSSUG_roomCaptionCentre')).opacity === '0'"));
      await waitFor(() => evaluate(`(()=>{const walk=${findWalk};return walk?.schoolEntrance?.phase==='done'&&walk.schoolTour.phase!=='intro'})()`), 15000);
      check("Entrance hands off to the established artwork tour", true);
    }
    await sleep(process.argv.includes("--home") ? 1500 : 12000);
    if (process.env.REFERENCE_URL?.includes("nagi.amsterdam")) {
      await sleep(18000);
      await screenshot("reference-nagi-hall");
      console.log(await evaluate("JSON.stringify(Array.from(document.querySelectorAll('button,a,[role=button]')).filter(e=>e.getBoundingClientRect().width&&e.getBoundingClientRect().height).map(e=>({text:e.textContent.trim(),class:e.className})).slice(0,20))"));
    }
    await screenshot(process.argv.includes("--school") ? "school-shutabug" : process.argv.includes("--mirror") ? "mirror-shutabug" : process.env.REFERENCE_URL ? "reference-nagi" : "reference-shutabug");
    console.log(await evaluate("JSON.stringify({title:document.title,text:document.body.innerText.slice(0,1800),background:getComputedStyle(document.body).backgroundColor})"));
    if (process.argv.includes("--mirror")) {
      console.log(await evaluate("JSON.stringify({canvases:document.querySelectorAll('canvas').length,scripts:document.scripts.length})"));
      if (process.argv.includes("--home")) {
        check("Korean two-line exhibition title", await evaluate("document.querySelector('.eqSSUG_kicker')?.textContent === '\uC774\uB9AC\uBD81\uCD08\uB4F1\uD559\uAD50' && document.querySelector('.eqSSUG_roomTitle')?.textContent === '\uB514\uC9C0\uD138 \uC804\uC2DC\uAD00'"));
        check("Header and footer are removed from display", await evaluate("Array.from(document.querySelectorAll('header,footer')).every(e=>e.getBoundingClientRect().height===0)"));
        check("Gallery arrows and collection links are absent", await evaluate("!document.querySelector('.eqSSUG_roomNav') && !document.querySelector('.eqSSUG_more')"));
        check("Only gallery view is available", await evaluate("!document.querySelector('._7NwgQq_switches') || getComputedStyle(document.querySelector('._7NwgQq_switches')).display==='none'"));
        check("Canvas uses limited device pixel ratio", await evaluate("(()=>{const c=document.querySelector('canvas');return c.width<=innerWidth*1.76 && c.height<=innerHeight*1.76})()"));
        check("No newsletter popup", await evaluate("!document.querySelector('.nri3Oa_card')"));
        check("Minimal glass captions share sharp, readable sans-serif typography", await evaluate("window.__schoolLabels.length===2 && window.__schoolLabels.some(x=>x.text==='1학년 1반' && x.font.includes('500 80px') && x.color==='#d6e0da') && window.__schoolLabels.some(x=>x.text==='홍길동' && x.font.includes('500 172px') && x.color==='#f0f4ef')"));
        if (failures.includes("Minimal glass captions share sharp, readable sans-serif typography")) console.log(await evaluate("window.__schoolLabels"));
        check("Gallery uses exactly one artwork spotlight", await evaluate("window.__schoolLightingShaders.includes('1') && window.__schoolLightingShaders.every(x=>!x || x==='1')"));
        check("Actual camera rotation is available for lap verification", await evaluate(`Boolean(${findWalk})`));
        if (!failures.includes("Actual camera rotation is available for lap verification")) {
          await cdp("Emulation.setDeviceMetricsOverride", { width: 960, height: 600, deviceScaleFactor: 1, mobile: false });
          await waitFor(() => evaluate(`(${findWalk})?.schoolSpotlightActive?.strength > .95`), 20000);
          check("Nearby artwork lights up after its delay", await evaluate(`(()=>{const walk=${findWalk};return walk.schoolSpotlight.distance<=4.4&&walk.schoolSpotlightActive.key===walk.schoolSpotlight.key&&walk.schoolSpotlightActive.dwell>=.95})()`));
          check("Only the viewed right-hand artwork is illuminated", await evaluate(`(()=>{const walk=${findWalk};return !walk.schoolSpotlightActive.inner&&walk.schoolSpotlightActive.key===walk.schoolTour.slot+':0'&&walk.schoolTour.phase==='view'})()`));
          await screenshot("school-single-spotlight");
          if (!process.argv.includes("--quick")) {
          const entranceAfterArrival = await evaluate(`(${findWalk}).schoolEntrance.elapsed`);
          const firstStop = await evaluate(`(${findWalk}).schoolTour.slot`);
          await waitFor(() => evaluate(`(${findWalk}).schoolTour.phase==='walk'`), 20000);
          check("Tour turns back to the corridor and walks between artworks", await evaluate(`(${findWalk}).schoolTour.view===0`));
          await screenshot("school-walking-skylight");
          await waitFor(() => evaluate(`(()=>{const walk=${findWalk};return walk.schoolTour.phase==='view'&&walk.schoolTour.slot>${firstStop}&&walk.schoolSpotlightActive.strength>.95})()`), 25000);
          check("Tour automatically stops at the next right-hand artwork", true);
          check("Entrance does not replay during the artwork tour", await evaluate(`(${findWalk}).schoolEntrance.phase==='done'&&(${findWalk}).schoolEntrance.elapsed===${entranceAfterArrival}`));
          await screenshot("school-next-artwork");
          await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: 480, y: 300 });
          // Inspect a real close look for label legibility and frame depth.
          await cdp("Input.dispatchMouseEvent", { type: "mousePressed", x: 600, y: 280, button: "left", clickCount: 1 });
          await cdp("Input.dispatchMouseEvent", { type: "mouseReleased", x: 600, y: 280, button: "left", clickCount: 1 });
          await sleep(1800);
          await screenshot("school-artwork-closeup");
          await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape" });
          await cdp("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape" });
          for (const direction of [1, -1]) {
            // Advance enough to cross a full lap even when the automatic tour
            // has moved on during the previous title's visible interval.
            await evaluate(`(()=>{const walk=${findWalk};walk.at+=${direction}*(Math.PI*4+.5);walk.target=walk.at;walk.moved=performance.now()})()`);
            await waitFor(() => evaluate("document.querySelector('.eqSSUG_roomCaptionCentre')?.getAttribute('aria-hidden') === 'false'"), 20000);
            check(`Title reappears after a full ${direction > 0 ? "forward" : "reverse"} camera lap`, true);
            await sleep(1400);
            await screenshot(direction > 0 ? "school-lap-title" : "school-reverse-lap-title");
            await waitFor(() => evaluate("document.querySelector('.eqSSUG_roomCaptionCentre')?.getAttribute('aria-hidden') === 'true'"), 15000);
            await sleep(1400);
            check("Title fades away again after the completed lap", await evaluate("getComputedStyle(document.querySelector('.eqSSUG_roomCaptionCentre')).opacity === '0'"));
          }
          }
        }
        await cdp("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
        await waitFor(() => evaluate(`(${findWalk})?.schoolTour?.phase==='view'`), 25000);
        await sleep(500);
        await screenshot("school-mobile");
        check("Mobile gallery fits without horizontal overflow", await evaluate("document.documentElement.scrollWidth <= innerWidth"));
        check("No runtime or asset errors", errors.length === 0);
      }
      writeFileSync(resolve(".qa/mirror-report.json"), JSON.stringify({ checks, errors, failures }, null, 2));
      if (errors.length) console.log(JSON.stringify(errors, null, 2));
    }
  } else {
    await cdp("Page.navigate", { url: base });
    await waitFor(() => evaluate("document.querySelector('.scene-ready') !== null"), 90000);
    check("3D canvas ready", await evaluate("!!document.querySelector('canvas') && !document.querySelector('.loading-screen')"));
    check("No buttons, menus, dialogs or interactive links", await evaluate("document.querySelectorAll('button, a, nav, dialog, input, [role=button]').length === 0"));
    check("Exhibition fills the entire display", await evaluate("(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return Math.abs(r.width-innerWidth)<2 && Math.abs(r.height-innerHeight)<2})()"));
    check("Six local artwork images", await evaluate("Promise.all(['playground','classroom','library','forest','stage','choir'].map(x=>fetch('/artworks/'+x+'.svg').then(r=>r.ok))).then(x=>x.every(Boolean))"));
    await screenshot("desktop-entry");
    await cdp("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleep(400);
    await screenshot("mobile-entry");
    check("Mobile canvas fills viewport without overflow", await evaluate("document.documentElement.scrollWidth <= innerWidth && Math.abs(document.querySelector('canvas').getBoundingClientRect().height-innerHeight)<2"));
    await cdp("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
    await sleep(300);
    await screenshot("signage-entry");
    await cdp("Emulation.setDeviceMetricsOverride", { width: 960, height: 600, deviceScaleFactor: 1, mobile: false });
    await waitFor(() => evaluate("document.querySelector('main').dataset.phase === 'artwork'"), 60000);
    check("Tour starts automatically without any input", true);
    await screenshot("artwork-1");
    if (!process.argv.includes("--quick")) {
      const seen = new Set([await evaluate("document.querySelector('.artwork-caption h2').textContent")]);
      await waitFor(async () => {
        const state = await evaluate("({phase:document.querySelector('main').dataset.phase,title:document.querySelector('.artwork-caption h2')?.textContent})");
        if (state.phase === "artwork" && state.title && !seen.has(state.title)) {
          seen.add(state.title); console.log(`Artwork ${seen.size}: ${state.title}`);
          await screenshot(`artwork-${seen.size}`);
        }
        if (state.phase === "closing") seen.add("closing");
        return seen.has("closing") && state.phase === "intro";
      }, 240000);
      check("Six artworks and closing appear, then tour loops automatically", seen.size === 7);
    }
    check("No runtime or asset errors", errors.length === 0);
    writeFileSync(resolve(process.argv.includes("--quick") ? ".qa/browser-report-quick.json" : ".qa/browser-report.json"), JSON.stringify({ checks, errors, failures }, null, 2));
    if (errors.length) console.log(JSON.stringify(errors, null, 2));
  }
} finally {
  if (socket?.readyState === WebSocket.OPEN) { await cdp("Browser.close").catch(() => {}); socket.close(); }
  chrome.kill();
}
if (failures.length) process.exitCode = 1;
