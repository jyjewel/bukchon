import type { DayPhase } from "@/lib/time";
import type { Avatar, LabStyle } from "@/lib/types";
import { ACHIEVEMENT_KINDS } from "@/lib/constants";
import { DEFAULT_LAB_STYLE } from "@/lib/labStyle";
import { SPINE_COLORS, type SpineColor } from "./shelf";
import { avatarGrid } from "./avatar";
import { eatGrid } from "./eat";
import { babyFrame, poodleFrame, wichuSprite } from "./pets";
import { miniBadgeGrid } from "./badges";
import { disc, get, grid, hash, outline, px, rect, rng, shade, stamp, type Grid } from "./core";

export const PORTAL_HOLE = { x: 34, y: 52 };
export const ROOM_W = 144;
export const ROOM_H = 84;
const WOOD = "#b98552", WOOD_D = "#8e5f3b", WOOD_L = "#dcaa72";

/** 연구실 내부. 꾸미기 설정(style)이 벽지·바닥·커튼·러그·창밖 풍경·반려동물·소품에 쓰인다. */
export function roomGrid(opts: { slot: number; avatar: Avatar; inside: boolean; studying: boolean; phase: DayPhase; frame: number; boardCount: number; postitColors: string[]; shelf: string[]; gifts?: string[]; tips?: number; badges?: string[]; calendar?: { days: Record<string, number>; today: string } | null; bouquet?: boolean; favs?: { shelf: number; color: string }[]; style?: LabStyle; petAct?: { kind: "hop" | "shake" | "nod"; t: number } }): Grid {
  const st = opts.style ?? DEFAULT_LAB_STYLE;
  const wall = st.wall;
  const accent = st.accent; // 커튼·러그 색
  const g = grid(ROOM_W, ROOM_H);
  const r = rng(opts.slot + 3);

  // 벽지
  rect(g, 0, 0, ROOM_W, 54, wall);
  if (st.pattern === "stripe") {
    for (let x = 4; x < ROOM_W; x += 8) rect(g, x, 0, 2, 44, shade(wall, 10));
    for (let x = 0; x < ROOM_W; x += 8) for (let y = 5; y < 42; y += 10) px(g, x + (y % 20 ? 0 : 4), y, shade(wall, -22));
  } else if (st.pattern === "dots") {
    for (let y = 4; y < 42; y += 8) for (let x = (y % 16 ? 0 : 4); x < ROOM_W; x += 8) { px(g, x, y, shade(wall, -26)); px(g, x + 1, y, shade(wall, -26)); px(g, x, y + 1, shade(wall, -26)); px(g, x + 1, y + 1, shade(wall, -26)); }
  } else if (st.pattern === "check") {
    for (let y = 0; y < 43; y += 6) for (let x = 0; x < ROOM_W; x += 6) if (((x / 6) + (y / 6)) % 2 === 0) rect(g, x, y, 6, Math.min(6, 43 - y), shade(wall, -9));
  }
  rect(g, 0, 43, ROOM_W, 1, shade(wall, -40));
  rect(g, 0, 44, ROOM_W, 10, WOOD_L);
  for (let x = 0; x < ROOM_W; x += 9) rect(g, x, 45, 1, 8, WOOD);
  rect(g, 0, 52, ROOM_W, 2, WOOD_D);
  // 바닥
  if (st.floor === "tile") {
    rect(g, 0, 54, ROOM_W, 30, "#f0ece2");
    for (let y = 54; y < ROOM_H; y += 7) for (let x = 0; x < ROOM_W; x += 14) if (((x / 14) + ((y - 54) / 7)) % 2 === 0) rect(g, x, y, 14, 7, "#e2ddcf");
    for (let y = 54; y < ROOM_H; y += 7) rect(g, 0, y, ROOM_W, 1, "#cfc9b8");
    for (let x = 0; x < ROOM_W; x += 14) rect(g, x, 54, 1, 30, "#cfc9b8");
  } else if (st.floor === "jangpan") {
    // 온돌 장판: 누르스름한 장판지, 긴 이음선과 은은한 윤기
    rect(g, 0, 54, ROOM_W, 30, "#dcae55");
    for (let x = 0; x < ROOM_W; x += 24) { rect(g, x, 54, 1, 30, "#b98a36"); rect(g, x + 1, 54, 1, 30, "#e9c680"); }
    for (let y = 58; y < ROOM_H; y += 9) for (let x = (y % 18 ? 6 : 14); x < ROOM_W; x += 24) { rect(g, x, y, 5, 1, "#e9c680"); }
    for (let i = 0; i < 30; i++) px(g, Math.floor(r() * ROOM_W), 55 + Math.floor(r() * 28), "#cf9f48");
  } else {
    const dark = st.floor === "dark";
    const base = dark ? "#a87850" : "#dfb57f", line = dark ? "#8a5f3c" : "#c79a63", speck = dark ? "#b98a5e" : "#ecc892";
    rect(g, 0, 54, ROOM_W, 30, base);
    for (let y = 54; y < ROOM_H; y += 6) {
      rect(g, 0, y, ROOM_W, 1, line);
      for (let x = (y % 12 ? 10 : 0); x < ROOM_W; x += 22) rect(g, x, y, 1, 6, line);
    }
    for (let i = 0; i < 40; i++) px(g, Math.floor(r() * ROOM_W), 55 + Math.floor(r() * 28), speck);
  }

  // 포탈: 벽 아래(걸레받이)에 뚫린 작은 구멍. 안쪽에서 보랏빛이 새어 나오고 가끔 반짝인다 (누르면 다른 연구실로 건너갈 수 있다)
  {
    const hx = PORTAL_HOLE.x, hy = PORTAL_HOLE.y, tw = opts.frame % 3;
    const D = "#2a1f26";
    // 구멍 둘레: 갉아 낸 나무 자국
    rect(g, hx - 6, hy - 6, 13, 7, "#8b5d38"); px(g, hx - 6, hy - 6, WOOD_L); px(g, hx + 6, hy - 6, WOOD_L);
    // 아치 모양 구멍 (아래는 평평, 위는 둥글게)
    rect(g, hx - 5, hy - 4, 11, 5, D); rect(g, hx - 4, hy - 5, 9, 1, D); rect(g, hx - 2, hy - 6, 5, 1, D);
    rect(g, hx - 4, hy - 3, 9, 4, "#3a2a5c"); rect(g, hx - 3, hy - 4, 7, 1, "#3a2a5c");
    rect(g, hx - 3, hy - 2, 7, 3, "#5a48c0"); rect(g, hx - 2, hy - 1, 5, 2, "#8a7af0");              // 안쪽에서 새어 나오는 보랏빛
    px(g, hx - 1, hy - 2, "#e8e2ff"); px(g, hx + 1, hy - 1, tw === 0 ? "#ffffff" : "#c3b9ff");
    px(g, hx + 3, hy - 7 - (tw === 1 ? 1 : 0), "#fff2a8"); px(g, hx - 4, hy - 8 + (tw === 2 ? 1 : 0), tw === 2 ? "#ffffff" : "#d8d0ff");
    // 구멍 앞 바닥의 부스러기
    px(g, hx - 7, hy + 1, WOOD_D); px(g, hx + 7, hy + 1, WOOD_D); px(g, hx + 8, hy, WOOD_D); px(g, hx - 3, hy + 2, "#a87850");
  }

  // 창문 (창밖 풍경: 시간 따라 / 맑은 낮 / 별 밤 / 비 / 눈 / 벚꽃)
  const view = st.view === "auto" ? opts.phase : st.view;
  const sky = { day: "#a6dcf7", dawn: "#f9cdb8", dusk: "#f6a97c", night: "#2f3b73", rain: "#8fa0b4", snow: "#c3d6ea", sakura: "#bfe6f7" }[view] ?? "#a6dcf7";
  rect(g, 11, 9, 34, 30, WOOD_D);
  rect(g, 13, 11, 30, 26, sky);
  if (view === "night") {
    disc(g, 35, 17, 3, 3, "#fff3b0"); px(g, 36, 16, sky); px(g, 37, 16, sky);
    for (const [sx, sy] of [[17, 14], [24, 20], [20, 29], [30, 26], [39, 30]]) px(g, sx, sy, "#fff8d6");
  } else if (view === "rain") {
    rect(g, 14, 13, 12, 3, "#6f7e92"); rect(g, 17, 11, 8, 2, "#6f7e92"); rect(g, 30, 14, 12, 3, "#6f7e92"); rect(g, 33, 12, 7, 2, "#6f7e92");
    for (let y = 19; y < 36; y += 4) for (let x = 15 + ((y / 4) % 2) * 2; x < 42; x += 5) { px(g, x, y, "#d6e6f5"); px(g, x - 1, y + 1, "#d6e6f5"); }
  } else if (view === "snow") {
    rect(g, 13, 33, 30, 4, "#ffffff");
    for (let y = 13; y < 33; y += 4) for (let x = 15 + ((y / 4) % 2) * 3; x < 42; x += 6) px(g, x, y, "#ffffff");
  } else if (view === "sakura") {
    rect(g, 13, 16, 14, 2, "#7a4a3a"); rect(g, 22, 14, 2, 4, "#7a4a3a"); rect(g, 13, 20, 8, 1, "#7a4a3a");
    for (const [bx, by] of [[15, 14], [19, 13], [24, 12], [17, 18], [14, 22], [21, 17], [28, 22], [34, 28], [38, 20], [30, 33], [22, 30]]) { px(g, bx, by, "#ffb7c9"); px(g, bx + 1, by, "#ffd6e0"); px(g, bx, by + 1, "#ffd6e0"); }
  } else {
    disc(g, 34, 17, 3, 3, view === "day" ? "#fff3b0" : "#ffd98a");
    rect(g, 16, 24, 9, 2, "#ffffff"); rect(g, 18, 22, 5, 2, "#ffffff"); rect(g, 30, 29, 8, 2, "#ffffff");
  }
  rect(g, 27, 11, 2, 26, WOOD_D); rect(g, 13, 23, 30, 2, WOOD_D);
  rect(g, 9, 39, 38, 2, WOOD_L); rect(g, 9, 41, 38, 1, WOOD_D);
  // 커튼
  for (const cx of [9, 41]) {
    rect(g, cx, 7, 6, 30, accent);
    rect(g, cx + (cx === 9 ? 4 : 0), 7, 2, 30, shade(accent, -34));
    rect(g, cx + (cx === 9 ? 1 : 3), 9, 1, 26, shade(accent, 30));
  }
  rect(g, 8, 6, 40, 2, WOOD_D);

  // 화이트보드
  rect(g, 53, 6, 46, 28, "#8a8fa3");
  rect(g, 54, 7, 44, 26, "#fdfdfb");
  rect(g, 54, 7, 44, 1, "#e9ecef"); rect(g, 54, 32, 44, 1, "#dfe3e8");
  rect(g, 56, 34, 40, 2, "#8a8fa3");
  rect(g, 60, 34, 5, 1, "#e0605a"); rect(g, 67, 34, 5, 1, "#5f8fd6"); rect(g, 74, 34, 5, 1, "#3a2a33");
  const inks = ["#5f8fd6", "#e0605a", "#4f9a6d", "#3a2a33"];
  const lines = Math.min(4, opts.boardCount);
  for (let i = 0; i < lines; i++) {
    const y = 11 + i * 6, w = 18 + ((i * 7) % 16);
    for (let x = 58; x < 58 + w; x += 2) { px(g, x, y, inks[i % 4]); if ((x + i) % 5) px(g, x + 1, y + (x % 3 === 0 ? 1 : 0), inks[i % 4]); }
  }
  if (!lines) { px(g, 75, 19, "#c9ced6"); px(g, 76, 19, "#c9ced6"); px(g, 77, 19, "#c9ced6"); }
  if (opts.boardCount > 4) disc(g, 92, 12, 2.5, 2.5, "#e0605a");

  // 포스트잇: 화이트보드 위에 붙는다 (최근 것부터)
  const SPOTS: [number, number][] = [[89, 8], [81, 20], [57, 9], [66, 24], [74, 8], [90, 22], [58, 21], [67, 12], [82, 9], [75, 23]];
  opts.postitColors.slice(0, SPOTS.length).forEach((c, i) => {
    const [x, y] = SPOTS[i];
    rect(g, x + 1, y + 1, 7, 7, "#b9bfca");
    rect(g, x, y, 7, 7, c); rect(g, x, y, 7, 1, shade(c, 28));
    rect(g, x + 1, y + 3, 4, 1, shade(c, -48)); rect(g, x + 1, y + 5, 3, 1, shade(c, -48));
    px(g, x + 3, y - 1, "#e0605a");
  });

  // 책장 하나에 모두: 1단 연구 성과 · 2단 좋아하는 책 · 3단 참석 뱃지 · 4단 이웃이 추천한 책
  rect(g, 103, 7, 32, 47, WOOD_D);
  rect(g, 105, 9, 28, 43, "#6f4a30");
  const kindColor = (k: string) => ACHIEVEMENT_KINDS.find((x) => x.id === k)?.color ?? "#62b866";
  const favList = [...(opts.favs ?? [])].sort((p, q) => p.shelf - q.shelf);
  const badgeList = opts.badges ?? [];
  for (let sIdx = 0; sIdx < 4; sIdx++) {
    const y0 = 9 + sIdx * 11, base = y0 + 9;
    rect(g, 105, base, 28, 2, WOOD);
    let x = 106;
    if (sIdx === 0 || sIdx === 1) {
      const row: string[] = sIdx === 0 ? opts.shelf : favList.map((f) => f.color);
      for (let n = 0; n < row.length && x < 131; n++) {
        const c = sIdx === 0 ? kindColor(row[n]) : (SPINE_COLORS[row[n] as SpineColor] ?? SPINE_COLORS.red);
        const w = 2 + (n % 2), h = 6 + ((n * 5) % 3);
        rect(g, x, base - h, w, h, c);
        px(g, x, base - h + 1, shade(c, 60));
        rect(g, x + w - 1, base - h, 1, h, shade(c, -40));
        rect(g, x, base - 3, w, 1, "#fff8e4");
        x += w;
      }
      if (sIdx === 0 && opts.shelf.length === 0) { rect(g, 108, y0 + 3, 6, 6, "#fdfdfb"); rect(g, 109, y0 + 5, 4, 1, "#c9ced6"); }
    } else if (sIdx === 2) {
      badgeList.slice(0, 5).forEach((r, i) => stamp(g, miniBadgeGrid(r), 106 + i * 5, base - 7));
    }
  }
  // 이웃이 추천해 꽂아 둔 책: 맨 아래 칸 오른쪽에서부터 분홍·보라 계열 책
  const tipCols = ["#ff9fb6", "#c9a0f0", "#ffb36b", "#8fd6c0"];
  for (let i = 0; i < Math.min(opts.tips ?? 0, 8); i++) {
    const c = tipCols[i % 4], x = 131 - i * 3, h = 7 + (i % 2);
    rect(g, x, 52 - h, 2, h, c); px(g, x, 52 - h + 1, shade(c, 50)); rect(g, x + 1, 52 - h, 1, h, shade(c, -40)); rect(g, x, 49, 2, 1, "#fff8e4");
  }
  rect(g, 103, 7, 32, 2, WOOD);

  // 러그
  if (st.rug === "square") {
    rect(g, 38, 62, 68, 20, shade(accent, 26));
    rect(g, 40, 64, 64, 16, accent);
    rect(g, 44, 67, 56, 10, shade(accent, 26));
    for (let x = 48; x < 98; x += 4) { px(g, x, 72, shade(accent, -30)); px(g, x + 2, 70, shade(accent, -30)); px(g, x + 2, 74, shade(accent, -30)); }
    for (let y = 63; y < 81; y += 3) { px(g, 37, y, shade(accent, -20)); px(g, 106, y, shade(accent, -20)); }
  } else {
    disc(g, 72, 72, 36, 8, shade(accent, 26));
    disc(g, 72, 72, 32, 6, accent);
    disc(g, 72, 72, 26, 4, shade(accent, 26));
    for (let x = 40; x < 105; x += 4) { px(g, x, 72, shade(accent, -30)); }
  }

  // 소품 (꾸미기에서 고른 것)
  if (st.extras.includes("plant")) {
    // 꽃 화분: 작은 잎 위에 분홍·노랑·하늘색 꽃
    rect(g, 93, 60, 9, 8, "#e08a5c"); rect(g, 92, 59, 11, 2, "#c96f45"); rect(g, 100, 61, 2, 7, "#c96f45");
    rect(g, 96, 52, 1, 7, "#3f8a4e"); rect(g, 94, 55, 2, 1, "#4f9a54"); rect(g, 98, 56, 2, 1, "#4f9a54");
    disc(g, 95, 56, 2, 2, "#62b866"); disc(g, 99, 57, 2, 2, "#4f9a54"); disc(g, 97, 54, 3, 2.5, "#62b866");
    const bloom = (x: number, y: number, c: string) => { px(g, x, y - 1, c); px(g, x - 1, y, c); px(g, x + 1, y, c); px(g, x, y + 1, c); px(g, x, y, "#fff3b0"); };
    bloom(94, 51, "#ff8fb4"); bloom(99, 50, "#ffd65c"); bloom(97, 47, "#ff8fb4"); bloom(101, 54, "#9ad0ff");
  }
  if (st.extras.includes("bigplant")) {
    rect(g, 3, 64, 10, 9, "#e08a5c"); rect(g, 2, 63, 12, 2, "#c96f45"); rect(g, 11, 65, 2, 8, "#c96f45");
    rect(g, 7, 52, 2, 12, "#3f8a4e");
    disc(g, 8, 50, 6, 7, "#4f9a54"); disc(g, 4, 54, 4, 5, "#62b866"); disc(g, 12, 55, 4, 5, "#7fcf74"); disc(g, 8, 45, 4, 4, "#62b866");
    px(g, 6, 47, "#a3e08f"); px(g, 10, 52, "#a3e08f"); px(g, 4, 54, "#a3e08f");
  }
  if (st.extras.includes("beanbag")) {
    disc(g, 23, 77, 10, 5, shade(accent, -30));
    disc(g, 23, 75, 9, 5, shade(accent, 10)); disc(g, 22, 73, 6, 3, shade(accent, 38));
    px(g, 19, 72, "#ffffff"); px(g, 20, 72, "#ffffff");
  }
  if (st.extras.includes("suseok")) {
    // 수석: 창틀 위 수반(물그릇)에 올린 산 모양 돌 (영화 <기생충>의 그 돌)
    rect(g, 24, 38, 14, 2, "#ece8de"); rect(g, 25, 40, 12, 1, "#cfcabd"); rect(g, 26, 38, 10, 1, "#a9d8f5");
    rect(g, 27, 36, 8, 2, "#5e626c"); rect(g, 28, 34, 6, 2, "#5e626c"); rect(g, 29, 32, 3, 2, "#5e626c"); px(g, 30, 31, "#5e626c");
    rect(g, 33, 35, 2, 3, "#6f7480"); rect(g, 25, 37, 3, 1, "#6f7480");
    px(g, 29, 33, "#9aa0ab"); px(g, 30, 32, "#b9bec8"); px(g, 28, 35, "#9aa0ab"); px(g, 31, 35, "#8a909c"); px(g, 30, 37, "#8a909c");
    px(g, 29, 36, "#3f424b"); px(g, 32, 34, "#3f424b"); px(g, 33, 37, "#3f424b");
  }
  if (st.extras.includes("slime")) {
    // 슬라임: 말랑한 민트색 덩어리, 반짝이는 하이라이트와 점 눈
    disc(g, 61, 78, 6, 2, shade("#7be0a8", -40));
    disc(g, 61, 76, 6, 4.5, "#7be0a8"); disc(g, 61, 72, 3, 3, "#7be0a8"); rect(g, 60, 69, 2, 2, "#7be0a8");
    px(g, 58, 73, "#d9fff0"); px(g, 59, 72, "#d9fff0"); px(g, 58, 74, "#bff2dc"); px(g, 64, 76, "#58c98a"); px(g, 57, 77, "#58c98a");
    px(g, 59, 76, "#3a2a33"); px(g, 63, 76, "#3a2a33"); px(g, 61, 78, "#3a2a33");
  }
  if (st.extras.includes("train")) {
    // 유리 장식 같은 증기기관차(원래 크기의 3/4): 빨간 탄수차(금테)와 운전실, 금띠 두른 검은 보일러, 금테 두른 빨간 바퀴와 은색 연결봉
    const tg = grid(23, 13), GOLD = "#e8c24a", RED = "#c41e2a", REDD = "#8e1520", BLK = "#1d1d23";
    // 탄수차 (석탄, 금테 두른 빨간 몸통, 금빛 조각)
    rect(tg, 1, 4, 5, 1, "#2f2f37");
    rect(tg, 0, 5, 7, 4, RED); rect(tg, 0, 5, 7, 1, GOLD); rect(tg, 0, 8, 7, 1, GOLD); rect(tg, 0, 5, 1, 4, GOLD); rect(tg, 6, 5, 1, 4, GOLD);
    px(tg, 2, 6, "#f6d27a"); px(tg, 4, 7, "#f6d27a");
    rect(tg, 0, 9, 23, 1, BLK);                                                  // 차대
    px(tg, 7, 7, "#6a5a3a");                                                     // 연결고리
    // 운전실 (지붕, 금테, 파란 창)
    rect(tg, 7, 1, 7, 1, REDD);
    rect(tg, 8, 2, 5, 7, RED); rect(tg, 8, 2, 5, 1, GOLD); rect(tg, 8, 8, 5, 1, GOLD);
    rect(tg, 9, 4, 1, 2, "#4aa3d6"); rect(tg, 11, 4, 1, 2, "#4aa3d6"); px(tg, 9, 4, "#bfe6fa"); px(tg, 11, 4, "#bfe6fa");
    // 보일러 (금띠, 금빛 증기돔, 빨간 굴뚝과 김)
    rect(tg, 13, 5, 8, 5, BLK);
    for (const x of [14, 16, 19]) { px(tg, x, 5, GOLD); px(tg, x, 6, GOLD); }
    rect(tg, 14, 8, 6, 1, GOLD); rect(tg, 17, 5, 1, 4, GOLD);
    rect(tg, 15, 3, 2, 2, GOLD); px(tg, 15, 2, GOLD);
    rect(tg, 18, 2, 3, 3, RED); rect(tg, 17, 1, 5, 1, REDD); px(tg, 20, 0, "#ffffff"); px(tg, 21, 0, "#e6e6ee");
    // 앞쪽 배장기
    rect(tg, 21, 7, 2, 3, "#d9232d"); px(tg, 22, 8, GOLD);
    // 바퀴(금테 두른 빨간 바퀴)와 은색 연결봉
    for (const x of [15, 16, 18, 19]) px(tg, x, 11, "#d9dde6");
    for (const cx of [2, 5, 14, 17, 20]) { rect(tg, cx - 1, 10, 3, 3, GOLD); px(tg, cx, 11, "#d9232d"); px(tg, cx - 1, 12, "#8a6a1a"); px(tg, cx + 1, 12, "#8a6a1a"); px(tg, cx, 10, "#f6d27a"); }
    stamp(g, tg, 68, 83 - 13);
  }
  if (st.extras.includes("wichu")) {
    // 위츄: 책장 가운데 칸에 놓인 민트색 별 캐릭터
    const wc = wichuSprite();
    stamp(g, wc, 108, 31 - wc.h);
  }
  if (st.extras.includes("yunhoemae")) {
    // 윤회매: 붉은 매화(뜨개 꽃) 가지를 갈색 뜨개 화분에 꽂은 것. 책장 맨 위 칸에 놓인다.
    const x0 = 119, y0 = 9, BR = "#4a3426", R = "#d9232d", RD = "#a8161f", Y = "#ffe14a";
    rect(g, x0 + 2, y0 + 6, 7, 3, "#c98a3a"); rect(g, x0 + 1, y0 + 5, 9, 2, "#e0a85a"); rect(g, x0 + 2, y0 + 5, 7, 1, "#8a5a2a");
    for (const [dx, dy] of [[3, 7], [5, 8], [7, 7], [4, 8]]) px(g, x0 + dx, y0 + dy, "#a8702a");
    px(g, x0 + 5, y0 + 4, BR); px(g, x0 + 5, y0 + 3, BR); px(g, x0 + 4, y0 + 2, BR); px(g, x0 + 3, y0 + 1, BR); px(g, x0 + 6, y0 + 2, BR); px(g, x0 + 7, y0 + 1, BR); px(g, x0 + 8, y0 + 3, BR); px(g, x0 + 7, y0 + 4, BR);
    const bloom = (x: number, y: number) => { px(g, x, y - 1, R); px(g, x - 1, y, R); px(g, x + 1, y, R); px(g, x, y + 1, RD); px(g, x, y, Y); };
    bloom(x0 + 2, y0 + 2); bloom(x0 + 8, y0 + 2); bloom(x0 + 4, y0 + 0 + 1 - 0);
    rect(g, x0 + 7, y0, 2, 2, RD); px(g, x0 + 7, y0, R);                         // 꽃봉오리
    rect(g, x0 + 1, y0 + 4, 2, 1, R); px(g, x0 + 9, y0 + 5, R);
  }
  if (st.extras.includes("xmassocks")) {
    // 벽걸이 양말: 창문 위 초록 줄에 매달린 빨강·초록·줄무늬 양말 셋
    for (let x = 10; x <= 46; x++) px(g, x, 6 + Math.round(Math.sin((x - 10) * 0.35) * 1.2), "#2e8a4c");
    const sock = (x: number, c: string, c2: string) => {
      rect(g, x, 8, 4, 2, "#ffffff"); rect(g, x, 10, 4, 4, c); rect(g, x, 14, 6, 2, c); px(g, x + 5, 15, c2); rect(g, x + 1, 11, 2, 1, c2); rect(g, x, 14, 2, 1, c2);
      px(g, x + 3, 7, "#c9a24a");
    };
    sock(14, "#d9303a", "#ff8088"); sock(25, "#2e8a4c", "#8ad06a"); sock(36, "#d9303a", "#ffffff");
  }
  if (st.extras.includes("luckycharm")) {
    // 행운의 부적: 빨간 끈에 매달린 노란 종이 부적(책장 오른쪽 벽). 붉은 테두리와 도장, 가운데 초록 네잎클로버
    const cx = 139, top = 12;   // 종이: 세로 17칸 (top+1 ~ top+15)
    rect(g, cx, 6, 1, 6, "#d9303a"); px(g, cx - 1, 6, "#d9303a"); px(g, cx + 1, 6, "#d9303a"); px(g, cx, 5, "#ffd23f");   // 걸린 끈과 매듭
    rect(g, cx - 4, top, 9, 17, "#b8242b");                                                                              // 붉은 테두리
    rect(g, cx - 3, top + 1, 7, 15, "#ffe9a0"); rect(g, cx - 3, top + 1, 7, 1, "#fff6cf");                               // 노란 종이
    rect(g, cx - 2, top + 2, 5, 1, "#d9303a"); rect(g, cx - 2, top + 14, 5, 1, "#d9303a");                               // 위아래 붉은 줄
    // 네잎클로버: 가운데를 비워 잎 넷이 또렷하게 보이게 하고, 줄기를 늘어뜨린다
    const ly = top + 6;
    for (const [lx, lyy] of [[cx - 3, ly], [cx + 1, ly], [cx - 3, ly + 4], [cx + 1, ly + 4]] as [number, number][]) {
      rect(g, lx, lyy, 3, 3, "#2f8f4a"); px(g, lx, lyy, "#6fe080"); px(g, lx + 1, lyy, "#4fbf66");
      px(g, lx + (lx < cx ? 0 : 2), lyy + (lyy < ly + 2 ? 0 : 2), "#ffe9a0");                       // 바깥 모서리를 깎아 하트 느낌
    }
    px(g, cx, ly + 3, "#1f6b3a"); px(g, cx - 1, ly + 3, "#1f6b3a"); px(g, cx + 1, ly + 3, "#1f6b3a"); rect(g, cx, ly + 2, 1, 3, "#1f6b3a");
    rect(g, cx, ly + 7, 1, 2, "#1f6b3a"); px(g, cx + 1, ly + 8, "#1f6b3a");
    rect(g, cx - 3, top + 17, 1, 3, "#d9303a"); rect(g, cx, top + 17, 1, 4, "#d9303a"); rect(g, cx + 3, top + 17, 1, 3, "#d9303a");   // 꼬리 장식
  }
  if (st.extras.includes("wreath")) {
    // 크리스마스 리스: 창문 가운데 걸린 초록 고리에 빨간 열매와 리본
    const cx = 29, cy = 24;
    disc(g, cx, cy, 7, 7, "#1f6b3a"); disc(g, cx, cy, 5.2, 5.2, "#46a860"); disc(g, cx, cy, 3.6, 3.6, "#a6dcf7");
    for (const [dx, dy] of [[-5, -2], [4, -4], [5, 3], [-3, 5], [0, -6], [2, 6]] as [number, number][]) { px(g, cx + dx, cy + dy, "#e0302a"); px(g, cx + dx + 1, cy + dy, "#ff8a80"); }
    rect(g, cx - 3, cy + 5, 6, 2, "#d9303a"); px(g, cx - 1, cy + 4, "#d9303a"); px(g, cx + 1, cy + 4, "#d9303a"); px(g, cx, cy + 5, "#ffd23f");
    px(g, cx, cy - 8, "#c9a24a");
  }
  if (st.extras.includes("xmastree")) {
    // 작은 크리스마스 트리: 세 단 둥근 가지(밝은 쪽/그늘 쪽), 금빛 반짝이 줄, 알록달록 오너먼트, 꼭대기 별, 빨간 화분과 작은 선물
    const cx = 130;
    const tiers: [number, number, number][] = [[55, 7, 1], [60, 8, 3], [66, 9, 4]];   // [첫 줄 y, 줄 수, 첫 줄 반폭]
    tiers.forEach(([y0, rows, hw0], t) => {
      for (let i = 0; i < rows; i++) {
        const hw = hw0 + Math.round(i * (t === 0 ? 0.55 : 0.6)), y = y0 + i;
        rect(g, cx - hw, y, hw * 2 + 1, 1, "#3f9a4e");
        rect(g, cx - hw, y, Math.max(1, Math.ceil(hw * 0.7)), 1, "#5bb85f");        // 빛 받는 왼쪽
        rect(g, cx + Math.max(0, hw - 1), y, hw > 0 ? 2 : 1, 1, "#2a7a3c");          // 그늘진 오른쪽
        if (i === rows - 1) { for (let x = -hw; x <= hw; x++) if ((x + hw) % 2 === 0) px(g, cx + x, y, "#2a7a3c"); }   // 아랫단 물결
      }
    });
    rect(g, cx - 1, 75, 3, 2, "#7a4a2a");
    rect(g, cx - 4, 77, 9, 4, "#d9303a"); rect(g, cx - 4, 77, 9, 1, "#ff6b6b"); rect(g, cx - 3, 80, 7, 1, "#a8202a");      // 빨간 화분
    for (let i = 0; i < 15; i++) { const x = cx - 6 + i, y = 68 + Math.round(i * 0.55 - 3 + Math.sin(i / 1.6)); px(g, x, y, "#ffe27a"); } // 금빛 줄
    const orn: [number, number, string][] = [[-2, 59, "#e0302a"], [2, 63, "#5f8fd6"], [-5, 68, "#ffd65c"], [4, 69, "#e0302a"], [0, 72, "#b57edc"], [-2, 65, "#ffd65c"]];
    for (const [dx, y, c] of orn) { px(g, cx + dx, y, c); px(g, cx + dx, y + 1, shade(c, -30)); px(g, cx + dx, y, "#ffffff"); px(g, cx + dx + 1, y, c); }
    // 꼭대기 별
    rect(g, cx - 1, 52, 3, 3, "#ffd65c"); px(g, cx, 51, "#ffd65c"); px(g, cx - 2, 53, "#ffd65c"); px(g, cx + 2, 53, "#ffd65c"); px(g, cx, 53, "#fff6c0");
    // 작은 선물 두 개
    rect(g, cx - 11, 77, 5, 4, "#5f8fd6"); rect(g, cx - 9, 77, 1, 4, "#ffffff"); rect(g, cx - 11, 78, 5, 1, "#ffffff");
    rect(g, cx + 6, 78, 5, 3, "#e0605a"); rect(g, cx + 8, 78, 1, 3, "#ffd65c");
  }
  if (st.extras.includes("brewing")) {
    // 맥주 발효통(카보이): 나무 받침 위의 유리통에 황금빛 맥주가 익고, 윗부분에 거품, 마개에 꽂힌 에어락에서 보글보글
    const cx = 125;
    rect(g, cx - 9, 79, 19, 4, "#8a5a3a"); rect(g, cx - 9, 79, 19, 1, "#a8713f"); rect(g, cx - 4, 79, 1, 4, "#6d4528"); rect(g, cx + 4, 79, 1, 4, "#6d4528");
    disc(g, cx, 69, 8.5, 10.5, "#7a5420");                         // 유리 테두리
    disc(g, cx, 69, 7.5, 9.5, "#e0a53a");                          // 맥주
    disc(g, cx + 2, 72, 4, 5, "#d4932a");                          // 깊은 쪽 색
    rect(g, cx - 5, 60, 11, 3, "#fff3d0"); rect(g, cx - 4, 59, 9, 1, "#fff3d0"); px(g, cx - 2, 58, "#ffffff"); px(g, cx + 2, 58, "#ffffff"); // 거품층
    rect(g, cx - 2, 51, 5, 8, "#7a5420"); rect(g, cx - 1, 51, 3, 8, "#cfe6ef"); rect(g, cx - 1, 55, 3, 4, "#e9c46a");   // 목
    rect(g, cx - 3, 49, 7, 3, "#c9552e"); rect(g, cx - 3, 49, 7, 1, "#e6784a");                                          // 고무 마개
    rect(g, cx, 44, 1, 5, "#e8f4fa"); rect(g, cx + 1, 43, 3, 1, "#e8f4fa"); rect(g, cx + 3, 44, 1, 3, "#e8f4fa"); rect(g, cx + 3, 46, 2, 2, "#a9d8f5"); // 에어락
    px(g, cx + 4, 42, "#ffffff"); px(g, cx + 5, 40, "#e8f4fa");                                                         // 올라가는 거품
    for (const [dx, dy] of [[-3, 64], [2, 66], [-1, 70], [3, 73], [-4, 74], [1, 77], [-2, 66]]) px(g, cx + dx, dy, "#fff0b8");  // 맥주 속 기포
    rect(g, cx - 6, 63, 1, 10, "#fff3c4"); px(g, cx - 5, 62, "#fff3c4");                                                   // 유리 하이라이트
  }
  if (st.extras.includes("dolsang")) {
    // 아기 돌잔치 돌상: 벽에 HAPPY BIRTHDAY 가랜드, 바닥에 파스텔 돌상(1자 초 케이스·무지개떡·과일·돌잡이 용품)과 풍선
    const FONT: Record<string, string[]> = {
      A: ["010", "101", "111", "101", "101"], B: ["110", "101", "110", "101", "110"], D: ["110", "101", "101", "101", "110"],
      H: ["101", "101", "111", "101", "101"], I: ["111", "010", "010", "010", "111"], P: ["110", "101", "110", "100", "100"],
      R: ["110", "101", "110", "101", "101"], T: ["111", "010", "010", "010", "010"], Y: ["101", "101", "010", "010", "010"],
    };
    const flagColors = ["#ff9fb6", "#ffe58a", "#a5e3a0", "#a9d8f5", "#cdb8f2"];
    const text = "HAPPY BIRTHDAY";
    let fx0 = Math.round((ROOM_W - (13 * 8 + 4)) / 2), fi = 0;
    const sag = (x: number) => Math.round(Math.sin(((x - 16) / (ROOM_W - 32)) * Math.PI) * 3);
    for (let x = 14; x < ROOM_W - 14; x++) px(g, x, 2 + sag(x), "#8a6a4a");   // 줄
    for (const ch of text) {
      if (ch === " ") { fx0 += 4; continue; }
      const c = flagColors[fi++ % flagColors.length], y0 = 3 + sag(fx0 + 3);
      rect(g, fx0, y0, 7, 5, c); rect(g, fx0 + 1, y0 + 5, 5, 1, c); rect(g, fx0 + 2, y0 + 6, 3, 1, c); px(g, fx0 + 3, y0 + 7, c);
      rect(g, fx0, y0, 7, 1, shade(c, 25));
      FONT[ch].forEach((row, j) => { for (let i = 0; i < 3; i++) if (row[i] === "1") px(g, fx0 + 2 + i, y0 + 1 + j, "#3a2a33"); });
      fx0 += 8;
    }
    // 풍선: 돌상 양옆에 묶어 둔다
    const X0 = 12, Y0 = 60;
    const balloon = (bx: number, by: number, c: string, sx: number, sy: number) => {
      for (let t = 0; t <= 1; t += 0.05) px(g, sx + (bx - sx) * t, sy + (by + 5 - sy) * t, "#b9b5c2");   // 끈
      disc(g, bx, by, 3.2, 4.2, shade(c, -30)); disc(g, bx, by - 0.3, 3, 4, c); px(g, bx - 1, by - 2, "#ffffff"); px(g, bx - 1, by - 1, "#ffffff"); px(g, bx, by + 5, shade(c, -30));
    };
    balloon(X0 - 3, Y0 - 12, "#ff9fb6", X0 + 2, Y0 + 8); balloon(X0 + 3, Y0 - 17, "#a9d8f5", X0 + 3, Y0 + 8); balloon(X0 + 36, Y0 - 12, "#ffe58a", X0 + 31, Y0 + 8); balloon(X0 + 41, Y0 - 5, "#a5e3a0", X0 + 32, Y0 + 8);
    // 금박 숫자 1 풍선 (뒤쪽 가운데)
    rect(g, X0 + 14, Y0 - 18, 6, 12, "#e8c24a"); rect(g, X0 + 14, Y0 - 18, 6, 1, "#fff0a8"); rect(g, X0 + 12, Y0 - 16, 2, 3, "#e8c24a"); rect(g, X0 + 11, Y0 - 14, 2, 2, "#e8c24a"); rect(g, X0 + 15, Y0 - 17, 1, 8, "#fff0a8");
    for (let t = 0; t <= 1; t += 0.1) px(g, X0 + 17, Y0 - 6 + (Y0 + 8 - (Y0 - 6)) * t, "#b9b5c2");
    // 돌상: 파스텔 천을 두른 낮은 상
    rect(g, X0 + 1, Y0 + 9, 32, 9, "#bfe8d0"); rect(g, X0 + 1, Y0 + 9, 32, 1, "#9fd4b8"); rect(g, X0, Y0 + 8, 34, 2, "#e6f6ee");
    for (let i = 0; i < 16; i++) px(g, X0 + 2 + i * 2, Y0 + 18, "#ffffff");
    for (const dx of [6, 14, 22, 29]) px(g, X0 + dx, Y0 + 13, "#ffffff");
    rect(g, X0 + 3, Y0 + 18, 28, 1, "#8e6f4a");
    // 상 위: 가운데 1자 초를 꽂은 케이크, 무지개떡, 과일, 돌잡이 용품
    rect(g, X0 + 12, Y0 + 4, 11, 4, "#fff3f6"); rect(g, X0 + 12, Y0 + 4, 11, 1, "#ff9fb6"); px(g, X0 + 14, Y0 + 5, "#ff9fb6"); px(g, X0 + 18, Y0 + 5, "#ff9fb6"); px(g, X0 + 21, Y0 + 5, "#ff9fb6");
    rect(g, X0 + 11, Y0 + 7, 13, 1, "#e8d9b0");
    rect(g, X0 + 17, Y0 + 1, 2, 3, "#ffe58a"); px(g, X0 + 17, Y0, "#ff7a2f"); px(g, X0 + 18, Y0 - 1, "#ffd23f");
    ["#ff8a80", "#ffe58a", "#a5e3a0", "#a9d8f5"].forEach((c, i) => rect(g, X0 + 25, Y0 + 3 + i, 8, 1, c)); rect(g, X0 + 25, Y0 + 7, 8, 1, "#fffaf0");   // 무지개떡
    disc(g, X0 + 6, Y0 + 6, 4, 1.8, "#f4efe4"); disc(g, X0 + 4, Y0 + 4, 1.5, 1.5, "#e0302a"); disc(g, X0 + 7, Y0 + 4, 1.5, 1.5, "#f2c14e"); disc(g, X0 + 9, Y0 + 5, 1.5, 1.5, "#8a6bd0"); px(g, X0 + 5, Y0 + 2, "#5fae4a");   // 과일
    rect(g, X0 + 1, Y0 + 2, 2, 5, "#ffe58a"); px(g, X0 + 1, Y0 + 1, "#3a2a33"); px(g, X0 + 2, Y0 + 7, "#e0605a");   // 연필
    rect(g, X0 + 22, Y0 + 5, 2, 3, "#5f8fd6"); px(g, X0 + 22, Y0 + 5, "#a9d8f5");                                    // 책
    disc(g, X0 + 26, Y0 + 1.5, 1.3, 1.3, "#e8c24a"); px(g, X0 + 25, Y0 + 1, "#fff0a8");                              // 엽전
  }
  if (st.extras.includes("globe")) {
    rect(g, 40, 76, 8, 1, WOOD_D); rect(g, 43, 71, 2, 5, WOOD_D);
    disc(g, 44, 66, 5, 5, "#5f8fd6"); px(g, 42, 64, "#62b866"); px(g, 43, 64, "#62b866"); px(g, 43, 65, "#62b866");
    px(g, 46, 67, "#62b866"); px(g, 47, 67, "#62b866"); px(g, 46, 68, "#62b866"); px(g, 42, 63, "#a9d8f5");
    rect(g, 39, 61, 1, 10, WOOD_D); px(g, 40, 61, WOOD_D);
  }
  if (st.extras.includes("lp")) {
    // LP판 굿즈: 벽에 거는 LP 슬리브(반쯤 꺼낸 검은 판)와 바닥의 작은 턴테이블. 밴드 이름이나 로고 없이 해와 달 무늬만 넣었다.
    rect(g, 3, 47, 13, 13, "#2c3a66"); rect(g, 3, 47, 13, 1, "#4a5a92"); rect(g, 3, 59, 13, 1, "#1f2a4c");
    disc(g, 9, 53, 3.5, 3.5, "#f2c94c"); disc(g, 10, 52, 3, 3, "#2c3a66"); px(g, 12, 50, "#fff6b0"); px(g, 5, 57, "#fff6b0"); px(g, 13, 56, "#fff6b0");
    disc(g, 17, 54, 5, 5, "#1d1a22"); disc(g, 17, 54, 4, 4, "#2a2630"); disc(g, 17, 54, 1.6, 1.6, "#d9604e"); px(g, 17, 54, "#1d1a22"); px(g, 15, 51, "#4a4552");
    rect(g, 4, 63, 18, 9, WOOD_D); rect(g, 4, 63, 18, 2, WOOD); rect(g, 4, 71, 18, 1, "#3a2a33");
    disc(g, 11, 66, 6, 2.2, "#1d1a22"); disc(g, 11, 66, 2, 0.9, "#d9604e");
    rect(g, 18, 62, 1, 4, "#cfcabd"); px(g, 17, 66, "#cfcabd"); px(g, 16, 66, "#cfcabd");
  }

  // 의자
  rect(g, 65, 33, 14, 15, WOOD); rect(g, 67, 35, 10, 5, WOOD_L); rect(g, 65, 46, 14, 2, WOOD_D);

  // 주민
  if (opts.inside) {
    const av = avatarGrid(opts.avatar, 0, true);
    stamp(g, av, 60, 26 + (opts.studying && opts.frame % 2 ? 1 : 0));
  }

  // 책상 (원목 / 시스템 책상(흰색))
  const system = st.desk === "system";
  const top = system ? "#fbfbf9" : WOOD_L, edge = system ? "#cfd2d8" : WOOD, apron = system ? "#eceef2" : WOOD_D, leg = system ? "#e2e4e9" : WOOD, legD = system ? "#b8bcc6" : WOOD_D;
  rect(g, 50, 46, 44, 3, top); rect(g, 50, 48, 44, 1, edge);
  rect(g, 52, 49, 40, 4, apron);
  if (system) { rect(g, 78, 50, 10, 2, "#cfd2d8"); px(g, 82, 50, "#ffffff"); } else { rect(g, 78, 50, 10, 2, WOOD); px(g, 83, 51, "#ffd65c"); }
  rect(g, 53, 53, 3, 14, leg); rect(g, 88, 53, 3, 14, leg); rect(g, 55, 53, 1, 14, legD); rect(g, 90, 53, 1, 14, legD);
  if (system) { rect(g, 53, 66, 3, 1, "#8a8f9a"); rect(g, 88, 66, 3, 1, "#8a8f9a"); }
  // 공부 달력: 책상 왼쪽 끝에 세워 둔 작은 탁상 달력. 이번 달 칸마다 공부한 날은 초록색, 오래 할수록 진하다
  if (opts.calendar) {
    const { days, today } = opts.calendar, [cy, cm] = today.split("-").map(Number), ym = `${cy}-${String(cm).padStart(2, "0")}`;
    const x0 = 51, y0 = 36;
    rect(g, x0, y0, 9, 10, "#8a5a3a"); rect(g, x0 + 1, y0 + 1, 7, 8, "#f6f2e6");   // 갈색 테두리와 종이
    rect(g, x0 + 1, y0 + 1, 7, 1, "#d98e94");                                        // 옅은 윗띠
    const first = new Date(cy, cm - 1, 1).getDay(), count = new Date(cy, cm, 0).getDate();
    const LV = ["#e3dcc6", "#bfe3b0", "#6fc27a", "#2e8a4c"];
    for (let d = 1; d <= count; d++) {
      const idx = first + d - 1, key = `${ym}-${String(d).padStart(2, "0")}`, sec = days[key] ?? 0;
      const lv = sec <= 0 ? 0 : sec < 7200 ? 1 : sec < 14400 ? 2 : 3;
      px(g, x0 + 1 + (idx % 7), y0 + 3 + Math.floor(idx / 7), key === today && lv === 0 ? "#e0605a" : LV[lv]);
    }
  }
  // 마을 경사 꽃다발: 책상 오른쪽에 놓인 작은 꽃병과 분홍·빨강·노랑 꽃 (일주일 동안)
  if (opts.bouquet) {
    const bx = 76, by = 45;
    rect(g, bx, by - 4, 5, 5, "#c9d6f6"); rect(g, bx, by - 4, 5, 1, "#e6ecfb"); rect(g, bx + 1, by, 3, 1, "#9aa7d6");              // 꽃병
    px(g, bx + 1, by - 6, "#3f8a4e"); px(g, bx + 3, by - 6, "#3f8a4e"); px(g, bx + 2, by - 7, "#4f9a54"); px(g, bx + 2, by - 5, "#3f8a4e");   // 줄기
    const bloom = (x: number, y: number, c: string) => { px(g, x, y - 1, c); px(g, x - 1, y, c); px(g, x + 1, y, c); px(g, x, y + 1, c); px(g, x, y, "#fff3b0"); };
    bloom(bx + 1, by - 9, "#ff8fb4"); bloom(bx + 4, by - 10, "#e0383f"); bloom(bx + 2, by - 12, "#ffd65c");
  }
  // 자개 명패: 검은 옻칠 바탕에 자개 조각을 박은 명패 (책상 앞판)
  if (st.extras.includes("nameplate")) {
    rect(g, 62, 49, 15, 4, "#2a2030"); rect(g, 62, 49, 15, 1, "#caa24e"); rect(g, 62, 52, 15, 1, "#caa24e");
    const pearl = ["#f6c7e0", "#bfe9e3", "#fff6c9", "#c9d6f6"];
    for (let i = 0; i < 6; i++) { px(g, 64 + i * 2, 50 + (i % 2), pearl[i % 4]); px(g, 65 + i * 2, 51 - (i % 2), pearl[(i + 2) % 4]); }
  }
  // 책상 위: 고른 물건을 왼쪽부터 놓는다 (스탠드는 늘 있다)
  const W: Record<string, number> = { mug: 5, notebook: 8, books: 11, laptop: 14, paper: 9, munbang: 10 };
  const order = ["mug", "notebook", "laptop", "books", "paper", "munbang"].filter((k) => st.deskItems.includes(k));
  let cx = opts.calendar ? 62 : 54;   // 탁상 달력이 있으면 그 오른쪽부터 놓는다
  for (const k of order) {
    const w = W[k], x = Math.min(cx, 81 - w);
    if (k === "mug") {
      rect(g, x, 42, 4, 4, "#ffffff"); px(g, x + 4, 43, "#ffffff"); px(g, x + 4, 44, "#ffffff"); rect(g, x, 42, 4, 1, "#8a5a3a");
      if (opts.studying && opts.frame % 2 === 0) { px(g, x + 1, 39, "#ffffff"); px(g, x + 2, 37, "#ffffff"); }
    } else if (k === "books") {
      rect(g, x, 44, 6, 2, "#ffffff"); rect(g, x + 6, 44, 5, 2, "#f1ead8"); px(g, x + 5, 43, "#ffffff"); px(g, x + 6, 43, "#f1ead8");
      for (const lx of [1, 3, 8, 10]) px(g, x + lx, 45, "#b9c2d4");
    } else if (k === "notebook") {
      rect(g, x, 43, 8, 3, "#c5504c"); rect(g, x, 43, 8, 1, "#e07a74"); rect(g, x + 1, 45, 6, 1, "#fff8e4"); rect(g, x, 43, 1, 3, "#8e302e");
    } else if (k === "laptop") {
      // 사용자 쪽에서 보이는 노트북 뒷면(뚜껑)
      rect(g, x + 1, 38, 12, 7, "#b9bdc7"); rect(g, x + 1, 38, 12, 1, "#d6d9e0"); rect(g, x + 1, 44, 12, 1, "#8e93a0");
      rect(g, x + 6, 40, 3, 3, "#dfe2e8"); px(g, x + 7, 41, "#b9bdc7");
      rect(g, x, 45, 14, 1, "#9aa0ad");
    } else if (k === "paper") {
      rect(g, x + 1, 44, 8, 2, "#ffffff"); rect(g, x, 45, 8, 1, "#e6e6e6"); rect(g, x + 2, 44, 3, 1, "#c9ced6"); rect(g, x + 6, 45, 2, 1, "#c9ced6");
    } else if (k === "munbang") {
      // 문방사우: 벼루·먹·붓
      rect(g, x, 44, 6, 2, "#2a2a31"); rect(g, x + 1, 44, 3, 1, "#4a4a55"); px(g, x + 2, 44, "#15151a");
      rect(g, x + 6, 45, 3, 1, "#15151a"); px(g, x + 8, 45, "#caa24e");
      rect(g, x + 1, 41, 1, 3, "#8a5a3a"); px(g, x + 1, 40, "#3a2a33"); px(g, x + 1, 44, "#3a2a33");
    }
    cx += w + 1;
  }
  // 이웃이 건넨 선물 (책상 오른쪽에 하루 동안)
  (opts.gifts ?? []).slice(0, 3).forEach((k, i) => {
    const x = 73 + i * 7;
    if (k === "coffee" || k === "tea") {
      const c = k === "coffee" ? "#7a4a2a" : "#7fbf6a";
      rect(g, x, 42, 5, 4, "#ffffff"); rect(g, x, 42, 5, 1, c); px(g, x + 5, 43, "#ffffff"); px(g, x + 5, 44, "#ffffff");
      px(g, x + 1, 40, "#ffffff"); px(g, x + 2, 39, "#f0f0f6");
    } else if (k === "beer") {
      // 맥주잔: 황금빛 맥주에 하얀 거품, 손잡이
      rect(g, x, 41, 4, 5, "#e0a53a"); rect(g, x, 41, 1, 5, "#f3c25a"); rect(g, x, 40, 4, 2, "#ffffff"); px(g, x + 1, 39, "#ffffff"); px(g, x + 3, 39, "#f0f0f6");
      px(g, x + 4, 42, "#e9e2c8"); px(g, x + 5, 43, "#e9e2c8"); px(g, x + 4, 44, "#e9e2c8"); px(g, x + 2, 43, "#fff0b8");
    } else if (k === "mochi") {
      rect(g, x, 45, 7, 1, "#ffffff"); disc(g, x + 3, 43, 2.8, 2.2, "#e9e4f0"); disc(g, x + 3, 42.6, 2.6, 2, "#fffdf8"); px(g, x + 4, 42, "#cfe0ff");
    } else if (k === "yakgwa") {
      rect(g, x, 45, 7, 1, "#ffffff"); rect(g, x + 1, 42, 5, 3, "#c0813f"); rect(g, x + 2, 41, 3, 1, "#c0813f"); rect(g, x + 2, 43, 3, 1, "#d49a52"); px(g, x + 3, 43, "#8a5a2a"); px(g, x + 2, 42, "#f3c987");
    } else if (k === "tangerine") {
      rect(g, x, 45, 7, 1, "#ffffff"); disc(g, x + 3, 43, 2.8, 2.4, "#ff9a2e"); px(g, x + 2, 42, "#ffc46b"); px(g, x + 3, 40, "#5fae4a"); px(g, x + 4, 40, "#5fae4a");
    } else if (k === "apple") {
      rect(g, x, 45, 7, 1, "#ffffff"); disc(g, x + 3, 43, 2.8, 2.4, "#e0383f"); px(g, x + 2, 42, "#ff8a8a"); px(g, x + 3, 40, "#6b4a30"); px(g, x + 4, 40, "#5fae4a"); px(g, x + 3, 41, "#8e1a22");
    } else if (k === "minishell") {
      rect(g, x, 45, 7, 1, "#ffffff"); disc(g, x + 2, 43.5, 2, 1.6, "#e8b567"); disc(g, x + 5, 43.5, 2, 1.6, "#d9a050"); px(g, x + 2, 42, "#f6d79b"); px(g, x + 1, 44, "#c98a40"); px(g, x + 5, 44, "#c98a40");
    } else if (k === "haribo") {
      rect(g, x, 45, 7, 1, "#ffffff");
      [["#ff4d5e", 0], ["#5fd36a", 2], ["#ffa63a", 4]].forEach(([c, dx]) => { rect(g, x + (dx as number), 42, 2, 3, c as string); px(g, x + (dx as number), 41, c as string); px(g, x + (dx as number) + 1, 41, c as string); });
    } else if (k === "vinchaud") {
      // 뱅쇼: 와인빛 머그에 오렌지 조각과 계피 스틱, 김
      rect(g, x, 42, 5, 4, "#ffffff"); rect(g, x, 42, 5, 1, "#9b1f3a"); rect(g, x, 43, 5, 1, "#c0392b"); px(g, x + 5, 43, "#ffffff"); px(g, x + 5, 44, "#ffffff");
      px(g, x + 3, 42, "#ff9a2e"); rect(g, x + 4, 39, 1, 3, "#8a5a3a"); px(g, x + 1, 40, "#ffffff"); px(g, x + 2, 39, "#f0f0f6");
    } else if (k === "warmmilk") {
      rect(g, x, 42, 5, 4, "#cfe4f6"); rect(g, x, 42, 5, 1, "#fffaf0"); px(g, x + 5, 43, "#cfe4f6"); px(g, x + 5, 44, "#cfe4f6"); px(g, x + 1, 44, "#b6d2ea");
      px(g, x + 1, 40, "#ffffff"); px(g, x + 3, 39, "#f0f0f6");
    } else if (k === "stollen") {
      rect(g, x, 45, 7, 1, "#ffffff"); disc(g, x + 3, 43.5, 3.2, 1.8, "#f4ead4"); rect(g, x, 42, 6, 1, "#ffffff"); px(g, x + 2, 44, "#c0392b"); px(g, x + 4, 43, "#7a9a3a");
    } else if (k === "cookie") {
      rect(g, x, 45, 7, 1, "#ffffff"); disc(g, x + 2, 43.5, 2, 1.8, "#d9a352"); disc(g, x + 5, 43.5, 1.8, 1.6, "#c98a40"); px(g, x + 2, 43, "#5a3420"); px(g, x + 5, 44, "#5a3420"); px(g, x + 3, 44, "#5a3420");
    } else if (k === "buche") {
      rect(g, x, 45, 7, 1, "#ffffff"); rect(g, x, 42, 6, 3, "#5a3420"); rect(g, x, 42, 6, 1, "#7a4a2c"); disc(g, x + 6, 43.5, 1.2, 1.6, "#f1dcb0");
      px(g, x + 2, 41, "#2f8f4a"); px(g, x + 3, 41, "#2f8f4a"); px(g, x + 3, 40, "#e0383f"); px(g, x + 1, 42, "#ffffff"); px(g, x + 4, 42, "#ffffff");
    } else if (k === "siru" || k === "rainbow") {
      // 떡 접시: 겹겹이 쌓인 떡 조각 (팥시루떡은 팥고물, 무지개떡은 색 줄무늬)
      const stripes = k === "siru" ? ["#9b3f45", "#f6ead0", "#9b3f45", "#f6ead0"] : ["#ff9fb6", "#ffe58a", "#a5e3a0", "#fffaf0"];
      rect(g, x, 45, 7, 1, "#ffffff"); stripes.forEach((c, j) => rect(g, x + 1, 41 + j, 5, 1, c)); rect(g, x + 1, 45 - 1, 5, 1, k === "siru" ? "#7a2f36" : "#d9a05a");
    } else if (k === "songpyeon") {
      rect(g, x, 45, 7, 1, "#ffffff"); rect(g, x, 44, 7, 1, "#4f9a54");
      disc(g, x + 2, 43, 1.6, 1.2, "#ffffff"); disc(g, x + 5, 43, 1.6, 1.2, "#bfe8b0"); px(g, x + 3, 41, "#ffc9d6");
    } else if (k === "vanillalatte") {
      // 아이스 바닐라 라떼: 투명 컵에 우유색과 진한 커피 층, 위에 크림, 빨대
      rect(g, x, 41, 4, 5, "#e9f2f7"); rect(g, x, 42, 4, 3, "#f3e3c3"); rect(g, x, 44, 4, 1, "#8a5a3a"); rect(g, x, 41, 4, 1, "#fffdf8"); px(g, x + 1, 43, "#ffffff"); rect(g, x + 2, 38, 1, 4, "#e0605a");
    } else if (k === "cappuccino") {
      // 핫 카푸치노: 도자기 잔에 거품, 김
      rect(g, x, 42, 5, 4, "#ffffff"); rect(g, x, 42, 5, 1, "#f1e3c8"); px(g, x + 2, 42, "#b87a45"); px(g, x + 5, 43, "#ffffff"); px(g, x + 5, 44, "#ffffff"); rect(g, x - 1, 46, 7, 1, "#e6dfd0");
      px(g, x + 1, 40, "#ffffff"); px(g, x + 3, 39, "#f0f0f6");
    } else if (k === "bungeoppang") {
      rect(g, x, 45, 7, 1, "#ffffff"); disc(g, x + 3.5, 43, 3, 1.8, "#e8a64a"); px(g, x, 42, "#d98a30"); px(g, x, 44, "#d98a30"); px(g, x + 5, 42, "#3a2a33"); px(g, x + 3, 43, "#c98a3a"); px(g, x + 2, 42, "#f6c878");
    } else if (k === "cupbokki") {
      rect(g, x + 1, 43, 5, 3, "#fffdf8"); rect(g, x + 1, 44, 5, 1, "#e0383f"); rect(g, x + 1, 42, 5, 1, "#d4421f"); px(g, x + 2, 41, "#f2683a"); px(g, x + 4, 41, "#f2683a"); px(g, x + 3, 40, "#d4421f"); rect(g, x + 5, 39, 1, 3, "#c9a24e");
    } else if (k === "americano") {
      rect(g, x, 41, 4, 5, "#e9f2f7"); rect(g, x, 42, 4, 3, "#4a2c1c"); px(g, x + 1, 43, "#f4fbff"); rect(g, x + 2, 38, 1, 4, "#2f2a3a");
    } else if (k === "ssanghwa") {
      // 쌍화차: 크림색 머그에 짙은 갈색 차, 김
      rect(g, x, 42, 5, 4, "#d9c9a8"); rect(g, x, 42, 5, 1, "#6b3a24"); px(g, x + 1, 42, "#8a4a2c"); px(g, x + 5, 43, "#d9c9a8"); px(g, x + 5, 44, "#d9c9a8"); px(g, x + 3, 43, "#b8a57e");
      px(g, x + 1, 40, "#ffffff"); px(g, x + 2, 39, "#f0f0f6");
    } else if (k === "espresso") {
      // 에스프레소: 작은 흰 잔과 받침
      rect(g, x, 43, 4, 2, "#ffffff"); rect(g, x, 43, 4, 1, "#4a2c1c"); px(g, x + 4, 43, "#ffffff"); rect(g, x - 1, 45, 7, 1, "#e6dfd0");
      px(g, x + 1, 41, "#ffffff"); px(g, x + 2, 40, "#f0f0f6");
    } else if (k === "yuja") {
      // 유자차: 유리 머그에 노란 차와 유자 조각
      rect(g, x, 42, 5, 4, "#e9f2f7"); rect(g, x, 43, 5, 3, "#f2c94a"); rect(g, x, 42, 5, 1, "#ffe58a"); px(g, x + 3, 44, "#fff2a8"); px(g, x + 5, 43, "#e9f2f7"); px(g, x + 5, 44, "#e9f2f7");
      px(g, x + 1, 40, "#ffffff"); px(g, x + 2, 39, "#f0f0f6");
    } else if (k === "moonwalk") {
      // 달빛걷기: 남색 머그에 노란 초승달
      rect(g, x, 42, 5, 4, "#26306a"); rect(g, x, 42, 5, 1, "#3d4a9a"); px(g, x + 2, 43, "#ffd23f"); px(g, x + 2, 44, "#ffd23f"); px(g, x + 3, 44, "#ffd23f"); px(g, x + 5, 43, "#26306a"); px(g, x + 5, 44, "#26306a");
      px(g, x + 1, 40, "#ffffff"); px(g, x + 2, 39, "#f0f0f6");
    } else if (k === "hibiscus") {
      // 히비스커스: 투명 컵에 붉은 차, 빨대에 꽃
      rect(g, x, 41, 4, 5, "#e9f2f7"); rect(g, x, 42, 4, 3, "#c2184a"); px(g, x + 1, 43, "#f06a8a"); rect(g, x + 2, 38, 1, 4, "#ffffff"); px(g, x + 3, 38, "#ff4d6d"); px(g, x + 3, 37, "#ff4d6d");
    } else if (k === "strawshake") {
      // 딸기 쉐이크: 분홍 쉐이크에 휘핑크림과 딸기, 빨대
      rect(g, x, 42, 4, 4, "#e9f2f7"); rect(g, x, 43, 4, 3, "#ff9eb8"); rect(g, x, 41, 4, 1, "#fffafc"); px(g, x + 1, 40, "#e8244d"); px(g, x + 2, 40, "#fffafc"); rect(g, x + 3, 38, 1, 3, "#ffffff"); px(g, x + 1, 44, "#d94a72");
    } else if (k === "mandu") {
      // 손만두: 찜기 위에 만두 세 알, 김
      rect(g, x, 45, 6, 1, "#c9a24e"); for (let j = 0; j < 3; j++) { rect(g, x + j * 2, 43, 2, 2, "#fffaf0"); px(g, x + j * 2, 42, "#fffaf0"); }
      px(g, x + 1, 40, "#ffffff"); px(g, x + 3, 39, "#f0f0f6");
    } else if (k === "cheesecake") {
      // 치즈케이크: 노란 속살, 갈색 받침, 블루베리
      rect(g, x, 42, 6, 2, "#fbeaa0"); rect(g, x, 44, 6, 1, "#f0cf6a"); rect(g, x, 45, 6, 1, "#a8693a"); px(g, x + 1, 41, "#3a4fa0"); px(g, x + 4, 41, "#3a4fa0");
    } else if (k === "jerky") {
      // 육포: 붉은 갈색 육포 세 장을 끈으로 묶어서
      rect(g, x, 42, 6, 1, "#a14c32"); rect(g, x + 1, 43, 6, 1, "#8a3a26"); rect(g, x, 44, 6, 1, "#a14c32"); rect(g, x + 3, 41, 1, 5, "#d9c27a");
    } else if (k === "cupramen") {
      // 컵라면: 빨간 컵에 노란 띠, 하얀 뚜껑, 젓가락, 김
      rect(g, x, 41, 5, 1, "#fffaf0"); rect(g, x, 42, 5, 1, "#e0383f"); rect(g, x, 43, 5, 1, "#ffd23f"); rect(g, x + 1, 44, 3, 2, "#e0383f"); px(g, x + 3, 39, "#c9a24e"); px(g, x + 4, 40, "#c9a24e");
      px(g, x + 1, 39, "#ffffff"); px(g, x + 1, 38, "#f0f0f6");
    } else if (k === "gimbap") {
      // 김밥: 접시에 놓인 단면 두 알
      rect(g, x, 45, 7, 1, "#ffffff"); for (let j = 0; j < 2; j++) { rect(g, x + j * 3, 42, 3, 3, "#26302a"); px(g, x + j * 3 + 1, 43, j ? "#e8708a" : "#f5c82e"); px(g, x + j * 3 + 1, 42, "#fbfbf2"); px(g, x + j * 3 + 1, 44, "#3f9a3a"); }
    } else {
      rect(g, x, 44, 6, 2, "#ffffff"); disc(g, x + 2, 43, 1.5, 1.5, "#e0a45c"); disc(g, x + 4, 43, 1.5, 1.5, "#c98a4e"); px(g, x + 2, 42, "#7a4a2a");
    }
  });

  // 학회 뱃지 보관함: 오른쪽 바닥에 선 작은 진열장(받은 뱃지가 있을 때만)

  // 러그 위 반려동물 (생선을 받으면 폴짝·도리도리·끄덕끄덕하며 하트가 떠오른다)
  const pa = opts.petAct, pt = pa ? pa.t : 0;
  const pdx = pa?.kind === "shake" ? [0, -1, 0, 1][pt % 4] : 0, pdy = pa?.kind === "hop" ? (pt % 2 ? -3 : 0) : pa?.kind === "nod" ? (pt % 2 ? 1 : 0) : 0;
  const petStamp = (src: Grid, ox: number, oy: number) => stamp(g, src, ox + pdx, oy + pdy);
  if (st.pet === "cat") {
    const cat = grid(13, 8);
    rect(cat, 2, 3, 9, 4, "#f2c98a"); rect(cat, 1, 2, 4, 4, "#f2c98a"); px(cat, 1, 1, "#f2c98a"); px(cat, 4, 1, "#f2c98a");
    rect(cat, 6, 3, 2, 4, "#e0a45c"); rect(cat, 9, 3, 1, 4, "#e0a45c"); px(cat, 11, 5, "#f2c98a"); px(cat, 11, 4, "#e0a45c");
    px(cat, 2, 4, "#3a2a33"); px(cat, 4, 4, "#3a2a33"); px(cat, 3, 5, "#f29aa8");
    petStamp(outline(cat), 104, 70);
  } else if (st.pet === "dog") {
    const dog = grid(15, 9);
    rect(dog, 3, 3, 9, 4, "#d9a066"); rect(dog, 1, 2, 5, 5, "#d9a066"); rect(dog, 1, 1, 2, 3, "#8a5a3a"); rect(dog, 5, 1, 1, 2, "#8a5a3a");
    rect(dog, 7, 3, 3, 3, "#f3dcb4"); rect(dog, 3, 6, 2, 2, "#c58c52"); rect(dog, 9, 6, 2, 2, "#c58c52");
    rect(dog, 12, 2, 2, 2, "#d9a066"); px(dog, 13, 1, "#d9a066");
    px(dog, 2, 4, "#3a2a33"); px(dog, 4, 4, "#3a2a33"); px(dog, 1, 5, "#3a2a33"); px(dog, 2, 6, "#e0605a");
    petStamp(outline(dog), 103, 69);
  } else if (st.pet === "poodle") {
    const poodle = poodleFrame(opts.frame % 5 === 4 ? 1 : 0);   // 3.5초마다 한 번 깜박인다
    petStamp(poodle, 110, 78 - poodle.h);
  } else if (st.pet === "squirrel") {
    // 다람쥐: 등에 검은 줄무늬, 크고 복슬한 꼬리, 도토리를 들고 있다
    const q = grid(13, 12);
    disc(q, 10, 6, 2.5, 5, "#c98a4e"); disc(q, 10, 4, 2, 3, "#d9a066"); px(q, 9, 1, "#c98a4e");              // 꼬리
    disc(q, 5, 8, 4, 3.5, "#b8743a"); rect(q, 3, 6, 5, 1, "#3a2a33"); rect(q, 3, 8, 6, 1, "#3a2a33");            // 몸 + 등 줄무늬
    disc(q, 5, 9, 2, 2, "#f3dcb4");                                                                            // 배
    disc(q, 3, 5, 3, 2.7, "#c98a4e"); px(q, 1, 2, "#8a5a3a"); px(q, 4, 2, "#8a5a3a");                          // 머리와 귀
    px(q, 2, 5, "#3a2a33"); px(q, 4, 5, "#3a2a33"); px(q, 1, 6, "#3a2a33"); px(q, 3, 7, "#f29aa8");
    rect(q, 2, 8, 3, 2, "#8a5a3a"); rect(q, 2, 8, 3, 1, "#c98a4e"); px(q, 3, 10, "#8a5a3a");                    // 도토리
    rect(q, 3, 11, 2, 1, "#8a5a3a"); rect(q, 6, 11, 2, 1, "#8a5a3a");
    petStamp(outline(q), 104, 69);
  } else if (st.pet === "hedwig") {
    // 눈처럼 흰 부엉이(해리포터의 편지 배달 부엉이 풍): 흰 깃털에 회색 점, 노란 눈
    const o = grid(12, 14);
    disc(o, 6, 8, 5, 5.5, "#f7f7f2"); disc(o, 6, 4, 4.5, 4, "#ffffff");
    rect(o, 1, 6, 2, 6, "#e3e3de"); rect(o, 9, 6, 2, 6, "#e3e3de");
    for (const [x, y] of [[3, 8], [5, 9], [8, 8], [4, 11], [7, 11], [6, 7], [9, 10], [2, 9]]) px(o, x, y, "#8e8e98");
    for (const [x, y] of [[4, 2], [8, 2], [3, 5], [9, 5]]) px(o, x, y, "#b9b9c2");
    rect(o, 3, 4, 2, 2, "#f2c230"); rect(o, 7, 4, 2, 2, "#f2c230"); px(o, 4, 5, "#3a2a33"); px(o, 7, 5, "#3a2a33");
    px(o, 5, 6, "#3a2a33"); px(o, 6, 6, "#3a2a33"); px(o, 5, 7, "#e0a45c");
    rect(o, 3, 13, 2, 1, "#caa24e"); rect(o, 7, 13, 2, 1, "#caa24e");
    petStamp(outline(o), 104, 65);
  } else if (st.pet === "duo") {
    // 초록 부엉이(언어 학습 앱 마스코트 풍): 큰 흰 눈, 주황 부리와 발
    const o = grid(13, 14);
    disc(o, 6.5, 8.5, 5.5, 5, "#58cc02"); disc(o, 6.5, 10, 3, 3.5, "#89e219");
    rect(o, 0, 7, 2, 5, "#46a302"); rect(o, 11, 7, 2, 5, "#46a302");
    disc(o, 6.5, 4, 5.5, 3.5, "#58cc02"); rect(o, 1, 0, 2, 3, "#58cc02"); rect(o, 10, 0, 2, 3, "#58cc02");
    disc(o, 4, 4, 2.4, 2.4, "#ffffff"); disc(o, 9, 4, 2.4, 2.4, "#ffffff");
    px(o, 4, 4, "#3a2a33"); px(o, 5, 4, "#3a2a33"); px(o, 8, 4, "#3a2a33"); px(o, 9, 4, "#3a2a33"); px(o, 4, 5, "#3a2a33"); px(o, 9, 5, "#3a2a33");
    rect(o, 5, 6, 3, 2, "#ff9600"); px(o, 6, 8, "#ff9600");
    rect(o, 4, 13, 2, 1, "#ff9600"); rect(o, 8, 13, 2, 1, "#ff9600");
    petStamp(outline(o), 104, 65);
    } else if (st.pet === "baby") {
    const baby = babyFrame(opts.frame % 5 === 4 ? 1 : 0);   // 3.5초마다 한 번 깜박인다
    petStamp(baby, 100, 80 - baby.h);
  }
  if (pa) for (let i = 0; i < 3; i++) {                              // 하트가 위로 떠올라 사라진다
    const age = pt - i * 2;
    if (age < 0 || age > 5) continue;
    const hx = 102 + i * 5, hy = 67 - age * 2;
    for (const [dx, dy] of [[0, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [1, 3]] as [number, number][]) px(g, hx + dx, hy + dy, "#ff6f91");
  }
  return g;
}
