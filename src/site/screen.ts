/*
 * Peppa's screens, drawn to match the team's UI mockups (UI MOCKUPS-1.pdf):
 * cream ground, deep green actions, butter-yellow pills, sky-blue secondary,
 * flat round illustrations and Nunito type. Every screen is a 512×512 canvas.
 */
import { QUEST, findById, type FindId, type ObjectId } from './data';
import type { ScreenMode } from './store';

const FONT = "'Nunito', 'Fredoka', system-ui, sans-serif";
const ZH_FONT = "'Noto Sans SC', 'Microsoft YaHei', 'PingFang SC', sans-serif";

/** The mockups' palette. */
export const S = {
  cream: '#F6EEDB',
  ink: '#22301E',
  green: '#405C35',
  leaf: '#A8C58E',
  yellow: '#F2CD75',
  sky: '#A8CCE0',
  red: '#C9513F',
  redDeep: '#8F2B24',
  beige: '#E3D8C0',
  brown: '#5E5240',
  blush: '#DC937E',
  alert: '#F2C1B6',
  white: '#FFFFFF',
  blue: '#43738F',
  tan: '#D9915A',
};

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
}

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function text(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  size: number,
  color: string,
  { weight = 800, align = 'center' as CanvasTextAlign, font = FONT, max = 0 } = {},
) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (max) {
    let sz = size;
    while (ctx.measureText(s).width > max && sz > 12) {
      sz -= 2;
      ctx.font = `${weight} ${sz}px ${font}`;
    }
  }
  ctx.fillText(s, x, y);
}

/** Wrap text into lines that fit `max` pixels; returns the y after the last line. */
function wrap(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, max: number, size: number, color: string, weight = 600, lh = 1.3) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  let line = '';
  for (const w of s.split(' ')) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > max && line) {
      ctx.fillText(line, x, y);
      y += size * lh;
      line = w;
    } else line = next;
  }
  if (line) ctx.fillText(line, x, y);
  return y + size * lh;
}

/* ------------------------------------------------------------------ */
/* Objects, drawn flat and round like the mockup illustrations          */
/* ------------------------------------------------------------------ */

/** Draws an object centred at (cx, cy), sized so 1 = the full 512 screen. */
export function drawObject(ctx: CanvasRenderingContext2D, id: ObjectId, cx = 256, cy = 256, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.translate(-256, -256);
  if (id === 'hibiscus') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      circle(ctx, 256 + Math.cos(a) * 84, 256 + Math.sin(a) * 84, 96, S.red);
    }
    circle(ctx, 256, 256, 64, S.redDeep);
    ctx.strokeStyle = S.yellow;
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256, 256);
    ctx.lineTo(332, 180);
    ctx.stroke();
    circle(ctx, 340, 172, 22, S.yellow);
  } else if (id === 'bottle') {
    box(ctx, 222, 70, 68, 52, 14, S.green);
    box(ctx, 176, 112, 160, 330, 64, S.blue);
    box(ctx, 176, 228, 160, 84, 4, S.cream);
    box(ctx, 200, 146, 24, 70, 12, 'rgba(255,255,255,0.35)');
  } else if (id === 'cat') {
    ctx.fillStyle = S.tan;
    ctx.beginPath();
    ctx.moveTo(150, 210);
    ctx.lineTo(176, 92);
    ctx.lineTo(250, 160);
    ctx.moveTo(362, 210);
    ctx.lineTo(336, 92);
    ctx.lineTo(262, 160);
    ctx.fill();
    circle(ctx, 256, 270, 134, S.tan);
    circle(ctx, 206, 250, 18, S.ink);
    circle(ctx, 306, 250, 18, S.ink);
    circle(ctx, 176, 304, 22, S.blush);
    circle(ctx, 336, 304, 22, S.blush);
    ctx.fillStyle = S.ink;
    ctx.beginPath();
    ctx.moveTo(240, 292);
    ctx.lineTo(272, 292);
    ctx.lineTo(256, 310);
    ctx.fill();
  } else if (id === 'ball') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(256, 256, 150, 0, Math.PI * 2);
    ctx.clip();
    [S.red, S.cream, S.yellow, S.cream, S.blue].forEach((b, i) => {
      ctx.fillStyle = b;
      ctx.fillRect(100, 106 + i * 60, 312, 61);
    });
    ctx.restore();
  } else {
    // knife on a chopping board
    box(ctx, 70, 250, 372, 150, 36, S.beige);
    ctx.fillStyle = '#B9BEC4';
    ctx.beginPath();
    ctx.moveTo(110, 318);
    ctx.lineTo(300, 296);
    ctx.lineTo(300, 340);
    ctx.quadraticCurveTo(180, 348, 110, 318);
    ctx.fill();
    box(ctx, 296, 296, 130, 46, 22, S.brown);
  }
  ctx.restore();
}

/** A "photo" for thumbnails: the object on a white card, like the My finds grid. */
export function drawPhoto(ctx: CanvasRenderingContext2D, id: ObjectId, s: number) {
  const k = s / 512;
  ctx.save();
  ctx.scale(k, k);
  ctx.fillStyle = S.white;
  ctx.fillRect(0, 0, 512, 512);
  drawObject(ctx, id, 256, 256, 0.72);
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Screens                                                              */
/* ------------------------------------------------------------------ */

export interface ScreenInput {
  mode: ScreenMode;
  find: FindId | null;
  selected: ObjectId;
  t: number;
  sinceSnap: number;
  look: { x: number; y: number };
  /** In the toybox the screen is a viewfinder aimed at the chosen object. */
  viewfinder: boolean;
  found: readonly FindId[];
  child: string;
}

function home(ctx: CanvasRenderingContext2D, t: number, look: { x: number; y: number }, child: string) {
  ctx.fillStyle = S.cream;
  ctx.fillRect(0, 0, 512, 512);
  text(ctx, `Hello, ${child}!`, 256, 70, 48, S.ink);
  circle(ctx, 256, 268, 136, S.yellow);
  const blink = (t % 4.2) / 4.2 > 0.955 ? 0.15 : 1;
  const lx = look.x * 9;
  const ly = -look.y * 7;
  for (const x of [212, 300]) {
    ctx.fillStyle = S.ink;
    ctx.beginPath();
    ctx.ellipse(x + lx, 245 + ly, 18, 18 * blink, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  circle(ctx, 180 + lx * 0.4, 298 + ly * 0.4, 20, S.blush);
  circle(ctx, 332 + lx * 0.4, 298 + ly * 0.4, 20, S.blush);
  ctx.strokeStyle = S.ink;
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(204 + lx * 0.4, 300 + ly * 0.4);
  ctx.quadraticCurveTo(256 + lx * 0.4, 368 + ly * 0.4, 308 + lx * 0.4, 300 + ly * 0.4);
  ctx.stroke();
  text(ctx, 'Tap to start', 256, 462, 30, S.ink);
}

function brackets(ctx: CanvasRenderingContext2D) {
  ctx.strokeStyle = S.yellow;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'miter';
  const a = 58;
  const b = 454;
  const l = 86;
  for (const [x, y, dx, dy] of [
    [a, a, 1, 1],
    [b, a, -1, 1],
    [a, b, 1, -1],
    [b, b, -1, -1],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * l);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * l, y);
    ctx.stroke();
  }
}

function viewfinder(ctx: CanvasRenderingContext2D, id: ObjectId) {
  ctx.fillStyle = S.ink;
  ctx.fillRect(0, 0, 512, 512);
  drawObject(ctx, id, 256, 256, 0.6);
  brackets(ctx);
}

/** Result: the photo, its name, and the two choices from the mockup. */
function result(ctx: CanvasRenderingContext2D, id: ObjectId, name: string) {
  ctx.fillStyle = S.cream;
  ctx.fillRect(0, 0, 512, 512);
  drawObject(ctx, id, 256, 150, 0.5);
  text(ctx, `${name}!`, 256, 320, 50, S.green, { max: 440 });
  box(ctx, 34, 380, 214, 98, 49, S.sky);
  text(ctx, 'Take Again', 141, 429, 30, S.ink);
  box(ctx, 264, 380, 214, 98, 49, S.green);
  text(ctx, 'Keep it', 371, 429, 32, S.white);
}

/** A saved find: photo card, name, the fact in a yellow pill, then the other two languages. */
function card(ctx: CanvasRenderingContext2D, id: FindId, t: number, turn: boolean) {
  const rec = findById(id)!;
  ctx.fillStyle = S.cream;
  ctx.fillRect(0, 0, 512, 512);
  box(ctx, 34, 34, 444, 244, 36, S.white);
  drawObject(ctx, id, 256, 156, 0.42);
  text(ctx, rec.en, 256, 318, 46, S.ink, { max: 440 });
  box(ctx, 34, 352, 444, 68, 34, S.yellow);
  if (turn) {
    text(ctx, `Your turn! Say "${rec.en.toLowerCase()}"`, 256, 387, 28, S.ink, { max: 410 });
    const pulse = 0.5 + 0.5 * Math.sin(t * 5);
    ctx.globalAlpha = 0.25 + pulse * 0.35;
    circle(ctx, 256, 464, 30 + pulse * 8, S.sky);
    ctx.globalAlpha = 1;
    box(ctx, 245, 440, 22, 36, 11, S.green);
    ctx.strokeStyle = S.green;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(256, 462, 19, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    return;
  }
  text(ctx, rec.fact, 256, 387, 28, S.ink, { max: 410 });
  ctx.font = `700 28px ${FONT}`;
  const ms = rec.ms;
  ctx.textAlign = 'center';
  const msW = ctx.measureText(`${ms} · `).width;
  ctx.font = `700 28px ${ZH_FONT}`;
  const zhW = ctx.measureText(rec.zh).width;
  const x0 = 256 - (msW + zhW) / 2;
  text(ctx, `${ms} · `, x0, 462, 28, S.ink, { weight: 700, align: 'left' });
  text(ctx, rec.zh, x0 + msW, 462, 28, S.ink, { weight: 700, align: 'left', font: ZH_FONT });
}

function thinking(ctx: CanvasRenderingContext2D, id: ObjectId, t: number) {
  ctx.fillStyle = S.cream;
  ctx.fillRect(0, 0, 512, 512);
  box(ctx, 34, 34, 444, 300, 36, S.white);
  drawObject(ctx, id, 256, 184, 0.48);
  for (let i = 0; i < 3; i++) {
    circle(ctx, 196 + i * 60, 420 + Math.sin(t * 7 - i * 0.8) * 14, 20, S.green);
  }
}

function menu(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = S.cream;
  ctx.fillRect(0, 0, 512, 512);
  box(ctx, 34, 34, 444, 262, 50, S.green);
  text(ctx, 'Explore', 256, 165, 58, S.white);
  box(ctx, 34, 318, 212, 160, 40, S.yellow);
  text(ctx, 'Tasks', 140, 398, 36, S.ink);
  box(ctx, 266, 318, 212, 160, 40, S.sky);
  text(ctx, 'My finds', 372, 398, 36, S.ink);
}

function grid(ctx: CanvasRenderingContext2D, found: readonly FindId[]) {
  ctx.fillStyle = S.cream;
  ctx.fillRect(0, 0, 512, 512);
  const ids: FindId[] = ['hibiscus', 'cat', 'ball', 'bottle'];
  ids.forEach((id, i) => {
    const x = 34 + (i % 2) * 216;
    const y = 34 + Math.floor(i / 2) * 230;
    box(ctx, x, y, 200, 210, 34, found.includes(id) ? S.white : S.beige);
    if (found.includes(id)) drawObject(ctx, id, x + 100, y + 105, 0.3);
    else text(ctx, '?', x + 100, y + 108, 64, S.brown);
  });
  box(ctx, 462, 34, 16, 444, 8, S.beige);
  box(ctx, 462, 34, 16, 200, 8, S.green);
}

function quest(ctx: CanvasRenderingContext2D, found: readonly FindId[]) {
  ctx.fillStyle = S.cream;
  ctx.fillRect(0, 0, 512, 512);
  text(ctx, 'Take 3 pictures', 256, 60, 42, S.ink);
  let done = 0;
  QUEST.forEach((id, i) => {
    const x = 34 + i * 152;
    const got = found.includes(id);
    if (got) done++;
    if (got) {
      box(ctx, x, 104, 140, 182, 30, S.green);
      box(ctx, x + 6, 110, 128, 170, 25, S.white);
    } else {
      box(ctx, x, 104, 140, 182, 30, S.cream);
      ctx.setLineDash([14, 9]);
      ctx.strokeStyle = S.brown;
      ctx.lineWidth = 5;
      roundRect(ctx, x + 3, 107, 134, 176, 28);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    drawObject(ctx, id, x + 70, 160, 0.17);
    text(ctx, findById(id)!.en, x + 70, 228, 24, S.ink, { max: 124 });
    text(ctx, got ? 'Done' : 'Find me', x + 70, 260, 20, S.ink);
  });
  box(ctx, 34, 312, 370, 36, 18, S.beige);
  if (done) box(ctx, 34, 312, (370 * done) / 3, 36, 18, S.green);
  text(ctx, `${done}/3`, 446, 331, 34, S.ink);
  box(ctx, 34, 382, 444, 96, 48, S.green);
  text(ctx, done === 3 ? 'Quest done!' : 'Go find it', 256, 431, 40, S.white);
}

function careful(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = S.cream;
  ctx.fillRect(0, 0, 512, 512);
  circle(ctx, 256, 150, 104, S.beige);
  text(ctx, '!', 256, 156, 120, S.brown, { weight: 900 });
  text(ctx, "Let's ask a grown-up", 256, 300, 38, S.ink, { max: 450 });
  text(ctx, "This picture isn't kept.", 256, 348, 26, S.ink, { weight: 700 });
  box(ctx, 34, 390, 444, 90, 45, S.green);
  text(ctx, 'OK', 256, 436, 40, S.white);
}

function calling(ctx: CanvasRenderingContext2D, t: number) {
  ctx.fillStyle = S.sky;
  ctx.fillRect(0, 0, 512, 512);
  text(ctx, 'Mum is calling you!', 256, 70, 40, S.ink, { max: 450 });
  const wob = Math.sin(t * 18) * 0.08;
  ctx.save();
  ctx.translate(256, 150);
  ctx.rotate(wob);
  ctx.translate(-256, -150);
  ctx.fillStyle = S.white;
  ctx.beginPath();
  ctx.moveTo(214, 222);
  ctx.lineTo(214, 190);
  ctx.bezierCurveTo(214, 150, 230, 166, 256, 166);
  ctx.bezierCurveTo(282, 166, 298, 150, 298, 190);
  ctx.lineTo(298, 222);
  ctx.lineTo(316, 244);
  ctx.lineTo(196, 244);
  ctx.closePath();
  ctx.fill();
  box(ctx, 214, 166, 84, 70, 40, S.white);
  circle(ctx, 256, 262, 15, S.white);
  ctx.restore();
  ctx.strokeStyle = S.ink;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(256 + s * 20, 210, 70, s < 0 ? Math.PI * 0.82 : -Math.PI * 0.18, s < 0 ? Math.PI * 1.18 : Math.PI * 0.18);
    ctx.stroke();
  }
  box(ctx, 34, 370, 444, 106, 53, S.green);
  text(ctx, "I'm Safe", 256, 423, 44, S.white);
}

function sos(ctx: CanvasRenderingContext2D, t: number) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 6);
  ctx.fillStyle = S.red;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = `rgba(255,255,255,${0.3 + pulse * 0.45})`;
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.arc(256, 200, 92 + pulse * 16, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, 'SOS', 256, 204, 78, S.white, { weight: 900 });
  text(ctx, 'Calling your grown-up', 256, 380, 36, S.white, { max: 440 });
}

export function drawScreen(ctx: CanvasRenderingContext2D, input: ScreenInput) {
  const { mode, t, look } = input;
  ctx.clearRect(0, 0, 512, 512);
  const id = (input.find ?? input.selected) as ObjectId;
  switch (mode) {
    case 'eyes':
      if (input.viewfinder) viewfinder(ctx, input.selected);
      else home(ctx, t, look, input.child);
      return;
    case 'nice': {
      // the shutter: a white flash over the viewfinder
      viewfinder(ctx, input.selected);
      const a = Math.max(0, 1 - input.sinceSnap * 2.2);
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.fillRect(0, 0, 512, 512);
      return;
    }
    case 'thinking':
      thinking(ctx, id, t);
      return;
    case 'name':
      result(ctx, id, findById(id)?.en ?? '');
      return;
    case 'lesson':
      if (input.find) card(ctx, input.find, t, false);
      return;
    case 'turn':
      if (input.find) card(ctx, input.find, t, true);
      return;
    case 'menu':
      menu(ctx);
      return;
    case 'grid':
      grid(ctx, input.found);
      return;
    case 'quest':
      quest(ctx, input.found);
      return;
    case 'careful':
      careful(ctx);
      return;
    case 'calling':
      calling(ctx, t);
      return;
    case 'sos':
      sos(ctx, t);
      return;
  }
}

/* ------------------------------------------------------------------ */
/* The grown-up's phone: the "My Little Explorer" app from the mockup  */
/* ------------------------------------------------------------------ */

export type PhoneMode = 'idle' | 'danger' | 'sos' | 'ping' | 'safe';

export function drawPhoneApp(ctx: CanvasRenderingContext2D, mode: PhoneMode, t: number, child: string, place: string, found: readonly FindId[]) {
  const W = 512;
  ctx.fillStyle = S.cream;
  ctx.fillRect(0, 0, W, 960);
  text(ctx, 'My Little Explorer', 32, 74, 42, S.ink, { align: 'left' });
  text(ctx, 'Connected · updated just now (sample data)', 32, 120, 19, S.ink, { weight: 600, align: 'left', max: 450 });

  box(ctx, 32, 148, 448, 112, 28, S.white);
  text(ctx, 'Last known location (phone, sample)', 56, 186, 19, S.ink, { weight: 600, align: 'left', max: 400 });
  text(ctx, place, 56, 226, 30, S.ink, { align: 'left', max: 400 });

  const pinging = mode === 'ping';
  box(ctx, 32, 282, 448, 84, 42, pinging ? S.leaf : S.green);
  text(ctx, pinging ? 'Pinging…' : 'Ping my child', 256, 324, 32, pinging ? S.ink : S.white);

  text(ctx, 'Alerts', 32, 412, 32, S.ink, { align: 'left' });
  const cards: Record<PhoneMode, [string, string, string, string]> = {
    idle: [S.white, S.ink, 'All good', 'No alerts today.'],
    danger: [S.alert, S.ink, 'Please check in', 'A picture was blocked at 10:32 am. The picture is not shown or saved.'],
    sos: [S.red, S.white, `SOS from ${child}`, `${child} held the orange button for 3 seconds. Call now.`],
    ping: [S.sky, S.ink, 'Ping sent', `Waiting for ${child} to tap I'm Safe.`],
    safe: [S.leaf, S.ink, `${child} is safe`, `${child} tapped I'm Safe just now.`],
  };
  const [bg, fg, head, body] = cards[mode];
  box(ctx, 32, 438, 448, 150, 28, bg);
  if (mode === 'sos') {
    ctx.strokeStyle = `rgba(255,255,255,${0.4 + 0.4 * Math.sin(t * 6)})`;
    ctx.lineWidth = 6;
    roundRect(ctx, 35, 441, 442, 144, 26);
    ctx.stroke();
  }
  text(ctx, head, 56, 480, 30, fg, { align: 'left', max: 400 });
  wrap(ctx, body, 56, 522, 400, 22, fg);

  const got = QUEST.filter((id) => found.includes(id)).length;
  text(ctx, "Today's quest: Take 3 pictures", 32, 630, 28, S.ink, { align: 'left', max: 450 });
  box(ctx, 32, 656, 448, 116, 28, S.leaf);
  text(ctx, `${got} of 3 found`, 56, 696, 30, S.ink, { align: 'left' });
  text(ctx, 'Ask: "What sound does a cat make?"', 56, 738, 21, S.ink, { weight: 600, align: 'left', max: 400 });

  box(ctx, 32, 792, 448, 112, 28, S.white);
  text(ctx, 'Coming up', 56, 832, 28, S.ink, { align: 'left' });
  text(ctx, 'Tomorrow: Home items. Then: Healthy food.', 56, 872, 20, S.ink, { weight: 600, align: 'left', max: 400 });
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
