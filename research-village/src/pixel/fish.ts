import { grid, outline, px as px0, rect as rect0, type Grid } from "./core";
const px = (g: Grid, x: number, y: number, c: string) => px0(g, x + 1, y + 1, c);
const rect = (g: Grid, x: number, y: number, w: number, h: number, c: string) => rect0(g, x + 1, y + 1, w, h, c);

/** 작은 물고기(오른쪽이 머리). frame 0·1 은 꼬리 모양이 달라 팔딱거리는 느낌이 난다 */
export function fishGrid(frame: 0 | 1): Grid {
  const g = grid(14, 9);
  rect(g, 3, 2, 7, 3, "#8fc7ea"); rect(g, 4, 1, 4, 1, "#8fc7ea"); rect(g, 4, 5, 4, 1, "#8fc7ea");
  rect(g, 3, 4, 7, 1, "#dff1fb");                       // 배
  rect(g, 5, 2, 1, 3, "#5d9cc8"); rect(g, 7, 2, 1, 3, "#5d9cc8");   // 줄무늬
  px(g, 9, 2, "#3a2a33");                                // 눈
  if (frame === 0) { rect(g, 0, 1, 3, 2, "#6fb0d8"); rect(g, 0, 4, 3, 2, "#6fb0d8"); px(g, 2, 3, "#6fb0d8"); }
  else { rect(g, 0, 2, 3, 3, "#6fb0d8"); px(g, 0, 1, "#6fb0d8"); px(g, 0, 5, "#6fb0d8"); }
  return outline(g);
}
