/**
 * Fetches files in parallel with byte progress. Returns one promise per file.
 * Progress (0 → 1) is bytes against Content-Length; if some file has no length,
 * finished files are counted instead. It never goes backwards.
 */
export function fetchBlobs(urls: string[], onProgress: (p: number) => void): Promise<Blob>[] {
  const loaded = urls.map(() => 0);
  const totals = urls.map(() => 0);
  const finished = urls.map(() => false);
  let best = 0;

  const report = () => {
    const known = totals.every((t) => t > 0);
    const p = known
      ? loaded.reduce((a, b) => a + b, 0) / totals.reduce((a, b) => a + b, 0)
      : finished.filter(Boolean).length / urls.length;
    best = Math.max(best, Math.min(1, p));
    onProgress(best);
  };

  const promises = urls.map(async (url, i) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
    totals[i] = Number(res.headers.get("Content-Length")) || 0;
    const type = res.headers.get("Content-Type") ?? "";
    if (!res.body) {
      const blob = await res.blob();
      loaded[i] = totals[i] = blob.size;
      finished[i] = true;
      report();
      return blob;
    }
    const reader = res.body.getReader();
    const chunks: BlobPart[] = [];
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value as unknown as BlobPart);
      loaded[i] += value.length;
      report();
    }
    finished[i] = true;
    report();
    return new Blob(chunks, { type });
  });
  // Avoid unhandled-rejection noise: the caller awaits and handles the errors.
  promises.forEach((p) => p.catch(() => undefined));
  return promises;
}

/** Turns a blob into an object URL and waits until the browser has decoded it. */
export async function blobToDecodedUrl(blob: Blob, track: string[]): Promise<string> {
  const url = URL.createObjectURL(blob);
  track.push(url);
  const img = new Image();
  img.src = url;
  await img.decode();
  return url;
}

export function loadFonts(specs: string[]): Promise<unknown> {
  return Promise.all(specs.map((s) => document.fonts.load(s)));
}
