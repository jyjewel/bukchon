import { fromRows, grid, outline, px, type Grid } from "./core";
import { BABY_FRAMES, BABY_PAL } from "./babyFrames";
import { POODLE_FRAMES, POODLE_PAL } from "./poodleFrames";

/**
 * 반려동물 도트 그림. 왼쪽 절반만 글자로 그리면 거울처럼 오른쪽이 채워지고(얼굴이 좌우 대칭),
 * 꼬리처럼 한쪽에만 있는 부분은 extra 로 덧그린다. 글자는 팔레트(pal)의 색이고 '.' 은 빈칸.
 */
function sprite(half: string[], pal: Record<string, string>, extra?: (put: (x: number, y: number, c: string) => void) => void, pad = 3, extraW = 0): Grid {
  const rows = half.map((r) => r + [...r].reverse().join(""));
  const g = grid(rows[0].length + pad * 2 + extraW, rows.length + pad * 2);
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) px(g, x + pad, y + pad, pal[ch]); }));
  extra?.((x, y, c) => px(g, x + pad, y + pad, c));
  return outline(g);
}


/** 위츄: 민트색 별 모양 캐릭터와 양옆의 푸른 별 박힌 구름 날개 (키링 속 그 모습). 책장 칸에 놓는 소품 */
export function wichuSprite(): Grid {
  return sprite([
    ".........m",
    "........mm",
    "..cc....mm",
    ".ccccmmmmm",
    "cscccmmwkm",
    "ccccCmpkkm",
    ".CCCCmmmmm",
    "..CC..ddd.",
    "......dd..",
  ], { m: "#98e6b4", d: "#6fc896", c: "#e4e9fb", C: "#b9c6ee", s: "#6a9be0", k: "#2b3a6b", w: "#ffffff", p: "#f7a8b8" },
  (put) => { put(6, 3, "#c9f6d8"); put(13, 3, "#c9f6d8"); put(15, 3, "#6a9be0"); put(16, 2, "#e4e9fb"); put(17, 2, "#e4e9fb"); put(15, 4, "#e4e9fb"); }, 2);
}

/** 연구실 갈색 푸들: 왼쪽을 보고 앉은 모습. 0 = 눈 뜬 모습, 1 = 눈 감은 모습(깜박임) */
export function poodleFrame(i: 0 | 1): Grid {
  return fromRows(POODLE_FRAMES[i], Object.fromEntries(POODLE_PAL.map((c, k) => ["abcdefghijklmnop"[k], c])));
}

/** 연구실 아기: 앉아서 앞을 보는 모습. 0 = 눈 뜬 모습, 1 = 눈 감은 모습(깜박임) */
export function babyFrame(i: 0 | 1): Grid {
  return fromRows(BABY_FRAMES[i], Object.fromEntries(BABY_PAL.map((c, k) => ["abcdefghijklmnop"[k], c])));
}
