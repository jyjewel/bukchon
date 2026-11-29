import { fromRows, grid, outline, px, type Grid } from "./core";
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

const INK = "#3a2a33";

export function petSprite(kind: string): Grid | null {
  if (kind === "baby") {
    // 기저귀 입은 아기: 동글동글한 큰 머리, 뾰족한 머리 한 가닥(분홍 방울), 또렷한 눈과 발그레한 볼, 앉아서 두 손을 모은 모습
    return sprite([
      ".....r",
      ".....s",
      "...sss",
      "..ssss",
      ".sssss",
      "ssssss",
      "ssssss",
      "sshkss",
      "sskkss",
      "spsssm",
      ".sssss",
      "..ssss",
      "..ssdd",
      ".wwwww",
      ".wwgww",
      "..ss..",
    ], { s: "#f8d3b2", k: INK, h: "#ffffff", p: "#f59aa0", r: "#f06a7a", m: "#c0504d", d: "#e8b48a", w: "#ffffff", g: "#d8dee9" },
    (put) => { put(8, 13, "#e8eef8"); put(5, 13, "#d8dee9"); put(6, 13, "#f2c64e"); put(5, 14, "#e8eef8"); });
  }
  return null;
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
