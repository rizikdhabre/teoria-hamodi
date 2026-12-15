export const BASE = '/films/m4/';
export const LAST = 382;
export const PREVIEW = 'entry.webp';
const PREVIEW_STEP = 6;
const PREVIEW_ROWS = 5;
const ENTRY_COLUMNS = 5;
const EXIT_COLUMNS = 8;
// Both sheets include the boundary frame for blending across the join.
const JOIN = ENTRY_COLUMNS * PREVIEW_ROWS - 1;
const POSES = [0, 120, 298, LAST];
export const GROUP = 48;
const STEP = 3;
const AHEAD = 18;
const PER_SHEET = 6;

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
        priority: fill ? 'low' : 'high',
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
  let entry;
  let exit;
  let poses;
  let still;
  let stillPage;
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
    const pose = POSES.indexOf(index);
    const page = Math.floor(index / PER_SHEET);
    const exact = stream?.ready.get(index);
    const hasPose = pose !== -1 && poses;
    const base = index - (index % STEP);
    const before = stream?.ready.get(base);
    const after = stream?.ready.get(base + STEP);
    const quality =
      hasPose || page === stillPage ? 4 : exact ? 3 : before && after ? 2 : 1;
    if (index === lastIndex && quality <= lastQuality) return;

    if (hasPose) draw(poses, pose, 2, 2);
    else if (page === stillPage) draw(still, index % PER_SHEET, 2, 3);
    else if (exact) draw(exact);
    else if (before && after) {
      draw(before);
      ctx.globalAlpha = (index - base) / STEP;
      draw(after);
      ctx.globalAlpha = 1;
    } else {
      // Either small sheet can play synchronously if the HD decoder falls behind.
      const sample = Math.floor(index / PREVIEW_STEP);
      const opening = sample < JOIN;
      const sheet = opening ? entry : exit;
      if (!sheet) return;
      const tile = opening ? sample : sample - JOIN;
      const columns = opening ? ENTRY_COLUMNS : EXIT_COLUMNS;
      const mix = (index % PREVIEW_STEP) / PREVIEW_STEP;
      draw(sheet, tile, columns, PREVIEW_ROWS);
      if (mix && tile + 1 < columns * PREVIEW_ROWS) {
        ctx.globalAlpha = mix;
        draw(sheet, tile + 1, columns, PREVIEW_ROWS);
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

  // Large HD sheets never compete with the moving sequence for decoders.
  // The four main stops are ready together, other stops sharpen on demand.
  async function sharpen(page) {
    const image = new Image();
    image.decoding = 'async';
    image.fetchPriority = page == null ? 'high' : 'auto';
    image.src = BASE + (page == null ? 'keyframes' : 'turn-' + page) + '.webp';
    try {
      await image.decode();
    } catch {
      return;
    }
    if (disposed) return;
    if (page == null) poses = image;
    else if (page === Math.floor(Math.round(cursor) / PER_SHEET)) {
      still = image;
      stillPage = page;
    }
    paint(Math.round(cursor));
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
    else {
      lastTime = null;
      const index = Math.round(cursor);
      const page = Math.floor(index / PER_SHEET);
      if (!POSES.includes(index) && page !== stillPage)
        timer = setTimeout(() => sharpen(page), 100);
    }
  }

  function schedule() {
    clearTimeout(timer);
    if (raf == null) raf = requestAnimationFrame(tick);
  }

  // Only the 91 KB opening is preloaded with the page. Give both short
  // sequences a head start without blocking on a stalled download.
  function startStream() {
    if (disposed || stream) return;
    stream = createStream(refresh);
    sharpen();
    refresh();
  }
  const deadline = setTimeout(startStream, 1200);
  function loadPreview(name) {
    const image = new Image();
    image.fetchPriority = 'high';
    image.onload = () => {
      if (disposed) return;
      if (name === PREVIEW) entry = image;
      else exit = image;
      paint(Math.round(cursor));
      if (entry && exit) startStream();
    };
    image.onerror = startStream;
    image.src = BASE + name;
  }
  loadPreview(PREVIEW);
  loadPreview('exit.webp');
  schedule();
  const unsubscribe = frame.on('change', schedule);
  return () => {
    disposed = true;
    unsubscribe();
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    clearTimeout(deadline);
    stream?.close();
  };
}
