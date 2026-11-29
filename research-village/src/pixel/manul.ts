import { fromRows, outline, stamp, grid, type Grid } from "./core";

/** 마눌고양이(팔라스고양이): 납작하고 동그란 얼굴, 낮게 붙은 작은 귀, 두툼한 회색 털, 줄무늬 꼬리 */
const PAL = { g: "#b8b2a6", G: "#8d877c", w: "#efece3", k: "#3a2a33", p: "#e69aa4", e: "#e4c24a", d: "#6e685f" };

// 왼쪽 절반(9칸)만 그리고 거울처럼 오른쪽을 채운다. 마지막 줄은 걸을 때 번갈아 바뀐다
const HEAD = [
  ".gg......",
  "gGgggkggg",
  "ggggggggg",
  "ggekgwwww",
  "ggkkgwwww",
  "gggwwwwwp",
  ".ggwwwwwk",
  ".gggwwwww",
  ".ggggwwww",
  ".gGgggwww",
  ".ggggggww",
  ".gGgGgwww",
];
const FEET: Record<"a" | "b" | "sit", string> = {
  a: ".dd.ddwww",
  b: "..dd.dwww",
  sit: ".ddddwwww",
};

function frame(feet: keyof typeof FEET): Grid {
  const half = [...HEAD, FEET[feet]];
  const rows = half.map((r) => r + [...r].reverse().join(""));
  const body = fromRows(rows, PAL);
  const g = grid(body.w + 6, body.h + 2);
  stamp(g, body, 1, 2);
  // 줄무늬 꼬리: 오른쪽 아래에서 위로 말려 올라간다
  const tail: [number, number, string][] = [[19, 11, "#b8b2a6"], [20, 10, "#3a2a33"], [20, 9, "#b8b2a6"], [21, 8, "#b8b2a6"], [21, 7, "#3a2a33"], [21, 6, "#b8b2a6"], [20, 5, "#b8b2a6"], [19, 5, "#3a2a33"], [19, 12, "#b8b2a6"], [20, 11, "#b8b2a6"], [20, 12, "#b8b2a6"]];
  for (const [x, y, c] of tail) { if (x < g.w && y < g.h) g.d[y * g.w + x] = c; }
  return outline(g);
}

export const MANUL_W = 24;
export const MANUL_H = 17;
export function manulGrid(f: "a" | "b" | "sit"): Grid { return frame(f); }

/** 쓰다듬을 때 떠오르는 작은 하트 (5×5) */
export function heartGrid(): Grid {
  return fromRows([".r.r.", "rrrrr", "rrrrr", ".rrr.", "..r.."], { r: "#ff6f91" });
}
