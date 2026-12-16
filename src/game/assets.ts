import type { MissionId } from './types';

export const GAME_ASSETS = {
  mapBg: '/src/assets/images/oakhaven_map_bg_1795634986949.jpg',
  scenes: {
    1: '/src/assets/images/scene1_plaza_1795634987735.jpg',
    2: '/src/assets/images/scene2_alley_1795634988049.jpg',
    3: '/src/assets/images/scene3_library_1795634988930.jpg',
    4: '/src/assets/images/scene4_workshop_1795634989126.jpg',
    5: '/src/assets/images/scene5_fountain_1795634989417.jpg',
    6: '/src/assets/images/scene6_tower_1795634990520.jpg',
  } as Record<MissionId, string>,
  portraits: {
    leo: '/src/assets/images/leo_vance_portrait_clean_1795700463295.jpg',
    samu: '/src/assets/images/samu_portrait_1795634991506.jpg',
  },
  sprites: {
    leo: '/src/assets/images/leo_vance_sprite_1795634992120.jpg',
    samu: '/src/assets/images/samu_sprite_1795635005815.jpg',
  },
  sealCrest: '/src/assets/images/raven_seal_crest_1795634992644.jpg',
  hintCoin: '/src/assets/images/raven_hint_coin_1795700466387.jpg',
  puzzle2Engraving: '/src/assets/images/puzzle2_engraving_orig_1795634994466.jpg',
} as const;

const imageCache = new Map<string, HTMLImageElement>();
const spriteCanvasCache = new Map<string, HTMLCanvasElement>();

export function loadImageAsset(src: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Flood-fills exterior near-white background pixels from image borders
 * so interior whites (shirt collars, eyes, paper) remain completely opaque.
 */
export async function loadTransparentSprite(src: string): Promise<HTMLCanvasElement> {
  const cached = spriteCanvasCache.get(src);
  if (cached) return cached;

  const img = await loadImageAsset(src);
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;

  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  const isNearWhite = (idx: number) => {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    return min > 218 && max - min < 26;
  };

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const enqueueIfBg = (x: number, y: number) => {
    const pos = y * w + x;
    if (visited[pos]) return;
    const idx = pos * 4;
    if (isNearWhite(idx)) {
      visited[pos] = 1;
      queue[tail++] = pos;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueueIfBg(x, 0);
    enqueueIfBg(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enqueueIfBg(0, y);
    enqueueIfBg(w - 1, y);
  }

  while (head < tail) {
    const pos = queue[head++];
    data[pos * 4 + 3] = 0;

    const x = pos % w;
    const y = (pos - x) / w;

    if (x > 0) enqueueIfBg(x - 1, y);
    if (x + 1 < w) enqueueIfBg(x + 1, y);
    if (y > 0) enqueueIfBg(x, y - 1);
    if (y + 1 < h) enqueueIfBg(x, y + 1);
  }

  // Softly feather 1px boundary pixels next to cleared background
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const pos = y * w + x;
      if (visited[pos]) continue;
      const idx = pos * 4;
      const luma = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
      if (luma > 205) {
        const hasClearedNeighbor =
          visited[pos - 1] ||
          visited[pos + 1] ||
          visited[pos - w] ||
          visited[pos + w];
        if (hasClearedNeighbor) {
          data[idx + 3] = Math.round(data[idx + 3] * 0.45);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  spriteCanvasCache.set(src, off);
  return off;
}
