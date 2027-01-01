import { disc, grid, hash, outline, px, rect, shade, type Grid } from "./core";

/** 새해맞이 거대 스노우볼. 분수·크리스마스 트리 자리에 선다. frame 0~3 은 속 눈송이가 내려오는 모습. */
export const SNOWBALL_W = 60;
export const SNOWBALL_H = 66;
export const SNOWBALL_BASE = { x: 30, y: 63 };   // 바닥 가운데(그림 안 좌표)

export function snowballGrid(frame: number, night = false): Grid {
  const g = grid(SNOWBALL_W, SNOWBALL_H);
  const cx = 30, cy = 27, R = 25;
  const GL = "#9fc2d8", GLD = "#6f93ad";
  const WOOD = "#8a5a3a", WOODL = "#b07a4e", WOODD = "#5e3c28", GOLD = "#e3b94e", GOLDD = "#b88a2c";

  const t = grid(SNOWBALL_W, SNOWBALL_H);   // 유리공 속 그림(밖으로 삐져나간 것은 잘라낸다)
  // ── 유리공 속: 하늘 → 아래로 갈수록 연한 하늘색, 눈 덮인 언덕, 작은 마을 ──
  disc(t, cx, cy, R, R, (x, y) => {
    const t = (y - (cy - R)) / (2 * R);
    return night ? shade("#27325a", Math.round(t * 30)) : shade("#bfe3f7", Math.round(-t * 18));
  });
  // 멀리 있는 언덕과 눈 쌓인 앞 언덕
  disc(t, cx - 12, cy + 17, 16, 6, night ? "#a9b9d8" : "#e3f1f8");
  disc(t, cx + 14, cy + 16, 17, 7, night ? "#b9c8e2" : "#f1f8fc");
  disc(t, cx, cy + 25, 24, 8, night ? "#d4dff0" : "#ffffff");
  // 작은 마을: 빨간 지붕 집, 노란 창, 전나무 둘, 가로등
  const house = (hx: number, hy: number) => {
    rect(t, hx, hy, 9, 7, "#f2e2c4"); rect(t, hx, hy + 6, 9, 1, "#cdb994");
    for (let r = 0; r < 4; r++) rect(t, hx - 1 + r, hy - 1 - r, 11 - r * 2, 1, r === 3 ? "#ffffff" : "#c9473f");
    rect(t, hx - 1, hy - 1, 11, 1, "#c9473f"); rect(t, hx + 1, hy - 3, 7, 1, "#ffffff");
    rect(t, hx + 1, hy + 2, 2, 2, night ? "#ffdf7a" : "#f6d27a"); rect(t, hx + 6, hy + 2, 2, 2, night ? "#ffdf7a" : "#f6d27a");
    rect(t, hx + 4, hy + 3, 2, 4, "#7a4a2a");
    px(t, hx + 7, hy - 5, "#8a8f98"); px(t, hx + 7, hy - 4, "#8a8f98");
  };
  const fir = (fx: number, fy: number, h: number) => {
    rect(t, fx, fy + h - 1, 1, 2, "#6a4a30");
    for (let r = 0; r < h - 1; r++) { const w = 1 + Math.floor(r * 0.9); rect(t, fx - w, fy + r, w * 2 + 1, 1, r % 3 === 2 ? "#2f6b4a" : "#3d8560"); if (r % 3 === 1) { px(t, fx - w, fy + r, "#ffffff"); px(t, fx + w, fy + r, "#ffffff"); } }
    px(t, fx, fy - 1, "#ffffff");
  };
  house(22, 37); fir(15, 33, 10); fir(42, 31, 12); fir(47, 37, 8); fir(37, 40, 6);
  rect(t, 10, 38, 1, 6, "#4a4a55"); px(t, 10, 37, night ? "#ffe9a0" : "#fff4c0"); px(t, 9, 37, night ? "#ffd868" : "#fff4c0");   // 가로등

  // ── 속에서 내리는 눈 ──
  for (let i = 0; i < 26; i++) {
    const bx = Math.floor(hash(i, 5) * 2 * R) - R, speed = 1 + (i % 3);
    const y = (Math.floor(hash(i, 9) * 50) + frame * speed * 3) % 48;
    const x = cx + bx + (i % 2 ? Math.round(Math.sin((y + i) / 4)) : 0), yy = cy - R + 2 + y;
    const dx = x - cx, dy = yy - cy;
    if (dx * dx + dy * dy < (R - 2) * (R - 2) && yy < 51) px(t, x, yy, i % 4 === 0 ? "#ffffff" : night ? "#e8f0ff" : "#ffffff");
  }

  // 속 그림은 유리공 안쪽 원 밖으로 나가지 않게 옮긴다
  for (let y = 0; y < 53; y++) for (let x = 0; x < g.w; x++) {
    const dx = x - cx, dy = y - cy;
    if (dx * dx + dy * dy <= (R + 0.35) * (R + 0.35) && t.d[y * g.w + x]) g.d[y * g.w + x] = t.d[y * g.w + x];
  }
  // ── 받침: 둥근 나무 받침과 금빛 띠 ──
  rect(g, 12, 56, 36, 7, WOOD); rect(g, 12, 56, 36, 2, WOODL); rect(g, 12, 61, 36, 2, WOODD);
  rect(g, 10, 60, 40, 3, WOOD); rect(g, 10, 60, 40, 1, WOODL); rect(g, 10, 62, 40, 1, WOODD);
  rect(g, 14, 58, 32, 1, GOLD); rect(g, 14, 59, 32, 1, GOLDD);
  for (const x of [20, 30, 40]) { px(g, x, 57, GOLD); px(g, x - 1, 57, GOLDD); }   // 금장 장식
  rect(g, 16, 53, 28, 3, WOODL); rect(g, 16, 55, 28, 1, WOODD);                    // 유리와 만나는 목

  // ── 유리: 가장자리 두께와 하이라이트 ──
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
    if (d > R - 1.2 && d <= R + 0.8 && y < 53) px(g, x, y, d > R - 0.2 ? GLD : GL);
  }
  for (let a = 0; a < 14; a++) { const t = 3.4 + a * 0.065; px(g, Math.round(cx + Math.cos(t) * (R - 4)), Math.round(cy + Math.sin(t) * (R - 4)), "#ffffff"); px(g, Math.round(cx + Math.cos(t) * (R - 5)), Math.round(cy + Math.sin(t) * (R - 5)), "#eaf6fd"); }
  px(g, cx - 14, cy - 12, "#ffffff"); px(g, cx - 15, cy - 11, "#ffffff"); rect(g, cx - 17, cy - 6, 2, 2, "#ffffff");
  px(g, cx + 15, cy + 13, "#e8f6fd"); px(g, cx + 14, cy + 14, "#e8f6fd");
  return outline(g);
}

/** 떡국 솥: 검은 큰 솥에 뽀얀 국물, 양옆 손잡이와 불. (김은 장면에서 따로 피운다) */
export const POT_W = 22;
export const POT_H = 16;
export function potGrid(): Grid {
  const g = grid(POT_W, POT_H);
  disc(g, 11, 8, 9, 6, "#3b3b46"); rect(g, 2, 4, 18, 2, "#4a4a58");
  disc(g, 11, 5, 8, 2, "#f6ecd2");
  for (const [x, y] of [[7, 5], [11, 4], [14, 5], [9, 6]] as [number, number][]) { disc(g, x, y, 1.4, 0.9, "#ffffff"); }
  px(g, 10, 5, "#3f9a3a"); px(g, 13, 6, "#f5c82e"); px(g, 6, 6, "#26302a");
  rect(g, 0, 6, 2, 2, "#2a2a32"); rect(g, 20, 6, 2, 2, "#2a2a32");
  rect(g, 4, 13, 14, 3, "#2a2a32"); for (const x of [6, 10, 14]) { px(g, x, 14, "#ff9a3f"); px(g, x, 15, "#ffd23f"); }
  return outline(g);
}
