import { serveReference } from "@/lib/referenceMirror";

export async function GET(request: Request) {
  return serveReference(request);
}

export async function HEAD(request: Request) {
  return serveReference(request, true);
}
