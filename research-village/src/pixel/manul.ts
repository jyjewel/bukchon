import { fromRows, outline, grid, stamp, type Grid } from "./core";

/**
 * 마눌고양이(팔라스고양이): 작은 줄무늬 얼굴에 비해 팡팡하게 부푼 겨울 털 몸통,
 * 낮게 붙은 작은 귀, 두 앞발로 줄무늬 꼬리를 밟고 앉은 모습
 */
const PAL = { g: "#b3a283", G: "#8e7e66", w: "#efe9da", l: "#d8caa8", k: "#3a2a33", p: "#d68c8c", e: "#d9c04a", s: "#5c5046", t: "#4b4650", r: "#8f8c96", h: "#c9b78f" };

// 왼쪽 절반(12칸)만 그리고 거울처럼 오른쪽을 채운다
const HALF = [
  "....gg......",
  "....ggsgsgsg",
  "...ggggggggg",
  "...ggsekgggg",
  "..gsgggggglw",
  "..sggggggwwp",
  "..gggggggwwk",
  "...ggggglwww",
  "..ggggggwwww",
  ".gggggggggww",
  "ggggggggggwl",
  "ggGggggggggl",
  "gggggGgggggg",
  "gggggggggggg",
  "gGgggggglllg",
  "gggggggllllg",
  "gggttrtthhhg",
  ".ggttrttrttt",
  "..gggggggggg",
];

export const MANUL_W = 26;
export const MANUL_H = 21;

export function manulGrid(): Grid {
  const rows = HALF.map((r) => r + [...r].reverse().join(""));
  const body = fromRows(rows, PAL);
  const g = grid(MANUL_W, MANUL_H);
  stamp(g, body, 1, 1);
  return outline(g);
}

/** 쓰다듬을 때 떠오르는 작은 하트 (5×5) */
export function heartGrid(): Grid {
  return fromRows([".r.r.", "rrrrr", "rrrrr", ".rrr.", "..r.."], { r: "#ff6f91" });
}
