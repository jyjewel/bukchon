import { hash } from "./core";

const COLORS = ["#ff6f91", "#ffd23f", "#7be0a8", "#8fc7ea", "#ffffff", "#c79bff", "#ff9a3f"];

/** 불꽃놀이: 시각만으로 정해져서 모두에게 같은 불꽃이 같은 자리에서 터진다. level 2 는 더 빽빽하다 */
export function drawFireworks(b: CanvasRenderingContext2D, ms: number, W: number, level: 1 | 2) {
  const period = level === 2 ? 1100 : 2800, n = level === 2 ? 5 : 2;
  for (let k = 0; k < n; k++) {
    const off = (k * period) / n, t0 = ms + off, slot = Math.floor(t0 / period), t = (t0 % period) / period;
    if (t > 0.92) continue;
    const seed = slot * 13 + k, cx = 40 + hash(seed, 1) * (W - 80), cy = 22 + hash(seed, 2) * 70, col = COLORS[Math.floor(hash(seed, 3) * COLORS.length)], col2 = COLORS[Math.floor(hash(seed, 4) * COLORS.length)];
    if (t < 0.2) {                                   // 쏘아 올리는 불꽃
      const u = t / 0.2;
      b.fillStyle = "#fff6b0"; b.fillRect(Math.round(cx), Math.round(cy + (1 - u) * 60), 1, 3);
      continue;
    }
    const u = (t - 0.2) / 0.72, e = 1 - (1 - u) * (1 - u), r = 4 + e * 30, drop = u * u * 12;
    if (u < 0.12) { b.fillStyle = "#ffffff"; b.fillRect(Math.round(cx) - 2, Math.round(cy) - 2, 5, 5); }   // 터지는 순간의 번쩍임
    for (let ring = 0; ring < 2; ring++) {
      const rr = ring === 0 ? r : r * 0.55, n = ring === 0 ? 30 : 16;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + hash(seed, 5) * 6 + ring * 0.2;
        b.fillStyle = (i + ring) % 2 ? col : col2;
        for (let tr = 0; tr < 4; tr++) {                         // 꼬리를 끌며 퍼진다
          const d = rr * (1 - tr * 0.1);
          b.globalAlpha = Math.max(0, (1 - u * u) * (1 - tr * 0.25));
          const sz = tr === 0 && u < 0.6 ? 2 : 1;
          b.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d + drop * (1 - tr * 0.1)), sz, sz);
        }
      }
    }
    b.globalAlpha = 1;
  }
}
