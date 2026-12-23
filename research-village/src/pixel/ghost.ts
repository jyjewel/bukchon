import { grid, outline, px, rect, type Grid } from "./core";

/** 물귀신(작고 하얀 유령). frame 0·1 은 치맛자락이 달라 일렁인다 */
export function ghostGrid(frame: 0 | 1): Grid {
  const g = grid(14, 18);
  const body = "#eaf4fb", shade = "#b9d3e6";
  rect(g, 4, 1, 6, 1, body); rect(g, 3, 2, 8, 1, body); rect(g, 2, 3, 10, 11, body);
  rect(g, 10, 4, 2, 10, shade); rect(g, 3, 12, 8, 1, shade);
  for (const x of frame === 0 ? [2, 5, 8] : [3, 6, 9]) rect(g, x, 14, 3, 2, body);
  for (const x of frame === 0 ? [3, 6, 9] : [2, 5, 8]) px(g, x + 1, 15, shade);
  rect(g, 4, 6, 2, 2, "#3a2a33"); rect(g, 8, 6, 2, 2, "#3a2a33");           // 눈
  rect(g, 6, 10, 2, 2, "#3a2a33");                                         // 놀란 입
  rect(g, 2, 8, 1, 3, body); rect(g, 12, 6, 1, 3, body);                    // 팔
  px(g, 4, 5, "#8fc7ea"); px(g, 9, 5, "#8fc7ea");
  return outline(g);
}
