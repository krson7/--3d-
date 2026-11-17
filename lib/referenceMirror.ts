import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { themedBody } from "./schoolGalleryTheme";

const ORIGIN = "https://shutabug.com";
const cacheDirectory = path.join(process.cwd(), ".reference-cache");

interface CachedResource {
  status: number;
  contentType: string;
  path: string;
}

/** Serve the public reference with a local school colour treatment. */
export async function serveReference(request: Request, headOnly = false) {
  const incoming = new URL(request.url);
  const pathname = incoming.pathname.replace(/^\/__reference(?=\/)/, "").replace(/^\/__school\/v\d+(?=\/_next\/)/, "");
  // The exhibition is a single page. Commerce, accounts and detail routes do
  // not contact the upstream site, and its UI receives minimal local defaults.
  if (pathname === "/api/auth/me") return Response.json({ customer: null });
  if (pathname === "/api/customers/me") return Response.json({ user: null, customer: null, cart: { items: [] } });
  if (pathname === "/api/pricing/fx-rates") return Response.json({ base: "USD", rates: { USD: 1 }, rules: {} });
  if (pathname === "/api/search") return Response.json({ entries: [] });
  if (pathname.startsWith("/api/")) return new Response(null, { status: 204 });
  const isAsset = pathname.startsWith("/_next/") || /\.(?:ico|png|jpe?g|gif|svg|webp|avif|woff2?|ttf|webmanifest|wasm|glb|gltf|bin)$/i.test(pathname);
  if (pathname !== "/" && !isAsset) return Response.redirect(new URL("/", incoming.origin), 307);
  // Set pathname on a fixed origin; never resolve a user-controlled hostname.
  const upstream = new URL(ORIGIN);
  upstream.pathname = pathname;
  upstream.search = incoming.search;
  const resourcePath = upstream.pathname + upstream.search;
  const key = createHash("sha256").update(resourcePath).digest("hex");
  const bodyPath = path.join(cacheDirectory, `${key}.body`);
  const metadataPath = path.join(cacheDirectory, `${key}.json`);
  const isFlight = request.headers.has("rsc") || request.headers.has("next-router-prefetch");

  if (!isFlight) {
    try {
      const [body, metadata] = await Promise.all([readFile(bodyPath), readFile(metadataPath, "utf8")]);
      const cached: CachedResource = JSON.parse(metadata);
      return new Response(headOnly ? null : themedBody(new Uint8Array(body), cached.contentType), {
        status: cached.status,
        headers: { "content-type": cached.contentType, "cache-control": "no-cache" },
      });
    } catch { /* Fetch an uncached public resource on demand. */ }
  }

  const headers = new Headers();
  for (const name of ["accept", "user-agent", "rsc", "next-router-state-tree", "next-router-prefetch", "next-url"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  try {
    const response = await fetch(upstream, { headers, redirect: "follow", signal: AbortSignal.timeout(30000), cache: "no-store" });
    const body = new Uint8Array(await response.arrayBuffer());
    const contentType = response.headers.get("content-type") ?? "application/octet-stream";
    if (response.ok && !isFlight) {
      await mkdir(cacheDirectory, { recursive: true });
      await Promise.all([
        writeFile(bodyPath, body),
        writeFile(metadataPath, JSON.stringify({ status: response.status, contentType, path: resourcePath } satisfies CachedResource)),
      ]);
    }
    const outgoing = new Headers({ "content-type": contentType, "cache-control": "no-cache" });
    const vary = response.headers.get("vary");
    if (vary) outgoing.set("vary", vary);
    return new Response(headOnly ? null : themedBody(body, contentType), { status: response.status, headers: outgoing });
  } catch (error) {
    console.error("Reference resource unavailable:", resourcePath, error instanceof Error ? error.message : "Network error");
    return new Response("The original public resource is temporarily unavailable.", { status: 502 });
  }
}
