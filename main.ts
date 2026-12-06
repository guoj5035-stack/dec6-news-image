// dec6-news-image — "One Day on Earth"
//
// A dependency-free Node program that renders Sunday, 6 December 2026 as a
// single newspaper-style infographic (1024x1024 PNG) and writes it to
// /output/entry.png (MAKEFUN_OUTPUT_DIR overrides the directory locally).
//
// Everything is embedded: the verified news in news.ts, a dotted world-map
// land grid in mapdata.ts (Natural Earth, public domain) and a glyph atlas
// in fonts.ts (DejaVu, rendered to alpha bitmaps by tools/build-atlas.py).
// No network, no wall clock, no randomness: two runs produce identical bytes.

import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync, inflateSync } from 'node:zlib';
import { FONT_ATLAS_B64 } from './fonts.ts';
import type { FontAtlas, Glyph } from './fonts.ts';
import { MAP_GRID, MAP_COLS, MAP_ROWS, mapCell } from './mapdata.ts';
import { LEAD, STORIES, MARKETS, SPORT, WEEK_AHEAD, WEATHER, FOOTER } from './news.ts';

// ---------------------------------------------------------------- palette
type RGB = [number, number, number];
const PAPER: RGB = [247, 243, 234];
const CARD: RGB = [252, 250, 244];
const INK: RGB = [26, 25, 22];
const RED: RGB = [179, 57, 46];
const NAVY: RGB = [31, 58, 95];
const GOLD: RGB = [176, 141, 32];
const GRAY: RGB = [107, 103, 94];
const LINE: RGB = [216, 210, 196];
const MAPDOT: RGB = [148, 156, 150];
const GREEN: RGB = [30, 122, 62];

const W = 1024;
const H = 1024;

// ---------------------------------------------------------------- canvas
class Canvas {
  px: Uint8ClampedArray;
  constructor() {
    this.px = new Uint8ClampedArray(W * H * 4);
    for (let i = 0; i < W * H; i++) {
      this.px[i * 4] = PAPER[0];
      this.px[i * 4 + 1] = PAPER[1];
      this.px[i * 4 + 2] = PAPER[2];
      this.px[i * 4 + 3] = 255;
    }
  }
  blend(x: number, y: number, c: RGB, a: number): void {
    if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
    const i = (y * W + x) * 4;
    const t = a / 255;
    this.px[i] = Math.round(c[0] * t + this.px[i]! * (1 - t));
    this.px[i + 1] = Math.round(c[1] * t + this.px[i + 1]! * (1 - t));
    this.px[i + 2] = Math.round(c[2] * t + this.px[i + 2]! * (1 - t));
  }
  fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
    const x0 = Math.max(0, Math.round(x));
    const y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(W, Math.round(x + w));
    const y1 = Math.min(H, Math.round(y + h));
    for (let yy = y0; yy < y1; yy++)
      for (let xx = x0; xx < x1; xx++) this.blend(xx, yy, c, 255);
  }
  strokeRect(x: number, y: number, w: number, h: number, c: RGB, t = 1): void {
    this.fillRect(x, y, w, t, c);
    this.fillRect(x, y + h - t, w, t, c);
    this.fillRect(x, y, t, h, c);
    this.fillRect(x + w - t, y, t, h, c);
  }
  hline(x: number, y: number, w: number, c: RGB, t = 1): void {
    this.fillRect(x, y, w, t, c);
  }
  vline(x: number, y: number, h: number, c: RGB, t = 1): void {
    this.fillRect(x, y, t, h, c);
  }
  disc(cx: number, cy: number, r: number, c: RGB): void {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d = dx * dx + dy * dy;
        if (d <= r2) this.blend(x, y, c, d > (r - 0.7) * (r - 0.7) ? 160 : 255);
      }
  }
  ring(cx: number, cy: number, r: number, c: RGB, t = 1.4): void {
    const steps = Math.max(24, Math.floor(r * 8));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      this.disc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, t / 2 + 0.4, c);
    }
  }
  thickLine(x0: number, y0: number, x1: number, y1: number, c: RGB, t = 1.6): void {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(2, Math.floor(len * 2));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      this.disc(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, t / 2 + 0.3, c);
    }
  }
  polygon(pts: [number, number][], c: RGB): void {
    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of pts) {
      minY = Math.min(minY, p[1]);
      maxY = Math.max(maxY, p[1]);
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i]!;
        const [x1, y1] = pts[(i + 1) % pts.length]!;
        if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) {
          xs.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        this.fillRect(Math.ceil(xs[i]!), y, Math.floor(xs[i + 1]!) - Math.ceil(xs[i]!) + 1, 1, c);
      }
    }
  }
  triangle(x: number, y: number, w: number, h: number, c: RGB, up: boolean): void {
    if (up) this.polygon([[x + w / 2, y], [x, y + h], [x + w, y + h]], c);
    else this.polygon([[x, y], [x + w, y], [x + w / 2, y + h]], c);
  }
}

// ---------------------------------------------------------------- text
const atlas: FontAtlas = JSON.parse(
  inflateSync(Buffer.from(FONT_ATLAS_B64, 'base64')).toString('utf8'),
) as FontAtlas;

const glyphCache = new Map<string, Uint8Array>();
function glyphPixels(face: string, size: number, ch: string, g: Glyph): Uint8Array {
  const key = face + size + ch;
  let p = glyphCache.get(key);
  if (!p) {
    p = new Uint8Array(Buffer.from(g.b, 'base64'));
    glyphCache.set(key, p);
  }
  return p;
}

function glyphOf(face: string, size: number, ch: string): Glyph {
  const table = atlas[face]![String(size)]!;
  return (table[ch] ?? table['?']) as Glyph;
}

function ascentOf(face: string, size: number): number {
  const m = (atlas[face]![String(size)]! as unknown as { _m: [number, number] })._m;
  return m[0];
}

function measure(text: string, face: string, size: number, ls = 0): number {
  let w = 0;
  for (const ch of text) w += glyphOf(face, size, ch).a + ls;
  return text.length ? w - ls : 0;
}

/** Draw text with its baseline at y. align: 'l' | 'c' | 'r' around x. */
function drawText(
  cv: Canvas,
  x: number,
  y: number,
  text: string,
  face: string,
  size: number,
  c: RGB,
  opts: { ls?: number; align?: 'l' | 'c' | 'r' } = {},
): number {
  const ls = opts.ls ?? 0;
  const total = measure(text, face, size, ls);
  let cx = x;
  if (opts.align === 'c') cx = x - total / 2;
  if (opts.align === 'r') cx = x - total;
  const asc = ascentOf(face, size);
  for (const ch of text) {
    const g = glyphOf(face, size, ch);
    if (g.w > 0) {
      const pix = glyphPixels(face, size, ch, g);
      const gx = Math.round(cx + g.x);
      const gy = Math.round(y - asc + g.y);
      for (let yy = 0; yy < g.h; yy++)
        for (let xx = 0; xx < g.w; xx++) {
          const a = pix[yy * g.w + xx]!;
          if (a > 0) cv.blend(gx + xx, gy + yy, c, a);
        }
    }
    cx += g.a + ls;
  }
  return total;
}

function wrap(text: string, face: string, size: number, maxW: number, ls = 0): string[] {
  const lines: string[] = [];
  for (const para of text.split('\n')) {
    const words = para.split(' ');
    let line = '';
    for (const word of words) {
      const trial = line ? line + ' ' + word : word;
      if (measure(trial, face, size, ls) <= maxW || !line) line = trial;
      else {
        lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

/** Draw wrapped text; returns the y just below the last line. */
function paragraph(
  cv: Canvas,
  x: number,
  y: number,
  text: string,
  face: string,
  size: number,
  maxW: number,
  lh: number,
  c: RGB,
  opts: { ls?: number; align?: 'l' | 'c' | 'r'; maxLines?: number } = {},
): number {
  const lines = wrap(text, face, size, maxW, opts.ls ?? 0);
  const n = Math.min(lines.length, opts.maxLines ?? lines.length);
  for (let i = 0; i < n; i++) {
    drawText(cv, x, y + i * lh, lines[i]!, face, size, c, opts);
  }
  return y + n * lh;
}

// ---------------------------------------------------------------- PNG out
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePNG(cv: Canvas): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 4)] = 0; // filter: none
    raw.set(cv.px.subarray(y * W * 4, (y + 1) * W * 4), y * (1 + W * 4) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------- layout
const M = 34; // page margin
const CW = W - M * 2; // content width

function pinBadge(cv: Canvas, cx: number, cy: number, n: number, r = 9): void {
  cv.disc(cx, cy, r, RED);
  cv.ring(cx, cy, r, PAPER, 1.6);
  const size = n >= 10 ? 11 : r > 8 ? 13 : 12;
  drawText(cv, cx, cy + r * 0.42, String(n), 'sansBold', size, [255, 255, 255], { align: 'c' });
}

function kicker(cv: Canvas, x: number, y: number, text: string, c: RGB = RED): void {
  drawText(cv, x, y, text, 'sansBold', 13, c, { ls: 1.1 });
}

function sectionTitle(cv: Canvas, x: number, y: number, text: string): void {
  drawText(cv, x, y, text, 'sansBold', 14, NAVY, { ls: 1.2 });
  cv.hline(x, y + 5, measure(text, 'sansBold', 14, 1.2), GOLD, 2);
}

function masthead(cv: Canvas): void {
  cv.hline(M, 24, CW, INK, 2);
  drawText(cv, M, 42, 'SUNDAY, 6 DECEMBER 2026', 'sansBold', 13, INK, { ls: 1.3 });
  drawText(cv, W - M, 42, 'WORLD EDITION · NINE STORIES, SIX REGIONS', 'sansBold', 13, INK, { ls: 1.3, align: 'r' });
  drawText(cv, W / 2, 96, 'ONE DAY ON EARTH', 'serifBold', 64, INK, { align: 'c', ls: 1 });
  cv.hline(M, 106, CW, INK, 3);
  cv.hline(M, 112, CW, INK, 1);
  drawText(
    cv,
    W / 2,
    130,
    "The world's news on a single page — every fact checked against wire reports dated 6 December 2026",
    'sansOblique',
    14,
    GRAY,
    { align: 'c' },
  );
}

function leadStory(cv: Canvas): void {
  const x = M;
  const w = 462;
  pinBadge(cv, x + 9, 150, 1, 10);
  kicker(cv, x + 26, 155, LEAD.kicker);
  const afterHead = paragraph(cv, x, 186, LEAD.headline, 'serifBold', 32, w, 34, INK, { maxLines: 3 });
  const afterBody = paragraph(cv, x, afterHead + 6, LEAD.body, 'sans', 13, w, 17, INK);
  // stat blocks
  const sy = afterBody + 14;
  const sw = w / 4;
  LEAD.stats.forEach(([num, label], i) => {
    const sx = x + i * sw;
    if (i > 0) cv.vline(sx - 8, sy - 22, 44, LINE, 1);
    drawText(cv, sx, sy, num, 'sansBold', 20, NAVY);
    paragraph(cv, sx, sy + 16, label, 'sans', 12, sw - 14, 13, GRAY, { maxLines: 2 });
  });
  drawText(cv, x, sy + 46, LEAD.source, 'sans', 12, GRAY);
}

function worldMap(cv: Canvas): void {
  const x = M + 462 + 22;
  const w = CW - 462 - 22;
  const y = 142;
  const h = 330;
  cv.fillRect(x, y, w, h, CARD);
  cv.strokeRect(x, y, w, h, LINE, 1);
  sectionTitle(cv, x + 14, y + 24, 'WHERE IT HAPPENED');
  drawText(cv, x + w - 14, y + 24, 'pins match the cards', 'sansOblique', 12, GRAY, { align: 'r' });
  const mx = x + 14;
  const my = y + 36;
  const mw = w - 28;
  const cell = mw / MAP_COLS;
  const mh = cell * MAP_ROWS;
  for (let r = 0; r < MAP_ROWS; r++) {
    const row = MAP_GRID[r]!;
    for (let c = 0; c < MAP_COLS; c++) {
      if (row[c] === '#') cv.disc(mx + (c + 0.5) * cell, my + (r + 0.5) * cell, cell * 0.34, MAPDOT);
    }
  }
  const pinAt = (lon: number, lat: number): [number, number] => {
    const [cx, cy] = mapCell(lon, lat);
    return [mx + cx * cell, my + cy * cell];
  };
  // Beijing sub-dot for the China weather story
  const [bx, by] = pinAt(116.4, 39.9);
  cv.disc(bx, by, 3, NAVY);
  const pins: [number, number, number, number, number][] = [
    [1, LEAD.lon, LEAD.lat, 0, 0],
    ...STORIES.map((s): [number, number, number, number, number] => [
      s.pin,
      s.lon,
      s.lat,
      s.pin === 3 ? 13 : 0,
      s.pin === 3 ? -10 : 0,
    ]),
    [10, SPORT.lon, SPORT.lat, 0, 0],
  ];
  for (const [n, lon, lat, dx, dy] of pins) {
    const [px, py] = pinAt(lon, lat);
    if (dx || dy) cv.thickLine(px, py, px + dx, py + dy, RED, 1.2);
    pinBadge(cv, px + dx, py + dy, n, 8);
  }
  // legend, two columns
  const legend: [number, string][] = [
    [1, 'Reko Diq, Pakistan'],
    [2, 'Gaza'],
    [3, 'Jerusalem'],
    [4, 'Washington'],
    [5, 'Banjul'],
    [6, 'Shanghai · Beijing'],
    [7, 'Ecuador coast'],
    [8, 'Sydney'],
    [9, 'Stockholm'],
    [10, 'Abu Dhabi (sport)'],
  ];
  const ly = my + mh + 22;
  legend.forEach(([n, label], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const lx = x + 14 + col * (w / 2);
    const yy = ly + row * 17;
    pinBadge(cv, lx + 7, yy - 4, n, 7);
    drawText(cv, lx + 20, yy, label, 'sans', 12, INK);
  });
}

function storyCard(cv: Canvas, x: number, y: number, w: number, h: number, s: (typeof STORIES)[number]): void {
  cv.fillRect(x, y, w, h, CARD);
  cv.strokeRect(x, y, w, h, LINE, 1);
  cv.fillRect(x, y, w, 3, RED);
  pinBadge(cv, x + 19, y + 20, s.pin, 8);
  drawText(cv, x + 33, y + 25, `${s.region} · ${s.place}`, 'sansBold', 12, RED, { ls: 0.5 });
  const afterHead = paragraph(cv, x + 10, y + 46, s.headline, 'serifBold', 17, w - 20, 18.5, INK, { maxLines: 3 });
  paragraph(cv, x + 10, afterHead + 3, s.body, 'sans', 12, w - 20, 14, INK, { maxLines: 6 });
  drawText(cv, x + 10, y + h - 8, s.source, 'sans', 12, GRAY);
}

function cards(cv: Canvas): void {
  const y0 = 482;
  const w = 231;
  const h = 181;
  const gap = 10;
  STORIES.forEach((s, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    storyCard(cv, M + col * (w + gap), y0 + row * (h + gap), w, h, s);
  });
}

function markets(cv: Canvas, x: number, y: number, w: number): void {
  sectionTitle(cv, x, y, MARKETS.title);
  let yy = y + 22;
  for (const [name, level, chg] of MARKETS.rows) {
    drawText(cv, x, yy, name, 'sans', 13, INK);
    if (level) drawText(cv, x + 148, yy, level, 'sans', 13, GRAY, { align: 'r' });
    const up = chg >= 0;
    const col = up ? GREEN : RED;
    const label = `${up ? '+' : '−'}${Math.abs(chg).toFixed(2)}%`;
    const lw = measure(label, 'sansBold', 13);
    cv.triangle(x + w - lw - 13, yy - 9, 8, 7, col, up);
    drawText(cv, x + w, yy, label, 'sansBold', 13, col, { align: 'r' });
    yy += 15;
  }
  paragraph(cv, x, yy + 3, MARKETS.note, 'sans', 12, w, 13.5, GRAY, { maxLines: 3 });
}

function sport(cv: Canvas, x: number, y: number, w: number): void {
  sectionTitle(cv, x, y, SPORT.title);
  pinBadge(cv, x + w - 8, y - 5, 10, 8);
  let yy = y + 24;
  for (const line of SPORT.lines) {
    yy = paragraph(cv, x, yy, line, 'sans', 13, w, 14.5, INK, { maxLines: 4 }) + 4;
  }
}

function weekAhead(cv: Canvas, x: number, y: number, w: number): void {
  sectionTitle(cv, x, y, 'WEEK AHEAD');
  let yy = y + 22;
  for (const [day, what] of WEEK_AHEAD) {
    drawText(cv, x, yy, day, 'sansBold', 12, RED);
    drawText(cv, x + measure(day, 'sansBold', 12) + 8, yy, what, 'sans', 13, INK);
    yy += 19;
  }
}

function weather(cv: Canvas, x: number, y: number, w: number): void {
  sectionTitle(cv, x, y, 'WEATHER');
  let yy = y + 22;
  for (const [city, temp, note] of WEATHER) {
    drawText(cv, x, yy, city, 'sans', 13, INK);
    drawText(cv, x + w, yy, temp, 'sansBold', 14, NAVY, { align: 'r' });
    yy = paragraph(cv, x, yy + 13, note, 'sans', 12, w, 13, GRAY, { maxLines: 2 }) + 4;
  }
}

function bottomBand(cv: Canvas): void {
  const y = 868;
  cv.hline(M, y - 10, CW, INK, 1);
  const colW = 250;
  const gap = 16;
  markets(cv, M, y + 8, colW);
  cv.vline(M + colW + gap / 2, y, 104, LINE, 1);
  sport(cv, M + colW + gap, y + 8, colW);
  cv.vline(M + 2 * colW + gap + gap / 2, y, 104, LINE, 1);
  weekAhead(cv, M + 2 * colW + 2 * gap, y + 8, colW);
  cv.vline(M + 3 * colW + 2 * gap + gap / 2, y, 104, LINE, 1);
  weather(cv, M + 3 * colW + 3 * gap, y + 8, CW - 3 * colW - 3 * gap);
}

function footer(cv: Canvas): void {
  cv.hline(M, 982, CW, INK, 2);
  paragraph(cv, M, 998, FOOTER, 'sans', 12, 700, 14, GRAY, { maxLines: 2 });
  drawText(cv, W - M, 998, 'dec6-news-image', 'sansBold', 12, NAVY, { align: 'r' });
  drawText(cv, W - M, 1012, 'rendered by main.ts · Node stdlib only', 'sans', 12, GRAY, { align: 'r' });
}

function main(): void {
  const cv = new Canvas();
  masthead(cv);
  leadStory(cv);
  worldMap(cv);
  cards(cv);
  bottomBand(cv);
  footer(cv);
  const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  writeFileSync(join(out, 'entry.png'), encodePNG(cv));
}

main();
