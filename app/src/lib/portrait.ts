// Draws a fighter's portrait as low-resolution pixel art on a canvas.

export const PORTRAIT_W = 32;
export const PORTRAIT_H = 40;

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

function loadImage(src: string): Promise<HTMLImageElement | null> {
  let cached = imageCache.get(src);
  if (!cached) {
    cached = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
    imageCache.set(src, cached);
  }
  return cached;
}

function drawInitials(ctx: CanvasRenderingContext2D, initials: string, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, PORTRAIT_W, PORTRAIT_H);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 14px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(initials, PORTRAIT_W / 2, PORTRAIT_H / 2);
}

function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  // Crop to the canvas aspect, biased toward the top where faces sit.
  const target = PORTRAIT_W / PORTRAIT_H;
  let sw = img.naturalWidth;
  let sh = sw / target;
  if (sh > img.naturalHeight) {
    sh = img.naturalHeight;
    sw = sh * target;
  }
  const sx = (img.naturalWidth - sw) / 2;
  const sy = (img.naturalHeight - sh) * 0.15;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, PORTRAIT_W, PORTRAIT_H);
}

export async function drawPortrait(
  canvas: HTMLCanvasElement,
  src: string | undefined,
  initials: string,
  color: string,
) {
  canvas.width = PORTRAIT_W;
  canvas.height = PORTRAIT_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = true;
  const img = src ? await loadImage(src) : null;
  if (img) drawCover(ctx, img);
  else drawInitials(ctx, initials, color);
}
