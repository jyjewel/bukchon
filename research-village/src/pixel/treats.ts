import { disc, grid, outline, px, rect, type Grid } from "./core";
import { snackGrid, type SnackId } from "./snacks";

/** 건네기 메뉴: 음료 8가지와 간식 7가지 (고르는 카드·간식 상자에 쓰는 도트 그림, 18×15) */
export const TREAT_W = 18;
export const TREAT_H = 15;
export type TreatId =
  | "vinchaud" | "ssanghwa" | "beer" | "espresso" | "americano" | "yuja" | "moonwalk" | "hibiscus" | "strawshake"
  | "bungeoppang" | "tangerine" | "mandu" | "cookie" | "buche" | "tteokguk" | "cheesecake" | "jerky" | "cupramen" | "gimbap";

const G = "#e9f2f7";   // 유리
const GS = "#c4d9e6";  // 유리 그늘
const WHITE = "#ffffff";

/** 김이 올라가는 모양: 외곽선을 두른 다음에 옅은 점으로만 찍는다(안 그러면 검은 격자가 된다) */
const wisp = (g: Grid, x: number, y: number) => { for (const [dx, dy] of [[0, 0], [1, -1], [0, -2], [3, 0], [4, -1], [3, -2]] as [number, number][]) px(g, x + dx, y + dy, "#b9c6d6"); };

/** 손잡이 달린 머그(몸통 색, 안쪽 음료 색) */
function mug(g: Grid, body: string, liquid: string, x = 3, y = 5, w = 9, h = 8) {
  rect(g, x, y, w, h, body); rect(g, x, y + h - 2, w, 2, shade2(body));
  rect(g, x + 1, y + 1, w - 2, 2, liquid);
  rect(g, x + w, y + 2, 2, 1, body); rect(g, x + w + 1, y + 3, 1, 3, body); rect(g, x + w, y + 6, 2, 1, body);   // 손잡이
}
const shade2 = (hex: string) => {
  const n = parseInt(hex.slice(1), 16), r = Math.max(0, (n >> 16) - 28), gg = Math.max(0, ((n >> 8) & 255) - 28), b = Math.max(0, (n & 255) - 28);
  return `#${((r << 16) | (gg << 8) | b).toString(16).padStart(6, "0")}`;
};

export function treatGrid(kind: TreatId): Grid {
  if (kind === "bungeoppang" || kind === "tangerine" || kind === "cookie" || kind === "buche") return snackGrid(kind as SnackId);
  const g = grid(TREAT_W, TREAT_H);
  let steamAt: [number, number] | null = null;
  if (kind === "vinchaud") {
    // 뱅쇼: 유리 머그에 짙은 와인빛, 오렌지 조각과 계피 스틱
    rect(g, 3, 5, 9, 8, G); rect(g, 3, 11, 9, 2, GS); rect(g, 4, 6, 7, 6, "#8e1a34"); rect(g, 4, 6, 7, 1, "#b02a48");
    rect(g, 12, 7, 2, 1, G); rect(g, 13, 8, 1, 3, G); rect(g, 12, 11, 2, 1, G);
    disc(g, 8, 6, 2.2, 1, "#ff9a2e"); px(g, 7, 6, "#ffd48a"); px(g, 9, 6, "#ffd48a");
    rect(g, 10, 1, 1, 6, "#8a4a26"); px(g, 10, 1, "#b8723a");
    steamAt = [4, 3];
  } else if (kind === "ssanghwa") {
    // 쌍화차: 짙은 갈색 찻잔, 대추와 잣
    mug(g, "#d9c9a8", "#5a3420", 3, 5, 9, 8);
    px(g, 5, 6, "#c0392b"); px(g, 6, 6, "#c0392b"); px(g, 8, 6, "#f1e3b8"); px(g, 9, 6, "#f1e3b8"); px(g, 10, 6, "#7a9a3a");
    rect(g, 3, 5, 9, 1, "#c4b08a");
    steamAt = [4, 3];
  } else if (kind === "beer") {
    // 맥주: 황금빛 맥주에 하얀 거품
    rect(g, 3, 4, 9, 9, "#e0a53a"); rect(g, 4, 5, 1, 7, "#f3c25a"); rect(g, 3, 3, 9, 3, WHITE); px(g, 4, 2, WHITE); px(g, 7, 2, "#f0f0f6"); px(g, 10, 2, WHITE); px(g, 6, 1, "#f0f0f6");
    rect(g, 3, 11, 9, 2, "#c9871f");
    rect(g, 12, 6, 2, 1, "#e9e2c8"); rect(g, 13, 7, 1, 4, "#e9e2c8"); rect(g, 12, 11, 2, 1, "#e9e2c8");
    px(g, 7, 8, "#fff0b8"); px(g, 9, 10, "#fff0b8"); px(g, 6, 11, "#fff0b8");
  } else if (kind === "espresso") {
    // 에스프레소: 작은 하얀 잔과 받침, 진한 크레마
    rect(g, 4, 6, 8, 5, WHITE); rect(g, 4, 6, 8, 1, "#3a1f12"); rect(g, 5, 7, 6, 1, "#b8864a"); rect(g, 4, 9, 8, 2, "#e4e4ec");
    rect(g, 12, 7, 2, 1, WHITE); rect(g, 13, 8, 1, 2, WHITE);
    rect(g, 2, 11, 12, 2, "#e4e4ec"); rect(g, 2, 13, 12, 1, "#c4c4d0");
    rect(g, 14, 10, 3, 1, "#c9ced6");
    steamAt = [5, 4];
  } else if (kind === "americano") {
    // 아이스 아메리카노: 투명한 컵에 얼음과 진한 커피, 빨대
    rect(g, 4, 3, 8, 11, G); rect(g, 5, 5, 6, 8, "#4a2c1c"); rect(g, 4, 13, 8, 1, GS);
    for (const [x, y] of [[5, 6], [8, 7], [6, 9]] as [number, number][]) { rect(g, x, y, 2, 2, "#d9ecf6"); px(g, x, y, WHITE); }
    rect(g, 4, 3, 8, 1, WHITE); rect(g, 9, 0, 1, 10, "#2f2a3a"); px(g, 10, 0, "#2f2a3a");
    px(g, 6, 11, "#6a4430");
  } else if (kind === "yuja") {
    // 유자차: 유리 머그에 노란 유자청, 유자 껍질
    rect(g, 3, 5, 9, 8, G); rect(g, 3, 11, 9, 2, GS); rect(g, 4, 6, 7, 6, "#f2b42a"); rect(g, 4, 6, 7, 1, "#f8d36a");
    rect(g, 12, 7, 2, 1, G); rect(g, 13, 8, 1, 3, G); rect(g, 12, 11, 2, 1, G);
    for (const [x, y] of [[5, 8], [7, 9], [9, 8], [6, 10], [9, 10]] as [number, number][]) { px(g, x, y, "#ffe27a"); px(g, x + 1, y, "#e08a14"); }
    rect(g, 10, 1, 1, 6, "#c9ced6");
    steamAt = [4, 3];
  } else if (kind === "moonwalk") {
    // 달빛걷기: 남색 찻잔에 노란 초승달, 은은한 보랏빛 차와 별
    mug(g, "#2f3a7a", "#b69be0", 3, 5, 9, 8);
    disc(g, 7, 9, 2.2, 2.2, "#ffe27a"); disc(g, 8.4, 8.4, 1.8, 1.8, "#2f3a7a"); px(g, 10, 7, "#ffe27a"); px(g, 5, 8, "#ffe27a");
    rect(g, 3, 5, 9, 1, "#4a58a8");
    steamAt = [4, 3]; px(g, 9, 2, "#ffe27a");
  } else if (kind === "hibiscus") {
    // 히비스커스: 유리잔에 선명한 붉은 차와 얼음, 잔 둘레의 히비스커스 꽃
    rect(g, 4, 4, 8, 10, G); rect(g, 5, 6, 6, 7, "#c4163e"); rect(g, 5, 6, 6, 1, "#e0385a"); rect(g, 4, 13, 8, 1, GS);
    for (const [x, y] of [[6, 7], [9, 9]] as [number, number][]) { rect(g, x, y, 2, 2, "#f4b4c4"); px(g, x, y, WHITE); }
    disc(g, 12, 4, 2, 1.8, "#ff4d6a"); px(g, 11, 3, "#ff8aa0"); px(g, 13, 5, "#d9304e"); px(g, 12, 4, "#ffd65c"); px(g, 12, 5, "#ffd65c");
    rect(g, 9, 1, 1, 8, "#2f2a3a");
  } else if (kind === "mandu") {
    // 손만두: 대나무 찜기 위의 반달 모양 만두 세 개(주름과 부추 속)
    rect(g, 1, 10, 16, 4, "#d9b26a"); rect(g, 1, 10, 16, 1, "#ecd08a"); rect(g, 1, 13, 16, 1, "#b8904a");
    for (const x of [4, 8, 12]) rect(g, x, 11, 1, 2, "#b8904a");
    const dumpling = (x: number, y: number) => {
      rect(g, x, y + 2, 5, 3, "#fff8ec"); rect(g, x + 1, y, 3, 2, "#f6efe0"); px(g, x, y + 1, "#f6efe0"); px(g, x + 4, y + 1, "#f6efe0"); rect(g, x, y + 4, 5, 1, "#e0d4b8");
      px(g, x + 1, y, "#e0d4b8"); px(g, x + 3, y, "#e0d4b8"); px(g, x + 1, y + 3, "#ebe0c6"); px(g, x + 3, y + 3, "#ebe0c6");
    };
    dumpling(1, 5); dumpling(7, 5); dumpling(13, 5);
    steamAt = [4, 3];
  } else if (kind === "cheesecake") {
    // 치즈케이크: 연한 노랑 속살, 갈색 과자 받침, 윗면의 블루베리
    rect(g, 2, 8, 14, 4, "#f7e08a"); rect(g, 3, 5, 12, 3, "#fbeaa0"); rect(g, 4, 3, 10, 2, "#fff4c0");
    rect(g, 2, 11, 14, 2, "#a8693a"); rect(g, 2, 12, 14, 1, "#8a5226");
    rect(g, 2, 8, 14, 1, "#e8c660"); rect(g, 3, 7, 1, 1, "#e8c660");
    for (const [x, y] of [[6, 2], [9, 3], [11, 2]] as [number, number][]) { disc(g, x, y, 1, 1, "#3a4fa0"); px(g, x, y - 1, "#6a82d4"); }
    px(g, 7, 10, "#f0cf6a"); px(g, 12, 9, "#f0cf6a");
  } else if (kind === "strawshake") {
    // 딸기 쉐이크: 분홍 쉐이크, 휘핑크림과 딸기, 빨대
    rect(g, 4, 5, 10, 9, G); rect(g, 4, 12, 10, 2, GS); rect(g, 5, 6, 8, 7, "#ff9eb8"); rect(g, 5, 6, 8, 2, "#ffc2d2"); rect(g, 5, 11, 8, 2, "#f27b9c");
    px(g, 7, 9, "#d94a72"); px(g, 10, 10, "#d94a72"); px(g, 9, 8, "#fff");
    rect(g, 4, 3, 10, 2, "#fffafc"); rect(g, 6, 2, 6, 1, "#fffafc"); rect(g, 7, 1, 4, 1, "#ffffff");
    disc(g, 9, 1, 1.5, 1, "#e8244d"); px(g, 9, 0, "#3f9a3a");
    rect(g, 13, 0, 1, 8, "#ffffff"); rect(g, 13, 2, 1, 1, "#e8244d"); rect(g, 13, 5, 1, 1, "#e8244d");
  } else if (kind === "tteokguk") {
    // 떡국: 하얀 그릇에 뽀얀 국물, 동글동글 떡 조각, 노란 지단, 초록 파, 김 가루
    rect(g, 2, 8, 14, 1, "#ffffff"); rect(g, 3, 9, 12, 3, "#ffffff"); rect(g, 5, 12, 8, 2, "#ffffff"); rect(g, 3, 11, 12, 1, "#dfe6ee"); rect(g, 5, 13, 8, 1, "#dfe6ee"); rect(g, 6, 14, 6, 1, "#c9d3de");
    disc(g, 9, 8, 7, 2.2, "#f6ecd2");
    for (const [x, y] of [[6, 7], [9, 6], [12, 7], [8, 9], [11, 9]] as [number, number][]) { disc(g, x, y, 1.6, 1, "#ffffff"); px(g, x - 1, y + 1, "#d9cfb6"); px(g, x + 1, y + 1, "#d9cfb6"); }
    rect(g, 5, 6, 3, 1, "#f5c82e"); rect(g, 10, 8, 3, 1, "#f5c82e");
    for (const [x, y] of [[7, 8], [10, 7], [13, 8], [5, 8]] as [number, number][]) px(g, x, y, "#3f9a3a");
    px(g, 8, 6, "#26302a"); px(g, 12, 9, "#26302a"); px(g, 6, 9, "#26302a");
    steamAt = [6, 3];
  } else if (kind === "gimbap") {
    // 김밥: 썰어 놓은 단면 세 알(검은 김 테두리, 흰 밥, 노랑·주황·초록·분홍 속)
    const slice = (cx: number, cy: number) => {
      for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
        const d = Math.hypot(x, y);
        if (d <= 3.6) px(g, cx + x, cy + y, "#26302a");
        if (d <= 2.7) px(g, cx + x, cy + y, "#fbfbf2");
      }
      const f: [number, number, string][] = [[-1, -1, "#f5c82e"], [0, -1, "#f5c82e"], [1, 0, "#f08a24"], [-1, 1, "#e8708a"], [0, 1, "#e8708a"], [1, -1, "#3f9a3a"], [-2, 0, "#3f9a3a"], [1, 1, "#d9c27a"]];
      for (const [dx, dy, c] of f) px(g, cx + dx, cy + dy, c);
      px(g, cx + 2, cy - 1, "#e6e2cf");
    };
    slice(5, 4); slice(13, 4); slice(9, 10);
  } else if (kind === "cupramen") {
    // 컵라면: 빨간 종이컵에 노란 띠, 반쯤 열린 하얀 뚜껑, 나무젓가락과 김
    for (let y = 6; y <= 13; y++) { const inset = Math.floor((y - 6) / 2); rect(g, 3 + inset, y, 12 - inset * 2, 1, y === 9 || y === 10 ? "#ffd23f" : "#e0383f"); }
    rect(g, 3, 5, 12, 2, "#fffaf0"); rect(g, 3, 5, 12, 1, "#e9e2d0");
    rect(g, 3, 4, 5, 1, "#fffaf0"); px(g, 3, 3, "#fffaf0"); px(g, 4, 3, "#e9e2d0");
    rect(g, 11, 1, 1, 5, "#c9a24e"); rect(g, 13, 2, 1, 4, "#c9a24e"); px(g, 11, 1, "#e0c070");
    px(g, 7, 10, "#e0383f"); px(g, 9, 10, "#e0383f"); px(g, 8, 9, "#e0383f");
    steamAt = [6, 3];
  } else {
    // 육포: 질긴 결이 보이는 짙은 붉은 갈색 육포 세 장과 묶음 끈
    const strip = (x: number, y: number, w: number, tilt: number) => {
      for (let i = 0; i < w; i++) {
        const yy = y + Math.round((i * tilt) / w), th = i % 5 === 0 ? 2 : 3;
        rect(g, x + i, yy, 1, th, i % 2 ? "#8a3a26" : "#a14c32"); px(g, x + i, yy, "#c4703f");
        if (i % 3 === 1) px(g, x + i, yy + 1, "#5e2619");
      }
    };
    strip(1, 2, 13, 2); strip(3, 6, 13, -2); strip(1, 10, 14, 1);
    rect(g, 9, 1, 2, 13, "#d9c27a"); rect(g, 9, 1, 1, 13, "#e8d690"); px(g, 9, 7, "#b8a050"); px(g, 10, 4, "#b8a050");
  }
  const out = outline(g);
  if (steamAt) wisp(out, steamAt[0], steamAt[1]);
  return out;
}

export const TREAT_DRINKS: TreatId[] = ["vinchaud", "ssanghwa", "beer", "espresso", "americano", "yuja", "moonwalk", "hibiscus", "strawshake"];
export const TREAT_SNACKS: TreatId[] = ["bungeoppang", "tangerine", "mandu", "cookie", "tteokguk", "cheesecake", "jerky", "cupramen", "gimbap"];
