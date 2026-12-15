export const BASE = '/films/m4/';
export const LAST = 382;
export const PREVIEW = 'sweep.webp';
const COLUMNS = 8;
const ROWS = 6;
const LAST_TILE = COLUMNS * ROWS - 1;
export const FRONT = 120;
export const GROUP = 48;
const STEP = 3;
const AHEAD = 18;
export const stillUrl = (index) => BASE + 'stills/' + index + '.webp';

// Keep the drift tied to the finger, with a short coast at the end of a
// flick. Bound the distance travelled during a missed animation tick.
export function advance(position, target, elapsed) {
  const distance = target - position;
  if (Math.abs(distance) < 0.45) return target;
  const ms = Math.min(elapsed, 240);
  const step = Math.abs(distance) * (1 - Math.exp(-ms / 90));
  // Long flicks can cross an entire scene. Catch up before the handoff.
  const limit = Math.max(
    ms * 0.18,
    Math.abs(distance) * Math.min(ms / 300, 0.45)
  );
  return position + Math.sign(distance) * Math.min(step, limit);
}

// Each file is a run of standard WebPs. Reading their RIFF lengths lets us
// fetch a whole second at a time but decode only a short, sliding window.
export function unpack(buffer, group, fill, frames) {
  const data = new DataView(buffer);
  let offset = 0;
  const end = Math.min((group + 1) * GROUP, LAST + 1);
  for (let i = group * GROUP; i < end; i++) {
    const isIntermediate = i % STEP !== 0;
    if (isIntermediate !== fill) continue;
    const size = data.getUint32(offset + 4, true) + 8;
    frames[i] = new Blob([new Uint8Array(buffer, offset, size)], {
      type: 'image/webp',
    });
    offset += size;
  }
}

async function decodeFrame(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file);
    } catch {
      // Some browsers support ImageBitmap but reject WebP blobs.
    }
  }
  const image = new Image();
  image.src = URL.createObjectURL(file);
  try {
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(image.src);
  }
}

function createStream(refresh) {
  const files = [];
  const ready = new Map();
  const pending = new Set();
  const requested = new Set();
  const controller = new AbortController();
  let loading = 0;
  const { signal } = controller;

  function request(group, fill) {
    if (loading >= 2 || group < 0 || group * GROUP > LAST) return;
    const name = (fill ? 'fill-' : 'track-') + group + '.bin';
    if (requested.has(name)) return;
    requested.add(name);
    loading++;
    download(name, group, fill);
  }

  async function download(name, group, fill) {
    try {
      const response = await fetch(BASE + name, {
        signal,
        priority: 'low',
      });
      if (!response.ok) return;
      const bytes = await response.arrayBuffer();
      if (!signal.aborted) unpack(bytes, group, fill, files);
    } catch {
      // The preview stays available even if a request fails.
    } finally {
      loading--;
      if (!signal.aborted) refresh();
    }
  }

  function queue(i) {
    if (!files[i] || ready.has(i) || pending.has(i) || pending.size >= 4)
      return;
    pending.add(i);
    decode(i);
  }

  async function decode(i) {
    try {
      const bitmap = await decodeFrame(files[i]);
      if (signal.aborted) bitmap.close?.();
      else ready.set(i, bitmap);
    } catch {
      files[i] = null;
    }
    pending.delete(i);
    if (!signal.aborted) refresh();
  }

  function seek(index, direction) {
    const group = Math.floor(index / GROUP);
    // Keep bandwidth on the current turn and its neighbor. Each completion
    // rechecks direction rather than working through a stale download queue.
    request(group, false);
    request(group + direction, false);
    request(group, true);
    if (index !== 0) request(group + direction, true);
    for (const [i, bitmap] of ready) {
      const distance = (i - index) * direction;
      if (distance < -6 || distance > AHEAD) {
        ready.delete(i);
        bitmap.close?.();
      }
    }
    // The track covers every third frame first. Fill the gaps from the
    // second file while the visitor is approaching them.
    const base = index - (index % STEP);
    queue(index);
    queue(base);
    queue(base + STEP);
    for (let i = 1; i <= AHEAD && pending.size < 4; i++) {
      if ((index + i * direction) % STEP === 0) queue(index + i * direction);
    }
    for (let i = 1; i <= AHEAD && pending.size < 4; i++)
      queue(index + i * direction);
  }

  // This is the tightest close-up. Warm its motion frames alongside the
  // opening so the grille stays detailed when the swipe passes the front.
  request(Math.floor(FRONT / GROUP), false);

  return {
    ready,
    seek,
    close() {
      controller.abort();
      for (const bitmap of ready.values()) bitmap.close?.();
      ready.clear();
    },
  };
}

export function mountFilm(canvas, frame, rendered) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;
  let stream;
  let preview;
  // Keep only the front pose and the last stop decoded.
  const stills = new Map();
  let pendingStill;
  let timer;
  let raf;
  let lastTime;
  let cursor = frame.get();
  let direction = 1;
  let disposed = false;
  let lastIndex;
  let lastQuality = 0;

  function draw(image, tile = 0, columns = 1, rows = 1) {
    const w = (image.naturalWidth || image.width) / columns;
    const h = (image.naturalHeight || image.height) / rows;
    ctx.drawImage(
      image,
      (tile % columns) * w,
      Math.floor(tile / columns) * h,
      w,
      h,
      0,
      0,
      canvas.width,
      canvas.height
    );
  }

  function paint(index) {
    // Don't flash a sharp still for a single tick on the way past it.
    const still = index === Math.round(frame.get()) && stills.get(index);
    const exact = stream?.ready.get(index);
    const base = index - (index % STEP);
    const before = stream?.ready.get(base);
    const after = stream?.ready.get(base + STEP);
    const quality = still ? 4 : exact ? 3 : before && after ? 2 : 1;
    if (index === lastIndex && quality <= lastQuality) return;

    if (still) draw(still);
    else if (exact) draw(exact);
    else if (before && after) {
      draw(before);
      ctx.globalAlpha = (index - base) / STEP;
      draw(after);
      ctx.globalAlpha = 1;
    } else {
      // The full arc fits in one image. Blend neighboring angles at the
      // current scroll position even if all frame requests are still pending.
      if (!preview) return;
      const sample = (index * LAST_TILE) / LAST;
      const tile = Math.floor(sample);
      draw(preview, tile, COLUMNS, ROWS);
      if (tile < LAST_TILE && sample > tile) {
        ctx.globalAlpha = sample - tile;
        draw(preview, tile + 1, COLUMNS, ROWS);
        ctx.globalAlpha = 1;
      }
    }

    lastIndex = index;
    lastQuality = quality;
    rendered.set(index);
    if (!canvas.dataset.decoded) canvas.dataset.decoded = 'true';
  }

  function refresh() {
    const index = Math.round(cursor);
    stream?.seek(index, direction);
    paint(index);
  }

  // The head-on shot is already preloaded in the page. For every other
  // stop request just one full-size frame while the car is still coasting.
  async function sharpen(index) {
    if (disposed || stills.has(index) || index === 0) return;
    const image = new Image();
    image.fetchPriority = 'high';
    image.decoding = 'async';
    if (index !== FRONT) {
      pendingStill?.removeAttribute('src');
      pendingStill = image;
    }
    image.src = stillUrl(index);
    try {
      await image.decode();
    } catch {
      return;
    }
    if (disposed || (index !== FRONT && pendingStill !== image)) return;
    if (index !== FRONT) {
      pendingStill = null;
      for (const key of stills.keys()) {
        if (key !== FRONT) stills.delete(key);
      }
    }
    stills.set(index, image);
    if (Math.round(cursor) === index) paint(index);
  }

  function retarget() {
    const target = Math.round(frame.get());
    clearTimeout(timer);
    if (target && target !== FRONT && !stills.has(target))
      timer = setTimeout(() => sharpen(target), 110);
    schedule();
  }

  function tick(time) {
    raf = null;
    const target = frame.get();
    if (target !== cursor) {
      direction = Math.sign(target - cursor);
      cursor = advance(cursor, target, lastTime == null ? 16 : time - lastTime);
    }
    lastTime = time;
    refresh();
    if (cursor !== target) schedule();
    else lastTime = null;
  }

  function schedule() {
    if (raf == null) raf = requestAnimationFrame(tick);
  }

  // Give the sweep priority, but start the other sources independently
  // if the preview fails to arrive.
  function startStream() {
    if (disposed || stream) return;
    stream = createStream(refresh);
    refresh();
  }
  const deadline = setTimeout(startStream, 1200);
  const image = new Image();
  image.fetchPriority = 'high';
  image.onload = () => {
    if (disposed) return;
    preview = image;
    paint(Math.round(cursor));
    startStream();
  };
  image.onerror = startStream;
  image.src = BASE + PREVIEW;
  sharpen(FRONT);
  retarget();
  const unsubscribe = frame.on('change', retarget);
  return () => {
    disposed = true;
    unsubscribe();
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    clearTimeout(deadline);
    image.onload = image.onerror = null;
    pendingStill?.removeAttribute('src');
    stills.clear();
    stream?.close();
  };
}
