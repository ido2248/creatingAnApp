import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Local image store.
 *
 * YGOPRODeck rules: images must be downloaded ONCE and re-hosted by us,
 * never hotlinked. Every image is fetched from images.ygoprodeck.com at most
 * one time, written to disk, and served from disk forever after.
 */

export type ImageSize = "full" | "small";

const STORE_DIR = path.join(process.cwd(), "card-images");
const REMOTE: Record<ImageSize, string> = {
  full: "https://images.ygoprodeck.com/images/cards",
  small: "https://images.ygoprodeck.com/images/cards_small",
};

// Never start more than one remote download every 150 ms (≤ ~7 req/s),
// far below YGOPRODeck's 20 req/s limit, even if many thumbnails load at once.
const MIN_GAP_MS = 150;
let nextSlot = 0;
async function throttle() {
  const now = Date.now();
  const wait = Math.max(0, nextSlot - now);
  nextSlot = Math.max(now, nextSlot) + MIN_GAP_MS;
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
}

// If the same image is requested twice while downloading, share one download.
const inFlight = new Map<string, Promise<Buffer>>();

function filePath(id: string, size: ImageSize) {
  return path.join(STORE_DIR, size, `${id}.jpg`);
}

async function download(id: string, size: ImageSize): Promise<Buffer> {
  await throttle();
  const res = await fetch(`${REMOTE[size]}/${id}.jpg`);
  if (!res.ok) throw new Error(`Image ${id} (${size}) download failed: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());

  const dest = filePath(id, size);
  await mkdir(path.dirname(dest), { recursive: true });
  // Write to a temp file first so a crash never leaves a half-written image.
  const tmp = `${dest}.${process.pid}.tmp`;
  await writeFile(tmp, buf);
  await rename(tmp, dest);
  return buf;
}

export function isValidImageId(id: string) {
  return /^\d{1,12}$/.test(id);
}

export async function getCardImage(id: string, size: ImageSize): Promise<Buffer> {
  try {
    return await readFile(filePath(id, size));
  } catch {
    // Not stored yet → download once.
  }

  const key = `${size}/${id}`;
  let job = inFlight.get(key);
  if (!job) {
    job = download(id, size).finally(() => inFlight.delete(key));
    inFlight.set(key, job);
  }
  return job;
}
