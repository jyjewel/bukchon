import { fromRows, grid, outline, stamp, type Grid } from "./core";
import { MANUL_FRAMES, MANUL_FRAME_H, MANUL_FRAME_W, MANUL_PAL } from "./manulFrames";

/** 마눌고양이(팔라스고양이). 프레임: sit0·sit1(앉아서 숨쉬기) · walk0~3(걷기, 왼쪽을 봄) · happy(쓰다듬을 때) */
export const MANUL_W = MANUL_FRAME_W + 2;
export const MANUL_H = MANUL_FRAME_H + 2;
const PAL: Record<string, string> = Object.fromEntries(MANUL_PAL.map((c, i) => ["abcdefghijklmnop"[i], c]));

export function manulGrid(name: string): Grid {
  const body = fromRows(MANUL_FRAMES[name] ?? MANUL_FRAMES.sit0, PAL);
  const g = grid(MANUL_W, MANUL_H);
  stamp(g, body, 1, 1);
  return outline(g);
}

/** 쓰다듬을 때 떠오르는 작은 하트 (5×5) */
export function heartGrid(): Grid {
  return fromRows([".r.r.", "rrrrr", "rrrrr", ".rrr.", "..r.."], { r: "#ff6f91" });
}
