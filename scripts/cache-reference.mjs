import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const origin = "https://shutabug.com";
const directory = path.resolve(".reference-cache");
await mkdir(directory, { recursive: true });
const queue = ["/"];
const seen = new Set();
let downloaded = 0;

async function cache(resourcePath) {
  const key = createHash("sha256").update(resourcePath).digest("hex");
  let body, contentType;
  try {
    const metadata = JSON.parse(await readFile(path.join(directory, `${key}.json`), "utf8"));
    body = await readFile(path.join(directory, `${key}.body`)); contentType = metadata.contentType;
  } catch {
    const response = await fetch(new URL(resourcePath, origin), { signal: AbortSignal.timeout(30000) });
    if (!response.ok) return;
    body = Buffer.from(await response.arrayBuffer());
    contentType = response.headers.get("content-type") || "application/octet-stream";
    await Promise.all([
      writeFile(path.join(directory, `${key}.body`), body),
      writeFile(path.join(directory, `${key}.json`), JSON.stringify({ status: response.status, contentType, path: resourcePath })),
    ]);
    downloaded++;
  }
  if (!/html|javascript|text\/css/.test(contentType)) return;
  const source = body.toString("utf8");
  for (const match of source.matchAll(/(?:src|href)=["'](\/[^"'<> ]+)["']|["'`](\/_next\/static\/[^"'`<> ]+)["'`]/g)) {
    const value = (match[1] || match[2]).replaceAll("&amp;", "&");
    if (/\.(?:js|css|woff2?|png|jpe?g|webp|avif|svg|ico)(?:\?|$)/i.test(value)) queue.push(value);
  }
  if (/javascript/.test(contentType)) {
    for (const match of source.matchAll(/["'`]([0-9][a-z0-9_~-]{7,45}\.(?:js|css))["'`]/g)) {
      queue.push(`/_next/static/immutable/chunks/${match[1]}`);
    }
  }
  if (/text\/css/.test(contentType)) {
    for (const match of source.matchAll(/url\(["']?([^\)"']+)["']?\)/g)) {
      if (match[1].startsWith("data:")) continue;
      const url = new URL(match[1], new URL(resourcePath, origin));
      if (url.origin === origin) queue.push(url.pathname + url.search);
    }
  }
}

while (queue.length && seen.size < 350) {
  const batch = [];
  while (batch.length < 6 && queue.length) {
    const resource = queue.shift();
    if (seen.has(resource)) continue;
    seen.add(resource);
    batch.push(cache(resource).catch(error => console.log(`Deferred ${resource}: ${error.message}`)));
  }
  await Promise.all(batch);
  console.log(`Cached ${seen.size} resources (${downloaded} downloaded), ${queue.length} queued`);
}
console.log("Original public page and first-party assets saved to .reference-cache.");
