// Draws a fighter's portrait as low-resolution pixel art on a canvas,
// getting coarser and more battered at each damage stage.

export type DamageStage = 0 | 1 | 2;

// Canvas resolution per stage; fewer pixels reads as more beaten up.
const STAGE_SIZE: Record<DamageStage, [number, number]> = {
  0: [32, 40],
  1: [26, 32],
  2: [20, 25],
};

const STAGE_FILTER: Record<DamageStage, string> = {
  0: "none",
  1: "saturate(0.6) contrast(1.1)",
  2: "grayscale(0.7) sepia(0.4) contrast(1.3) brightness(0.85)",
};

export function stageForHealth(health: number): DamageStage {
  if (health > 66) return 0;
  if (health > 33) return 1;
  return 2;
}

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

// Small deterministic generator so each fighter's bruises stay put between redraws.
function seeded(seed: string) {
  let s = [...seed].reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) >>> 0, 7) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

function drawInitials(ctx: CanvasRenderingContext2D, w: number, h: number, initials: string, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#fff";
  ctx.font = `bold ${Math.round(w * 0.44)}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(initials, w / 2, h / 2);
}

function drawCover(ctx: CanvasRenderingContext2D, w: number, h: number, img: HTMLImageElement) {
  // Crop to the canvas aspect, biased toward the top where faces sit.
  const target = w / h;
  let sw = img.naturalWidth;
  let sh = sw / target;
  if (sh > img.naturalHeight) {
    sh = img.naturalHeight;
    sw = sh * target;
  }
  const sx = (img.naturalWidth - sw) / 2;
  const sy = (img.naturalHeight - sh) * 0.15;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
}

function drawDamage(ctx: CanvasRenderingContext2D, w: number, h: number, stage: DamageStage, seed: string) {
  if (stage === 0) return;
  const rand = seeded(seed);
  const px = (fx: number, fy: number, color: string, size = 1) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(fx * w), Math.floor(fy * h), size, size);
  };

  // Bruises around the face area.
  const bruises = stage === 1 ? 2 : 4;
  for (let i = 0; i < bruises; i++) {
    const bx = 0.3 + rand() * 0.4;
    const by = 0.2 + rand() * 0.25;
    px(bx, by, "rgba(91, 33, 182, 0.55)", 2);
    px(bx + 1 / w, by + 1 / h, "rgba(190, 24, 93, 0.45)", 1);
  }

  // Cracks across the frame.
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.lineWidth = 1;
  const cracks = stage === 1 ? 1 : 3;
  for (let i = 0; i < cracks; i++) {
    let x = Math.floor(rand() * w);
    let y = 0;
    ctx.beginPath();
    ctx.moveTo(x + 0.5, y);
    while (y < h) {
      x += Math.round((rand() - 0.5) * 3);
      y += 2 + Math.floor(rand() * 3);
      ctx.lineTo(x + 0.5, y);
    }
    ctx.stroke();
  }

  if (stage === 2) {
    // Black eye and a red tint.
    px(0.36, 0.3, "rgba(17, 24, 39, 0.8)", 2);
    ctx.fillStyle = "rgba(220, 38, 38, 0.18)";
    ctx.fillRect(0, 0, w, h);
  }
}

export async function drawPortrait(
  canvas: HTMLCanvasElement,
  src: string | undefined,
  initials: string,
  color: string,
  stage: DamageStage = 0,
) {
  const [w, h] = STAGE_SIZE[stage];
  const img = src ? await loadImage(src) : null;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.filter = STAGE_FILTER[stage];
  if (img) drawCover(ctx, w, h, img);
  else drawInitials(ctx, w, h, initials, color);
  ctx.filter = "none";
  drawDamage(ctx, w, h, stage, initials + color);
}
