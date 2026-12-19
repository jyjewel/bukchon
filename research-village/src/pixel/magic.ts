import { disc, get, grid, hash, outline, px, rect, type Grid } from "./core";

/** 크리스마스 시즌 "마법학교" 분위기: 지붕에 눈, 처마 전구, 둥둥 떠다니는 초 */

/** 지붕·건물 윗면에 소복이 쌓인 눈과 고드름을 얹는다 (원본을 바꾸지 않고 복사본 반환) */
export function snowCap(src: Grid, depth = 0.45, lights = true): Grid {
  const g: Grid = { w: src.w, h: src.h, d: src.d.slice() };
  const limit = Math.floor(src.h * depth);
  for (let x = 0; x < g.w; x++) {
    let top = -1;
    for (let y = 0; y < limit; y++) if (get(src, x, y)) { top = y; break; }
    if (top < 0) continue;
    const thick = 2 + ((x * 7) % 3 === 0 ? 1 : 0);
    for (let k = 1; k <= thick; k++) if (get(src, x, top + k)) px(g, x, top + k, k === thick ? "#c9dcea" : "#ffffff");
    px(g, x, top, "#6f8fa8");
    if (x % 5 === 2 && get(src, x, top + thick + 1)) px(g, x, top + thick + 1, "#e6f1f8");
  }
  if (lights) {
    const cols = ["#ffd65c", "#9fd0ff", "#ffb3d9", "#b9a2ff"];
    let n = 0;
    for (let x = 3; x < g.w - 3; x += 6) {
      let top = -1;
      for (let y = 0; y < limit; y++) if (get(src, x, y)) { top = y; break; }
      if (top >= 0) px(g, x, top + 4, cols[n++ % 4]);
    }
  }
  return g;
}

/** 공중에 뜬 초 (5x11). 불꽃은 따로 그린다 */
export function candleGrid(): Grid {
  const g: Grid = { w: 5, h: 11, d: new Array(55).fill(null) };
  rect(g, 1, 4, 3, 7, "#fff3d6");
  rect(g, 1, 4, 1, 7, "#ffffff");
  rect(g, 3, 4, 1, 7, "#e7cf9f");
  px(g, 2, 10, "#e7cf9f");
  px(g, 1, 3, "#3a2a33"); px(g, 2, 3, "#3a2a33"); px(g, 3, 3, "#3a2a33");
  px(g, 0, 5, "#3a2a33"); px(g, 4, 5, "#3a2a33"); px(g, 0, 8, "#3a2a33"); px(g, 4, 8, "#3a2a33");
  px(g, 2, 11 - 1, "#e7cf9f");
  return g;
}

/** 초가 떠 있는 자리(바닥 좌표가 아니라 화면 좌표) */
export const CANDLES: { x: number; y: number; p: number }[] = [
  { x: 150, y: 52, p: 0 }, { x: 172, y: 40, p: 1.4 }, { x: 196, y: 56, p: 2.7 }, { x: 220, y: 36, p: 4 },
  { x: 244, y: 56, p: 5.1 }, { x: 268, y: 42, p: 0.8 }, { x: 290, y: 54, p: 2.2 },
  { x: 120, y: 140, p: 3.3 }, { x: 312, y: 140, p: 4.6 }, { x: 178, y: 226, p: 1.1 }, { x: 254, y: 226, p: 3.9 },
];

export function drawCandle(b: CanvasRenderingContext2D, sprite: HTMLCanvasElement, c: { x: number; y: number; p: number }, tick: number) {
  const bob = Math.round(Math.sin(tick * 0.04 + c.p) * 2);
  const x = c.x, y = c.y + bob;
  b.drawImage(sprite, x - 2, y);
  const f = Math.floor(tick / 5 + c.p * 3) % 3;
  b.fillStyle = "#ffe27a"; b.fillRect(x - 1, y - 3 - (f === 1 ? 1 : 0), 2, 3);
  b.fillStyle = "#fff8d6"; b.fillRect(x - 1, y - 2, 1, 2);
  b.fillStyle = "#ff9a3c"; b.fillRect(x, y - 4 - (f === 1 ? 1 : 0), 1, 1);
}

export function candleGlow(b: CanvasRenderingContext2D, c: { x: number; y: number; p: number }, tick: number, a: number) {
  const bob = Math.round(Math.sin(tick * 0.04 + c.p) * 2);
  const x = c.x, y = c.y + bob - 2, rad = 16;
  const gr = b.createRadialGradient(x, y, 1, x, y, rad);
  gr.addColorStop(0, `rgb(255 220 130 / ${a})`);
  gr.addColorStop(1, "rgb(255 220 130 / 0)");
  b.fillStyle = gr;
  b.fillRect(x - rad, y - rad, rad * 2, rad * 2);
}

/** 소복소복 내리는 눈. 매 프레임 tick 으로 위치를 계산한다 (reduced motion 이면 호출하지 않는다) */
export function drawSnowfall(b: CanvasRenderingContext2D, tick: number, w: number, h: number, night: boolean, level: 1 | 2 | 3 = 2) {
  const n = level === 1 ? 45 : level === 2 ? 90 : 140;
  for (let i = 0; i < n; i++) {
    const speed = 0.25 + ((i * 37) % 10) / 22;
    const x = ((i * 61) % w) + Math.sin(tick * 0.02 + i) * 4;
    const y = (((i * 83) % h) + tick * speed) % h;
    const big = i % 3 === 0;
    b.fillStyle = night ? "rgb(255 255 255 / 0.9)" : "rgb(255 255 255 / 0.95)";
    b.fillRect(Math.round((x + w) % w), Math.round(y), big ? 3 : 2, big ? 3 : 2);
    if (!night) { b.fillStyle = "rgb(150 185 210 / 0.35)"; b.fillRect(Math.round((x + w) % w) + 1, Math.round(y) + 1, 1, 1); }
  }
}

/** 편지를 물고 날아가는 올빼미: 약 25초마다 한 마리가 지도를 가로지른다 */
export function drawOwl(b: CanvasRenderingContext2D, tick: number, w: number) {
  const period = 1500, span = 520, t = (tick + 1450) % period;
  if (t > span) return;
  const k = Math.floor((tick + 1450) / period);
  const dir = k % 2 === 0 ? 1 : -1;
  const p = t / span;
  const x = Math.round(dir === 1 ? -14 + p * (w + 28) : w + 14 - p * (w + 28));
  const y = Math.round((k % 3 === 0 ? 40 : k % 3 === 1 ? 84 : 120) + Math.sin(p * Math.PI * 4) * 6);
  const up = Math.floor(tick / 6) % 2 === 0;
  const body = "#b98f62", light = "#f1dcb4", dark = "#3a2a33";
  b.save();
  b.translate(x, y);
  b.scale(dir * 1.6, 1.6);
  b.fillStyle = dark; b.fillRect(-4, -3, 9, 7);
  b.fillStyle = body; b.fillRect(-3, -2, 7, 5);
  b.fillStyle = light; b.fillRect(0, 0, 3, 3);
  b.fillStyle = "#ffe27a"; b.fillRect(2, -2, 1, 1); b.fillStyle = "#ff9a3c"; b.fillRect(5, -1, 2, 1);
  b.fillStyle = dark; b.fillRect(-4, -5, 2, 2); b.fillRect(2, -5, 2, 2);
  b.fillStyle = body;
  if (up) { b.fillRect(-7, -9, 5, 7); b.fillStyle = dark; b.fillRect(-8, -10, 1, 8); }
  else { b.fillRect(-7, 0, 5, 6); b.fillStyle = dark; b.fillRect(-8, 0, 1, 7); }
  b.fillStyle = "#fff"; b.fillRect(-6, 6, 4, 3); b.fillStyle = "#e55"; b.fillRect(-5, 7, 1, 1);
  b.restore();
}

/** 트리에서 번지는 오색 빛무리. 흰빛은 줄이고 빨강·초록·파랑·노랑 불빛이 알록달록하게 반짝인다 */
export function treeAura(b: CanvasRenderingContext2D, tree: { x: number; y: number }, tick: number, night: boolean) {
  const pulse = 0.9 + 0.1 * Math.sin(tick * 0.07);
  const cx = tree.x, cy = tree.y - 46, k = night ? 1 : 0.45;
  // 바닥 빛: 흰색이 아니라 따뜻한 분홍빛
  const g = b.createRadialGradient(cx, cy, 6, cx, cy, 74);
  g.addColorStop(0, `rgb(255 170 150 / ${0.2 * k * pulse})`);
  g.addColorStop(0.5, `rgb(255 140 190 / ${0.14 * k * pulse})`);
  g.addColorStop(1, "rgb(255 140 190 / 0)");
  b.fillStyle = g;
  b.fillRect(cx - 74, cy - 74, 148, 148);
  const cols = ["255 70 70", "70 220 110", "80 150 255", "255 200 50", "255 110 200", "170 110 255"];
  for (let i = 0; i < 22; i++) {
    const ang = i * 2.4, r = 14 + (i % 5) * 9;
    const x = cx + Math.cos(ang) * r * 0.85, y = cy + 2 + Math.sin(ang) * r * 1.35 - 6;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(tick * 0.1 + i * 1.9));
    const c = cols[i % cols.length], rad = 11;
    const gl = b.createRadialGradient(x, y, 0, x, y, rad);
    gl.addColorStop(0, `rgb(${c} / ${0.42 * k * tw})`);
    gl.addColorStop(1, `rgb(${c} / 0)`);
    b.fillStyle = gl;
    b.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // 꼭대기 별: 금빛으로 반짝
  const sx = tree.x, sy = tree.y - 96, s = 0.5 + 0.5 * Math.sin(tick * 0.2);
  b.fillStyle = `rgb(255 214 90 / ${0.5 + 0.5 * s})`;
  b.fillRect(sx - 1, sy - 5, 2, 10); b.fillRect(sx - 5, sy - 1, 10, 2);
}

/** 도서관 처마에 반짝이는 전구줄과 문 위 리스, 창가 불빛 */
export function drawLibraryXmas(b: CanvasRenderingContext2D, lib: { x: number; y: number }, tick: number, night: boolean, mode: "deco" | "glow") {
  const cols = ["#ff6b6b", "#ffd65c", "#7fd6a0", "#8fb8ff"];
  for (let i = 0; i < 0; i++) {
    const x = lib.x - 48 + i * 6, y = lib.y - 51 + (Math.abs(i - 8) > 5 ? 0 : 0) + Math.round(Math.sin(i * 0.9) * 1.2);
    const on = (Math.floor(tick / 14) + i) % 3 !== 0;
    if (mode === "deco") { b.fillStyle = "#3a2a33"; b.fillRect(x, y - 1, 1, 1); b.fillStyle = on ? cols[i % 4] : "#8a7a6a"; b.fillRect(x, y, 2, 2); }
    if (mode === "glow" && on && night) {
      const g = b.createRadialGradient(x + 1, y + 1, 0, x + 1, y + 1, 7);
      g.addColorStop(0, "rgb(255 230 150 / 0.45)"); g.addColorStop(1, "rgb(255 230 150 / 0)");
      b.fillStyle = g; b.fillRect(x - 6, y - 6, 14, 14);
    }
  }
  if (mode === "deco") {
  // 문 위 리스
  const wx = lib.x + 2, wy = lib.y - 33;
  b.fillStyle = "#3a2a33"; b.fillRect(wx - 5, wy - 1, 11, 9);
  b.fillStyle = "#2f8f4a"; b.fillRect(wx - 4, wy, 9, 7);
  b.fillStyle = "#4fb868"; b.fillRect(wx - 3, wy + 1, 3, 2); b.fillRect(wx + 1, wy + 4, 3, 2);
  b.fillStyle = "#3a2a33"; b.fillRect(wx - 2, wy + 2, 5, 3);
  b.fillStyle = "#e84c4c"; b.fillRect(wx - 1, wy + 6, 3, 2); b.fillRect(wx - 3, wy + 3, 1, 1); b.fillRect(wx + 3, wy + 1, 1, 1);
  }
  if (mode === "glow" && night) {
    const g = b.createRadialGradient(lib.x + 2, lib.y - 6, 4, lib.x + 2, lib.y - 6, 44);
    g.addColorStop(0, "rgb(255 220 140 / 0.35)"); g.addColorStop(1, "rgb(255 220 140 / 0)");
    b.fillStyle = g; b.fillRect(lib.x - 42, lib.y - 50, 88, 88);
  }
}

const FULL_W = 124, FULL_H = 96, CASTLE_SCALE = 0.8;
export const CASTLE_W = Math.round((FULL_W + 2) * CASTLE_SCALE), CASTLE_H = Math.round(FULL_H * CASTLE_SCALE);

/** 마법의 성 도서관: 중앙고등학교 본관(정면) 모양. 총안 성가퀴 중앙 탑과 모서리 둥근 탑, 양옆 슬레이트 지붕 날개채(도머 창 넷), 양 끝의 박공 석조 동. 바닥 가운데는 (62, 94) */
function castleFull(lit: boolean): Grid {
  const g = grid(FULL_W, FULL_H);
  const INKC = "#3a2a33";
  const ST = "#b2aa99", STL = "#d5cdbb", STD = "#8c8474", MORT = "#8e8678";
  const SL = "#8197b4", SLL = "#9db1ca", SLD = "#687e9c", TRIM = "#8a3a3a", GREY = "#8a9a92";
  const glass = lit ? "#ffe07a" : "#a8d6ee", glassHi = lit ? "#fff4bf" : "#6d7e88";
  // 돌 쌓기: 한 줄 5칸, 돌 폭은 제각각
  const ash = (x0: number, y0: number, w: number, h: number) => {
    for (let y = y0; y < y0 + h; y++) {
      const row = Math.floor((y - y0) / 5), sh = row * 5 + Math.floor(hash(row, 3) * 7);
      for (let x = x0; x < x0 + w; x++) {
        const hh = hash(Math.floor((x + sh) / 7), row);
        let col = hh > 0.8 ? STL : hh < 0.2 ? "#a39b8a" : ST;
        if ((y - y0) % 5 === 4 || (x + sh) % 7 === 6) col = MORT;
        px(g, x, y, col);
      }
    }
  };
  const battle = (x0: number, y0: number, w: number, mw: number, gap: number) => {     // 총안: 돌기 폭 mw, 틈 gap (양끝이 돌기)
    rect(g, x0, y0 + 3, w, 3, STL); rect(g, x0, y0 + 5, w, 1, STD);
    for (let x = x0; x + mw <= x0 + w; x += mw + gap) { rect(g, x, y0, mw, 4, ST); rect(g, x, y0, mw, 1, STL); px(g, x + mw - 1, y0 + 2, STD); px(g, x + mw - 1, y0 + 3, STD); }
  };
  const turret = (cx: number, w: number, top: number, bottom: number, belts: number[]) => {
    const x0 = cx - Math.floor(w / 2);
    ash(x0, top + 6, w, bottom - top - 6);
    rect(g, x0 + w - 2, top + 6, 2, bottom - top - 6, STD); rect(g, x0, top + 6, 1, bottom - top - 6, STL);
    for (const by of belts) { rect(g, x0 - 1, by, w + 2, 3, STL); rect(g, x0 - 1, by + 2, w + 2, 1, STD); }
    battle(x0 - 1, top, w + 2, w === 5 ? 2 : 3, w === 7 || w === 5 ? 3 : 1);
  };
  // 격자창(돌 틀 없이 검은 틀 + 창살)
  // 창살: 안쪽 칸이 홀수면 1칸, 짝수면 2칸을 가운데에 둬서 창 하나하나가 좌우·상하 대칭
  const bar = (x: number, y: number, w: number, h: number, vert: boolean) => {
    const iw = w - 2, ih = h - 2;
    if (vert && iw >= 3 && iw % 2) { const bw = iw % 2 ? 1 : 2; rect(g, x + 1 + (iw - bw) / 2, y + 1, bw, ih, INKC); }
    if (ih >= 3) { const bh = ih % 2 ? 1 : 2; rect(g, x + 1, y + 1 + (ih - bh) / 2, iw, bh, INKC); }
  };
  const pane = (x: number, y: number, w: number, h: number) => {
    rect(g, x - 1, y - 1, w + 2, h + 2, STL); rect(g, x, y, w, h, INKC); rect(g, x + 1, y + 1, w - 2, h - 2, glass);
    bar(x, y, w, h, true);
  };
  const win3 = (x: number, y: number, n: number, h: number) => {     // n칸 창: 칸 폭 6, 창살 1 → 전체 폭 n*7+1
    const w = n * 7 + 1;
    rect(g, x - 2, y - 2, w + 4, h + 4, STL); rect(g, x - 2, y + h + 1, w + 4, 1, STD);
    rect(g, x, y, w, h, INKC);
    for (let i = 0; i < n; i++) {
      rect(g, x + 1 + i * 7, y + 1, 6, h - 2, glass); rect(g, x + 1 + i * 7, y + 1, 2, 2, glassHi);
      rect(g, x + 1 + i * 7, y + Math.floor(h / 2), 6, 1, INKC);
    }
  };
  // 슬레이트 지붕 + 작은 도머 창
  const slate = (x0: number, x1: number, top: number, base: number) => {
    for (let y = top; y < base; y++) for (let x = x0; x < x1; x++) {
      let c = SL;
      if ((y - top) % 4 === 3) c = SLD; else if ((x + Math.floor((y - top) / 4) * 3) % 8 === 0) c = SLD; else if ((y - top) % 4 === 0 && (x + Math.floor((y - top) / 4) * 3) % 8 === 4) c = SLL;
      px(g, x, y, c);
    }
  };
  const dormer = (x: number, y: number) => {
    for (let r = 0; r < 3; r++) rect(g, x + 2 - r, y + r, 2 + r * 2, 1, TRIM);
    rect(g, x, y + 3, 6, 6, GREY); rect(g, x + 1, y + 4, 4, 4, INKC); rect(g, x + 2, y + 5, 2, 2, glass);
  };

  // 양 끝 박공 석조 동
  for (const x0 of [0, 108]) {
    ash(x0, 52, 16, 38);
    for (let r = 0; r < 17; r++) {                                   // 석조 박공(경사 가장자리는 슬레이트)
      const half = Math.min(8, Math.floor(r / 2) + 1);
      rect(g, x0 + 8 - half, 35 + r, half * 2, 1, ST);
      px(g, x0 + 8 - half, 35 + r, SL); px(g, x0 + 7 + half, 35 + r, SL);
      if (r % 5 === 4) rect(g, x0 + 9 - half, 35 + r, half * 2 - 2, 1, MORT);
    }
    rect(g, x0, 52, 16, 2, STL); rect(g, x0, 53, 16, 1, STD);
    pane(x0 + 5, 41, 6, 7);
    for (const y of [57, 68, 79]) { pane(x0 + 2, y, 4, 7); pane(x0 + 10, y, 4, 7); }
  }
  // 양옆 날개채: 석벽 + 슬레이트 지붕 + 도머 넷 + 세 칸씩 두 줄 창
  for (const [wx0, wx1] of [[16, 48], [76, 108]] as [number, number][]) {
    ash(wx0, 55, wx1 - wx0, 35);
    slate(wx0, wx1, 42, 55);
    rect(g, wx0, 55, wx1 - wx0, 1, STL);
    for (let i = 0; i < 4; i++) dormer(wx0 + 1 + i * 8, 46);
    for (const y of [61, 76]) for (let i = 0; i < 3; i++) pane(wx0 + 2 + i * 10, y, 7, 9);
  }
  // 중앙 탑(정면, 폭 22): 본체 + 성가퀴 + 창 + 아치 문
  ash(51, 30, 22, 60);
  battle(51, 26, 22, 4, 2);
  rect(g, 51, 30, 22, 2, STL);
  const win4 = (y: number, h: number) => {                           // 세 칸 창(칸 폭 3·4·3, 창살은 모두 1칸)
    rect(g, 53, y - 2, 18, h + 4, STL);
    rect(g, 55, y, 14, h, INKC);
    const ih = h - 2, bh = ih % 2 ? 1 : 2;
    for (const [px0, pw] of [[56, 3], [60, 4], [65, 3]] as [number, number][]) { rect(g, px0, y + 1, pw, ih, glass); rect(g, px0, y + 1 + (ih - bh) / 2, pw, bh, INKC); }
  };
  win4(36, 9);
  rect(g, 51, 50, 22, 2, STL);
  win4(55, 7);
  rect(g, 53, 65, 18, 3, STL); rect(g, 53, 67, 18, 1, STD);          // 장식 판
  for (const x of [57]) { rect(g, x, 65, 3, 2, ST); px(g, x + 1, 65, STD); }
  // 모서리 둥근 탑 둘(폭 5)
  turret(50, 5, 22, 90, [38, 66]); turret(73, 5, 22, 90, [38, 66]);
  // 뾰족 아치 문(폭 14)
  for (let y = 0; y < 22; y++) { const hw = y < 4 ? y * 2 : 7; for (let x = 62 - hw - 2; x <= 61 + hw + 2; x++) px(g, x, 68 + y, STL); }
  for (let y = 0; y < 20; y++) { const hw = y < 4 ? y * 2 : 7; for (let x = 62 - hw; x <= 61 + hw; x++) px(g, x, 70 + y, INKC); }
  for (let y = 0; y < 17; y++) { const hw = y < 3 ? y * 2 : 5; for (let x = 62 - hw; x <= 61 + hw; x++) px(g, x, 72 + y, lit ? (y > 7 ? "#ffcf7a" : "#7a5a3a") : "#2b3036"); }
  rect(g, 61, 76, 2, 14, INKC);
  // 계단과 받침
  rect(g, 49, 90, 26, 2, "#cfc9bd"); rect(g, 45, 92, 34, 2, "#b8b2a6"); rect(g, 45, 94, 34, 1, STD);
  rect(g, 0, 90, 124, 1, STD);
  // 데칼코마니: 왼쪽 절반을 가운데 축(x = 61.5)을 따라 오른쪽에 그대로 뒤집어 붙인다
  for (let y = 0; y < FULL_H; y++) for (let x = 0; x < FULL_W / 2; x++) g.d[y * FULL_W + (FULL_W - 1 - x)] = g.d[y * FULL_W + x];
  return g;
}

/** 마법의 성: 양옆에 한 칸씩 여유를 둬 맨 바깥에도 테두리가 생기게 하고, 80%로 줄인다.
 *  줄일 때는 겹치는 면적이 가장 큰 색을 고르되, 얇은 창살(테두리색)은 가중치를 줘서 사라지지 않게 한다. */
export function castleGrid(lit: boolean): Grid {
  const f = castleFull(lit), pw = FULL_W + 2;
  const out = grid(CASTLE_W, CASTLE_H);
  const k = pw / CASTLE_W, kh = FULL_H / CASTLE_H;
  for (let ty = 0; ty < CASTLE_H; ty++) for (let tx = 0; tx < CASTLE_W; tx++) {
    const x0 = tx * k, x1 = (tx + 1) * k, y0 = ty * kh, y1 = (ty + 1) * kh;
    const score = new Map<string, number>();
    let filled = 0, total = 0;
    for (let sy = Math.floor(y0); sy < Math.ceil(y1); sy++) for (let sx = Math.floor(x0); sx < Math.ceil(x1); sx++) {
      const wgt = (Math.min(x1, sx + 1) - Math.max(x0, sx)) * (Math.min(y1, sy + 1) - Math.max(y0, sy));
      total += wgt;
      const fx = sx - 1, c = fx < 0 || fx >= FULL_W || sy >= FULL_H ? null : f.d[sy * FULL_W + fx];
      if (!c) continue;
      filled += wgt;
      score.set(c, (score.get(c) ?? 0) + wgt * (c === "#3a2a33" ? 1.7 : 1));
    }
    if (filled < total * 0.5) continue;
    let best = "", bv = -1;
    for (const [c, v] of score) if (v > bv) { bv = v; best = c; }
    out.d[ty * CASTLE_W + tx] = best;
  }
  for (let y = 0; y < CASTLE_H; y++) for (let x = 0; x < Math.floor(CASTLE_W / 2); x++) out.d[y * CASTLE_W + (CASTLE_W - 1 - x)] = out.d[y * CASTLE_W + x];   // 줄이면서 생긴 좌우 어긋남을 다시 맞춘다
  return outline(out);
}

/** 오늘 눈이 오는 정도(0 = 안 옴, 1 = 조금, 2 = 보통, 3 = 펑펑). 한국 날짜로 정해서 모두에게 같다.
 *  겨울(12~2월)과 크리스마스 기간(11/25~)에만 오고, 날마다 무작위로 오는 날과 안 오는 날이 갈린다. 12/24·25는 늘 온다. */
export function snowToday(d = new Date()): 0 | 1 | 2 | 3 {
  const k = new Date(d.getTime() + 9 * 3600_000);
  const y = k.getUTCFullYear(), m = k.getUTCMonth() + 1, day = k.getUTCDate();
  const winter = m === 12 || m <= 2 || (m === 11 && day >= 25);
  if (!winter) return 0;
  if (m === 12 && (day === 24 || day === 25)) return 3;
  let x = Math.imul(y * 372 + m * 31 + day, 2654435761) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0; x = (x ^ (x >>> 13)) >>> 0;
  const r = (x % 1000) / 1000;
  return r < 0.5 ? 0 : r < 0.72 ? 1 : r < 0.9 ? 2 : 3;
}

/** 바닥에 쌓인 눈의 정도(0~1). 눈 온 날 아침(한국 시간 8시까지)에만 쌓여 있고, 11시까지 녹아 낮에는 없다.
 *  겨울(11/25~2월)이 아니면 1(해당 없음). 12/24·25는 하루 종일 가득 쌓여 있다. */
export function snowCover(d = new Date()): number {
  const k = new Date(d.getTime() + 9 * 3600_000);
  const m = k.getUTCMonth() + 1, day = k.getUTCDate();
  const winter = m === 12 || m <= 2 || (m === 11 && day >= 25);
  if (!winter) return 1;
  if (m === 12 && (day === 24 || day === 25)) return 1;
  const lv = snowToday(d);
  if (lv === 0) return 0;
  const hr = k.getUTCHours() + k.getUTCMinutes() / 60;
  const peak = lv === 1 ? 0.5 : lv === 2 ? 0.8 : 1;
  if (hr < 8) return peak;
  if (hr >= 11) return 0;
  return peak * (11 - hr) / 3;
}
