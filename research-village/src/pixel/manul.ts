import { fromRows, grid, outline, stamp, type Grid } from "./core";
import { MANUL_FRAMES, MANUL_FRAME_H, MANUL_FRAME_W, MANUL_PAL } from "./manulFrames";

/** 마눌고양이(팔라스고양이). 프레임: sit0·sit1(앉아서 숨쉬기) · walk0~3(걷기, 왼쪽을 봄) · happy(쓰다듬을 때) */
export const MANUL_W = MANUL_FRAME_W + 2;
export const MANUL_H = MANUL_FRAME_H + 2;
const PAL: Record<string, string> = Object.fromEntries(MANUL_PAL.map((c, i) => ["abcdefghijklmnop"[i], c]));

/** 모서리를 부드럽게 두 배로 키운다(Scale2x): 같은 색 이웃이 둘 맞닿은 모서리를 둥글게 이어 계단이 덜 보인다 */
function scale2x(src: Grid): Grid {
  const out = grid(src.w * 2, src.h * 2), at = (x: number, y: number) => (x < 0 || y < 0 || x >= src.w || y >= src.h ? null : src.d[y * src.w + x]);
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
    const p = at(x, y), u = at(x, y - 1), d = at(x, y + 1), l = at(x - 1, y), r = at(x + 1, y);
    const e0 = l === u && l !== d && u !== r ? u : p, e1 = u === r && u !== l && r !== d ? r : p;
    const e2 = d === l && d !== r && l !== u ? l : p, e3 = r === d && r !== u && d !== l ? d : p;
    out.d[(2 * y) * out.w + 2 * x] = e0; out.d[(2 * y) * out.w + 2 * x + 1] = e1;
    out.d[(2 * y + 1) * out.w + 2 * x] = e2; out.d[(2 * y + 1) * out.w + 2 * x + 1] = e3;
  }
  return out;
}

/** 그림은 가로세로 2배 해상도이고, 마을에서는 MANUL_W × MANUL_H 크기로 찍는다 */
export function manulGrid(name: string): Grid {
  const body = fromRows(MANUL_FRAMES[name] ?? MANUL_FRAMES.sit0, PAL);
  const g = grid(MANUL_W, MANUL_H);
  stamp(g, body, 1, 1);
  return outline(scale2x(g));
}

/** 쓰다듬을 때 떠오르는 작은 하트 (5×5) */
export function heartGrid(): Grid {
  return fromRows([".r.r.", "rrrrr", "rrrrr", ".rrr.", "..r.."], { r: "#ff6f91" });
}
