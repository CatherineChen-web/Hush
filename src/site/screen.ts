import { C, findById, type FindId, type ObjectId } from './data';
import type { ScreenMode } from './store';

const FONT = "'Fredoka', 'Plus Jakarta Sans', system-ui, sans-serif";
const ZH_FONT = "'Noto Sans SC', 'Microsoft YaHei', 'PingFang SC', sans-serif";

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A child's-eye "photo" of a toybox object, drawn flat so it reads at thumbnail size. */
export function drawPhoto(ctx: CanvasRenderingContext2D, id: ObjectId, s: number) {
  const k = s / 512;
  ctx.save();
  ctx.scale(k, k);
  // floor and wall, like a picture taken on a play mat
  ctx.fillStyle = '#CFE6F5';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#BFDDB0';
  ctx.fillRect(0, 330, 512, 182);
  ctx.fillStyle = 'rgba(35,48,31,0.12)';
  ctx.beginPath();
  ctx.ellipse(256, 410, 140, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  if (id === 'bottle') {
    ctx.fillStyle = '#1F5FC4';
    roundRect(ctx, 226, 96, 60, 46, 12);
    ctx.fill();
    ctx.fillStyle = '#5FA2F5';
    roundRect(ctx, 186, 132, 140, 278, 56);
    ctx.fill();
    ctx.fillStyle = C.paper;
    roundRect(ctx, 186, 236, 140, 70, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    roundRect(ctx, 206, 160, 22, 70, 11);
    ctx.fill();
  } else if (id === 'hibiscus') {
    ctx.strokeStyle = C.green;
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(256, 420);
    ctx.quadraticCurveTo(240, 340, 256, 260);
    ctx.stroke();
    ctx.fillStyle = C.green;
    ctx.beginPath();
    ctx.ellipse(196, 360, 54, 22, -0.5, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.fillStyle = i % 2 ? '#E0382E' : '#EE4A3D';
      ctx.beginPath();
      ctx.ellipse(256 + Math.cos(a) * 70, 210 + Math.sin(a) * 70, 78, 56, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#9C1E1A';
    ctx.beginPath();
    ctx.arc(256, 210, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = C.yellow;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(256, 210);
    ctx.lineTo(312, 140);
    ctx.stroke();
    ctx.fillStyle = C.yellow;
    ctx.beginPath();
    ctx.arc(316, 134, 16, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'cat') {
    ctx.fillStyle = '#F0A04B';
    ctx.beginPath();
    ctx.moveTo(150, 190);
    ctx.lineTo(180, 80);
    ctx.lineTo(240, 150);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(362, 190);
    ctx.lineTo(332, 80);
    ctx.lineTo(272, 150);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(256, 250, 130, 116, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FBE3C4';
    ctx.beginPath();
    ctx.ellipse(256, 300, 66, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.ellipse(206, 236, 14, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(306, 236, 14, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.pink;
    ctx.beginPath();
    ctx.moveTo(244, 280);
    ctx.lineTo(268, 280);
    ctx.lineTo(256, 294);
    ctx.fill();
  } else if (id === 'ball') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(256, 270, 140, 0, Math.PI * 2);
    ctx.clip();
    const bands = [C.red, C.paper, C.yellow, C.paper, C.blue];
    bands.forEach((b, i) => {
      ctx.fillStyle = b;
      ctx.fillRect(116, 130 + i * 56, 280, 57);
    });
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(206, 200, 30, 18, -0.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // knife on a chopping board
    ctx.fillStyle = '#D9A66B';
    roundRect(ctx, 70, 250, 372, 160, 30);
    ctx.fill();
    ctx.fillStyle = '#C7CDD3';
    ctx.beginPath();
    ctx.moveTo(110, 320);
    ctx.lineTo(300, 300);
    ctx.lineTo(300, 342);
    ctx.quadraticCurveTo(180, 350, 110, 320);
    ctx.fill();
    ctx.fillStyle = '#6B4325';
    roundRect(ctx, 296, 298, 130, 46, 20);
    ctx.fill();
  }
  ctx.restore();
}

function centerText(ctx: CanvasRenderingContext2D, text: string, y: number, size: number, color: string, font = FONT) {
  ctx.font = `700 ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, y);
}

function pill(ctx: CanvasRenderingContext2D, text: string, y: number, bg: string, fg: string, size = 54) {
  ctx.font = `700 ${size}px ${FONT}`;
  const w = Math.min(440, ctx.measureText(text).width + 70);
  ctx.fillStyle = bg;
  roundRect(ctx, 256 - w / 2, y - size * 0.75, w, size * 1.5, size * 0.75);
  ctx.fill();
  centerText(ctx, text, y + 2, size, fg);
}

/** Peppa's face: the round screen is the face, so the eyes live on the screen. */
function drawEyes(ctx: CanvasRenderingContext2D, t: number, look: { x: number; y: number }, happy: boolean) {
  ctx.fillStyle = '#1E2A1B';
  ctx.fillRect(0, 0, 512, 512);
  const blinkPhase = (t % 4.2) / 4.2;
  const blink = blinkPhase > 0.955 ? 0.12 : 1;
  const lx = look.x * 34;
  const ly = -look.y * 26;
  for (const side of [-1, 1]) {
    const cx = 256 + side * 92 + lx;
    const cy = 226 + ly;
    if (happy) {
      ctx.strokeStyle = C.paper;
      ctx.lineWidth = 26;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy + 22, 44, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      continue;
    }
    ctx.fillStyle = C.paper;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 70 * blink, 0, 0, Math.PI * 2);
    ctx.fill();
    if (blink > 0.5) {
      ctx.fillStyle = '#1E2A1B';
      ctx.beginPath();
      ctx.arc(cx + look.x * 12, cy + 10 - look.y * 8, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.paper;
      ctx.beginPath();
      ctx.arc(cx + look.x * 12 + 10, cy - 2 - look.y * 8, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = C.pink;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.ellipse(130 + lx * 0.6, 318 + ly * 0.6, 34, 20, 0, 0, Math.PI * 2);
  ctx.ellipse(382 + lx * 0.6, 318 + ly * 0.6, 34, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = C.paper;
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(256 + lx * 0.6, 318 + ly * 0.6, 34, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
}

export interface ScreenInput {
  mode: ScreenMode;
  find: FindId | null;
  selected: ObjectId;
  t: number;
  sinceSnap: number;
  look: { x: number; y: number };
  /** In the toybox the screen is a viewfinder aimed at the chosen object. */
  viewfinder: boolean;
}

export function drawScreen(ctx: CanvasRenderingContext2D, input: ScreenInput) {
  const { mode, t, look } = input;
  ctx.clearRect(0, 0, 512, 512);
  if (mode === 'eyes' && input.viewfinder) {
    drawPhoto(ctx, input.selected, 512);
    ctx.strokeStyle = C.paper;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    const a = 120, b = 392, l = 46;
    for (const [x, y, dx, dy] of [[a, a, 1, 1], [b, a, -1, 1], [a, b, 1, -1], [b, b, -1, -1]] as const) {
      ctx.beginPath();
      ctx.moveTo(x, y + dy * l);
      ctx.lineTo(x, y);
      ctx.lineTo(x + dx * l, y);
      ctx.stroke();
    }
    ctx.fillStyle = C.orange;
    ctx.beginPath();
    ctx.arc(256, 70, 14 + Math.sin(t * 4) * 3, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (mode === 'eyes') {
    drawEyes(ctx, t, look, false);
    return;
  }
  if (mode === 'careful') {
    ctx.fillStyle = C.yellow;
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.moveTo(256, 96);
    ctx.lineTo(346, 130);
    ctx.quadraticCurveTo(346, 240, 256, 280);
    ctx.quadraticCurveTo(166, 240, 166, 130);
    ctx.closePath();
    ctx.fill();
    centerText(ctx, '!', 190, 110, C.yellow);
    centerText(ctx, "Let's ask", 338, 58, C.ink);
    centerText(ctx, 'a grown-up', 400, 58, C.ink);
    return;
  }
  if (mode === 'sos') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 6);
    ctx.fillStyle = C.red;
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = `rgba(255,253,247,${0.35 + pulse * 0.4})`;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(256, 190, 70 + pulse * 18, 0, Math.PI * 2);
    ctx.stroke();
    centerText(ctx, 'SOS', 192, 76, C.paper);
    centerText(ctx, 'Calling your', 336, 50, C.paper);
    centerText(ctx, 'grown-up', 392, 50, C.paper);
    return;
  }

  const findId = (input.find ?? input.selected) as ObjectId;
  drawPhoto(ctx, findId, 512);

  if (mode === 'nice') {
    pill(ctx, 'Nice photo!', 90, C.orange, C.paper);
    return;
  }
  if (mode === 'thinking') {
    for (let i = 0; i < 3; i++) {
      const bob = Math.sin(t * 7 - i * 0.8) * 14;
      ctx.fillStyle = C.paper;
      ctx.beginPath();
      ctx.arc(196 + i * 60, 440 + bob, 20, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const rec = findById(input.find);
  if (!rec) return;
  if (mode === 'name') {
    pill(ctx, `${rec.en}!`, 440, C.green, C.paper, 62);
    return;
  }
  // lesson: the three words, the way the device card shows them
  ctx.fillStyle = 'rgba(255,253,247,0.94)';
  ctx.fillRect(0, 0, 512, 512);
  centerText(ctx, rec.en, 150, 70, C.ink);
  centerText(ctx, rec.ms, 254, 58, C.blue);
  centerText(ctx, rec.zh, 352, 70, C.red, ZH_FONT);
  ctx.font = `600 34px ${FONT}`;
  ctx.fillStyle = C.ink;
  ctx.fillText(rec.pinyin, 256, 420);
}

const photoCache = new Map<string, string>();

/** Data URL of the photo Peppa "took", for the My finds shelf. */
export function photoUrl(id: ObjectId, size = 256): string {
  const key = `${id}-${size}`;
  const hit = photoCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  drawPhoto(ctx, id, size);
  const url = c.toDataURL('image/png');
  photoCache.set(key, url);
  return url;
}
