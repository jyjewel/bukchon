"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { STATUS_META } from "@/lib/constants";
import { currentPhase, currentSeason, type DayPhase, type Season } from "@/lib/time";
import type { House, Resident } from "@/lib/types";
import { bake, hash } from "@/pixel/core";
import { BOOK_COLORS, flyingBookGrid } from "@/pixel/book";
import { fxGrid } from "@/pixel/fx";
import { nearestWalkable } from "@/lib/walk";
import { labTitle, signLines } from "@/lib/labName";
import { SANTA_AVATAR, rudolphGrid, sackGrid } from "@/pixel/santa";
import { MANUL_H, MANUL_W, heartGrid, manulGrid } from "@/pixel/manul";
import { TREE_BASE, christmasTreeGrid, drawLightStrings, isChristmasEve, isChristmasSeason } from "@/pixel/christmas";
import { fishGrid } from "@/pixel/fish";
import { ghostGrid } from "@/pixel/ghost";
import { countdown, fireworkLevel, greeting, isNewYearDay, isNewYearWeek, newYearGift, nowMs } from "@/lib/newyear";
import { drawFireworks } from "@/pixel/fireworks";
import { POT_H, POT_W, SNOWBALL_BASE, SNOWBALL_H, potGrid, snowballGrid } from "@/pixel/snowball";
import { eatReaction, fishCount, sitAtPond, takeFish, treeFish } from "@/lib/fish";
import { CANDLES, candleGlow, candleGrid, drawCandle, drawOwl, drawSnowfall, snowToday, drawLibraryXmas, castleGrid, CASTLE_DRAW, CASTLE_H, CASTLE_W, treeAura, snowCap, snowCover } from "@/pixel/magic";
import { MON_H, MON_POS, MON_W, drawMonumentBreak, monumentGrid } from "@/pixel/monument";
import { BIRD_KINDS, birdGrid } from "@/pixel/birds";
import { eatGrid } from "@/pixel/eat";
import { ORB_H, ORB_POS, ORB_W, newMarkGrid, orbPedestalGrid, orbSphereGrid } from "@/pixel/orb";
import { RACCOON_POS, TRUCK_AWNING_Y, TRUCK_H, TRUCK_POS, TRUCK_REST_SPOTS, TRUCK_W, TRUCK_WINDOW, ladleGrid, raccoonGrid, truckGrid } from "@/pixel/truck";
import { AV_CX, AV_H, avatarGrid } from "@/pixel/avatar";
import {
  BICHEON_H, BICHEON_W, BOARD, BUSHES, DESK_POS, H, HOUSE_H, HOUSE_META, HOUSE_POS, LAMPS, LIBRARY, LIB_H, LIB_W, PLAZA, POND, REST_SPOTS, SEASONS, TREES, TREE_H, W,
  benchGrid, boardGrid, bubbleGrid, bushGrid, chairGrid, deskGrid, fountainGrid, groundGrid, houseGrid, houseTypeOf, lampGrid, libraryGrid, treeGrid, type LibraryStyle,
} from "@/pixel/village";

const PHASE_LABEL: Record<DayPhase, string> = { dawn: "새벽", day: "낮", dusk: "해질녘", night: "밤" };
const TINT: Record<DayPhase, string | null> = { dawn: "#ffe3d2", day: null, dusk: "#ffc7a0", night: "#6f7fc4" };
const NY_RACCOON = { x: PLAZA.x - 50, y: PLAZA.y + 2 };   // 새해 첫날 떡국 너구리 자리
const FISH_TREE = 10;   // 눌러서 생선이 나오는 나무(TREES 의 번째)
const SS = 5;   // 그림판 해상도 배율
const SPEED = 2.4; // 한 프레임(1/30초)에 걷는 도트 수

interface Walker { x: number; y: number; visible: boolean; moving: boolean; left: boolean; lib?: boolean }

function pct(x: number, y: number, w: number, h: number): CSSProperties {
  return { left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%` };
}

export interface SceneProps {
  houses: House[];
  residents: Resident[];
  myId: string;
  onCharacter: (userId: string) => void;
  onHouse: (slot: number) => void;
  onPlace: (place: "library" | "plaza" | "board") => void;
  /** 광장에 와 있는 트럭(야식 트럭·아침 밥차). 눌렀을 때 */
  truck?: "night" | "morning" | null;
  onTruck?: () => void;
  onTteokguk?: () => void;
  /** 도서관 건물 모양(마을 장이 바꾼다) */
  libraryStyle?: LibraryStyle | "castle";
  /** 소원구슬을 눌렀을 때 */
  onOrb?: () => void;
  /** 마을 게시판 옆에 뜨는 안 읽은 새 글 수 */
  boardNew?: number;
  /** 비석 이벤트: 있으면 서 있고, 부서지면 먼지로 사라진다. 정해진 한 사람만 누를 수 있다 */
  monument?: { broken_at: string | null } | null;
  /** 공동 목표를 다 이뤘을 때 광장에서 벌어지는 한바탕 잔치 */
  party?: { id: string; title: string; members: string[]; start: number } | null;
  /** 졸업식·수상식: 마을 주민이 광장에 모여 서고, 플랜카드가 걸린다 */
  ceremony?: { kind: "award" | "graduation"; heading: string; sub: string; guest?: string; members: string[] } | null;
  /** 크리스마스 이브 밤: 산타와 루돌프가 마을을 돌아다닌다. 산타를 누르면 선물 */
  santa?: boolean;
  onSanta?: () => void;
  /** 지도의 빈 곳을 눌렀을 때(걸을 수 있는 자리로 보정된 좌표) */
  onWalk?: (x: number, y: number) => void;
  canBreakMonument?: boolean;
  onBreakMonument?: () => void;
  /** 연구실 앞 책상을 눌렀을 때 */
  onDesk: (slot: number) => void;
  /** 이웃에게 던지기 (학위논문·마감 알림·과자). id 가 바뀔 때마다 한 번 재생된다 */
  /** 새 글이 올라온 이웃의 집 자리: 그 집 지붕에 작은 새가 앉는다 */
  birdSlots?: number[];
  fx?: { id: number; kind: string; from: string; to: string } | null;
}

/** 마눌고양이가 이번 4분 동안 거닐 자리들. 시계(slot)로 정해져서 누가 봐도 같다. 집·나무·연못은 피해서 짧게 짧게 옮겨 다닌다 */
let manulCache: { slot: number; spots: { x: number; y: number }[] } | null = null;
function manulSpots(slot: number): { x: number; y: number }[] {
  if (manulCache?.slot === slot) return manulCache.spots;
  const ok = (x: number, y: number) => { const rx = Math.round(x), ry = Math.round(y), p = nearestWalkable(rx, ry); return !!p && p.x === rx && p.y === ry; };
  let cur = nearestWalkable(24 + hash(slot, 1) * (W - 48), 40 + hash(slot, 2) * (H - 70)) ?? { x: PLAZA.x + 40, y: PLAZA.y + 10 };
  const spots = [cur];
  for (let n = 1; n <= 24; n++) {
    let next = cur;
    for (let t = 0; t < 12; t++) {
      const a = hash(slot * 31 + n, 100 + t) * Math.PI * 2, d = 30 + hash(slot * 31 + n, 200 + t) * 50;
      const nx = Math.round(cur.x + Math.cos(a) * d), ny = Math.round(cur.y + Math.sin(a) * d * 0.7);
      if (!ok(nx, ny)) continue;
      let clear = true;
      for (let q = 1; q < 8; q++) if (!ok(cur.x + ((nx - cur.x) * q) / 8, cur.y + ((ny - cur.y) * q) / 8)) { clear = false; break; }
      if (clear) { next = { x: nx, y: ny }; break; }
    }
    spots.push(next); cur = next;
  }
  manulCache = { slot, spots };
  return spots;
}

export default function VillageScene({ houses, residents, myId, onCharacter, onHouse, onPlace, onDesk, fx, truck, onTruck, onTteokguk, libraryStyle = "classic", onOrb, boardNew = 0, birdSlots, monument = null, canBreakMonument = false, onBreakMonument, party = null, ceremony = null, santa = false, onSanta, onWalk }: SceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const tagRefs = useRef(new Map<string, HTMLButtonElement>());
  const walkers = useRef(new Map<string, Walker>());
  const data = useRef({ houses, residents, myId });
  const monRef = useRef(monument);
  useEffect(() => { monRef.current = monument; }, [monument]);
  const [monFont, setMonFont] = useState(false);
  useEffect(() => { void document.fonts.load("11px Galmuri11").then(() => setMonFont(true)); }, []);
  const ceremonyRef = useRef(ceremony);
  useEffect(() => { ceremonyRef.current = ceremony; }, [ceremony]);
  const partyRef = useRef(party);
  useEffect(() => { partyRef.current = party; }, [party]);
  const santaRef = useRef(santa);
  useEffect(() => { santaRef.current = santa; }, [santa]);
  const santaBtn = useRef<HTMLButtonElement>(null);
  const manulBtn = useRef<HTMLButtonElement>(null);
  const fishSince = useRef(new Map<string, number>());   // 연못가에 멈춘 시각
  const petSay = useRef("냠냠!");
  const petFed = useRef(-99999);                           // 마눌고양이에게 생선을 준 시각
  const treeAt = useRef({ at: -99999, got: false });   // 연목구어 나무를 누른 시각과 결과
  const ballAt = useRef(-99999);                             // 스노우볼을 누른 시각(흔들림)
  const ballMsg = useRef({ at: -99999, text: "" });
  const fishDone = useRef(false);                          // 이번에 앉은 것을 이미 셌는지
  const ghostCatch = useRef(false);                        // 이번에 걸린 게 물귀신인지
  const fishMsg = useRef(-99999);                          // "생선 획득!" 말풍선을 띄운 시각
  const petAt = useRef(0);   // 마눌고양이를 쓰다듬은 시각(하트가 떠오른다)
  // 새 글이 있는 집 자리 → 새가 앉기 시작한 시각(-1: 아직 안 그림). 이미 앉은 새는 그대로 둔다
  const sparkRef = useRef(new Map<number, number>());
  useEffect(() => { const m = new Map<number, number>(); for (const sl of birdSlots ?? []) m.set(sl, sparkRef.current.get(sl) ?? -1); sparkRef.current = m; }, [birdSlots]);
  const newRef = useRef(boardNew);
  useEffect(() => { newRef.current = boardNew; }, [boardNew]);
  const fxRef = useRef<{ id: number; kind: string; from: string; to: string; start: number } | null>(null);
  useEffect(() => {
    if (fx && fxRef.current?.id !== fx.id) fxRef.current = { ...fx, start: performance.now() };
  }, [fx]);
  const [clock, setClock] = useState<{ season: Season; phase: DayPhase; xmas: boolean; ny: boolean; eve: boolean; snow: 0 | 1 | 2 | 3; cover: number }>({ season: "spring", phase: "day", xmas: false, ny: false, eve: false, snow: 0, cover: 1 });
  useEffect(() => {
    data.current = { houses, residents, myId };
  }, [houses, residents, myId]);

  useEffect(() => {
    const update = () => setClock({ season: currentSeason(), phase: currentPhase(), xmas: isChristmasSeason(), ny: isNewYearWeek(), eve: isChristmasEve(), snow: snowToday(), cover: snowCover() });
    update();
    const t = setInterval(update, 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current, wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const { season, phase, xmas, ny, eve, snow, cover } = clock;
    const pal = SEASONS[season];
    const night = phase === "night";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const buf = document.createElement("canvas");
    buf.width = W * SS;      // 마을 그림판은 5배 해상도: 논리 좌표는 그대로 두고, 고해상도 그림(성·고양이)만 더 촘촘히 찍는다
    buf.height = H * SS;
    const b = buf.getContext("2d")!;
    b.scale(SS, SS);
    b.imageSmoothingEnabled = false;
    const cache = new Map<string, HTMLCanvasElement>();
    const sp = (key: string, build: () => ReturnType<typeof boardGrid>) => {
      let c = cache.get(key);
      if (!c) cache.set(key, (c = bake(build())));
      return c;
    };
    const vSeason: Season = xmas ? "winter" : season;
    const wintry = vSeason === "winter";
    const capped = wintry && cover >= 0.4;     // 지붕에 눈이 쌓일 만큼 쌓였을 때만
    const bare = wintry && cover < 0.4;       // 눈이 많이 녹은 날의 나무 잎
    const AUT = SEASONS.autumn;               // 눈이 다 녹으면 나무·덤불도 가을 단풍으로 돌아온다
    const ground = bake(groundGrid(vSeason, wintry ? cover : 1));
    const trees = TREES.map(([x, y, v], i) => ({ x, y, c: bake(bare ? treeGrid(AUT.leaves[(v + i) % AUT.leaves.length], v + i, "autumn") : treeGrid(SEASONS[vSeason].leaves[(v + i) % pal.leaves.length], v + i, vSeason)) }));
    const bushes = BUSHES.map(([x, y], i) => ({ x, y, c: bake(bare ? bushGrid(AUT.bush, i, AUT.flowers[i % AUT.flowers.length]) : bushGrid(pal.bush, i, pal.flowers[i % pal.flowers.length])) }));
    const fountain = [0, 1, 2, 3].map((f) => bake(fountainGrid(f)));
    const candleImg = bake(candleGrid());
    const xtree = xmas ? [0, 1, 2, 3].map((f) => bake(christmasTreeGrid(f))) : [];
    const monSrc = monFont ? bake(monumentGrid()) : null;
    const board = bake(boardGrid()), bench = bake(benchGrid()), lamp = bake(lampGrid(night || phase === "dusk"));

    const resize = () => {
      const k = Math.max(1, Math.min(5, Math.ceil((wrap.clientWidth * (window.devicePixelRatio || 1)) / W)));
      if (canvas.width !== W * k) {
        canvas.width = W * k;
        canvas.height = H * k;
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const partySpot = (r: Resident) => {
      const p = partyRef.current;
      if (!p) return null;
      const i = p.members.indexOf(r.user_id);
      if (i < 0) return null;
      const n = Math.max(2, p.members.length), a = Math.PI * (0.08 + (0.84 * i) / (n - 1));
      return { x: PLAZA.x - Math.cos(a) * 56, y: PLAZA.y + 14 + Math.sin(a) * 22, visible: true };
    };
    /** 졸업식·수상식: 주인공은 가운데 앞, 나머지는 양옆으로 한 줄로 선다 */
    const ceremonySpot = (r: Resident) => {
      const c = ceremonyRef.current;
      if (!c || !c.members.includes(r.user_id)) return null;
      const others = c.members.filter((id) => id !== c.guest), i = others.indexOf(r.user_id);
      if (r.user_id === c.guest || i < 0) return { x: PLAZA.x, y: PLAZA.y + 36, visible: true };
      const k = Math.floor(i / 2) + 1, side = i % 2 === 0 ? -1 : 1;
      return { x: PLAZA.x + side * (17 * k), y: PLAZA.y + 34 + (k > 2 ? 1 : 0), visible: true };
    };
    const targetOf = (r: Resident) => {
      const spot = partySpot(r) ?? ceremonySpot(r);
      if (spot) return spot;
      const door = { x: HOUSE_POS[r.slot].x + 9, y: HOUSE_POS[r.slot].y + 3 };
      if (r.shown === "open") return { x: DESK_POS[r.slot].x, y: DESK_POS[r.slot].y - 2, visible: true };
      if (r.shown === "library") return { x: LIBRARY.x, y: LIBRARY.y - 2, visible: false };   // 건물 안으로 들어간다(불이 켜진다)
      if (r.shown === "rest" && r.status.pos_x != null && r.status.pos_y != null) return { x: r.status.pos_x, y: r.status.pos_y, visible: true };
      if (r.shown === "rest") return { ...(truck ? TRUCK_REST_SPOTS : REST_SPOTS)[r.slot], visible: true };
      return { ...door, visible: false };
    };

    // 산타와 루돌프: 광장 둘레를 천천히 돈다 (루돌프가 앞, 산타는 조금 뒤에서 따라간다)
    const route: [number, number][] = [[150, 176], [182, 206], [232, 214], [284, 198], [310, 168], [286, 142], [236, 130], [186, 138]];
    const rud = { x: route[0][0], y: route[0][1], i: 1, left: false, moving: true };
    const trail: [number, number][] = [];
    let raf = 0, last = 0, tick = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 33) return;
      last = now;
      tick++;
      const { houses, residents } = data.current;
      const bySlot = new Map(residents.map((r) => [r.slot, r]));
      const slow = Math.floor(tick / 9);

      // ── 캐릭터 이동 ──
      for (const id of walkers.current.keys()) if (!residents.some((r) => r.user_id === id)) walkers.current.delete(id);
      for (const r of residents) {
        const t = targetOf(r);
        let w = walkers.current.get(r.user_id);
        if (!w) walkers.current.set(r.user_id, (w = { x: t.x, y: t.y, visible: t.visible, moving: false, left: false }));
        if (t.visible && !w.visible) {
          const door = w.lib ? { x: LIBRARY.x, y: LIBRARY.y - 1 } : { x: HOUSE_POS[r.slot].x + 9, y: HOUSE_POS[r.slot].y + 3 };
          Object.assign(w, { x: door.x, y: door.y, visible: true, lib: false });
        }
        const dx = t.x - w.x, dy = t.y - w.y, dist = Math.hypot(dx, dy);
        if (dist < SPEED || reduced) {
          w.x = t.x; w.y = t.y; w.moving = false;
          if (!t.visible) { w.visible = false; w.lib = r.shown === "library"; }
        } else {
          w.x += (dx / dist) * SPEED; w.y += (dy / dist) * SPEED; w.moving = true;
          if (Math.abs(dx) > 0.5) w.left = dx < 0;
        }
      }

      // ── 산타와 루돌프 걸음 ──
      if (santaRef.current) {
        const [tx, ty] = route[rud.i], dx = tx - rud.x, dy = ty - rud.y, dist = Math.hypot(dx, dy);
        if (dist < 1.2) rud.i = (rud.i + 1) % route.length;
        else { rud.x += (dx / dist) * 0.8; rud.y += (dy / dist) * 0.8; if (Math.abs(dx) > 0.3) rud.left = dx < 0; }
        trail.push([rud.x, rud.y]); if (trail.length > 40) trail.shift();
      }

      // ── 바닥 ──
      b.globalCompositeOperation = "source-over";
      b.globalAlpha = 1;
      b.drawImage(ground, 0, 0);
      for (let i = 0; i < 4; i++) {
        const sx = POND.x - 14 + ((i * 9 + slow * 2) % 28), sy = POND.y - 5 + ((i * 5 + slow) % 10);
        b.fillStyle = "#e3f6fd";
        b.fillRect(sx, sy, 2, 1);
      }

      // ── y 순서대로 그리기 ──
      const items: { y: number; draw: () => void }[] = [];
      const shadow = (x: number, y: number, rx: number) => {
        b.fillStyle = "rgb(58 42 51 / 0.2)";
        b.fillRect(Math.round(x - rx), Math.round(y - 1), rx * 2, 2);
        b.fillRect(Math.round(x - rx + 2), Math.round(y - 2), rx * 2 - 4, 4);
      };
      for (const [ti, t] of trees.entries()) items.push({ y: t.y, draw: () => {
        shadow(t.x, t.y, 10); b.drawImage(t.c, t.x - 17, t.y - TREE_H + 2);
        if (ti === FISH_TREE) {                          // 연목구어 나무: 눌러서 생선이 떨어질 때
          const e = performance.now() - treeAt.current.at;
          if (e < 3200) {
            if (treeAt.current.got && e < 900) {         // 가지에서 생선이 툭 떨어져 튕긴다
              const u = e / 900, fy = t.y - TREE_H + 8 + (t.y - 6 - (t.y - TREE_H + 8)) * u * u, bounce = u > 0.8 ? Math.abs(Math.sin((u - 0.8) * 25)) * -3 : 0;
              b.drawImage(sp(`fish${Math.floor(e / 90) % 2}`, () => fishGrid((Math.floor(e / 90) % 2) as 0 | 1)), Math.round(t.x - 7), Math.round(fy + bounce));
            } else if (treeAt.current.got) {
              b.drawImage(sp(`fish${Math.floor(e / 120) % 2}`, () => fishGrid((Math.floor(e / 120) % 2) as 0 | 1)), Math.round(t.x - 7), t.y - 9);
            }
            const txt = treeAt.current.got ? "연목구어!" : "오늘은 없어요";
            b.save(); b.textAlign = "center"; b.textBaseline = "middle"; b.font = `9px ${monFont ? "Galmuri11, sans-serif" : "sans-serif"}`; b.lineWidth = 3; b.lineJoin = "round";
            b.strokeStyle = "#3a2a33"; b.strokeText(txt, t.x, t.y - TREE_H - 2); b.fillStyle = treeAt.current.got ? "#ffe27a" : "#ffffff"; b.fillText(txt, t.x, t.y - TREE_H - 2); b.restore();
          }
        }
      } });
      for (const s of bushes) items.push({ y: s.y, draw: () => b.drawImage(s.c, s.x - 9, s.y - 11) });
      if (santaRef.current && trail.length > 0) {
        const sp0 = trail[0], face = rud.left;
        const rf = (Math.floor(tick / 5) % 2) as 0 | 1;
        items.push({ y: rud.y, draw: () => {
          const x = Math.round(rud.x), y = Math.round(rud.y), spr = sp(`rud${rf}`, () => rudolphGrid(rf));
          shadow(x, y, 9);
          if (face) { b.save(); b.translate(x * 2, 0); b.scale(-1, 1); b.drawImage(spr, x - 13, y - 21); b.restore(); } else b.drawImage(spr, x - 13, y - 21);
          // 반짝이는 루돌프 코
          const gl = 0.55 + 0.4 * Math.sin(tick * 0.3), nx = face ? x - 12 : x + 12;
          b.globalCompositeOperation = "lighter"; b.fillStyle = `rgb(255 80 60 / ${gl})`; b.fillRect(nx - 2, y - 13, 5, 5); b.globalCompositeOperation = "source-over";
        } });
        items.push({ y: sp0[1], draw: () => {
          const x = Math.round(sp0[0]), y = Math.round(sp0[1]), f = (Math.floor(tick / 4) % 2) + 1 as 1 | 2;
          const av = sp(`santa${f}`, () => avatarGrid(SANTA_AVATAR, f, false)), sack = sp("sack", () => sackGrid());
          shadow(x, y, 6);
          if (face) { b.save(); b.translate(x * 2, 0); b.scale(-1, 1); b.drawImage(sack, x + 3, y - 18); b.drawImage(av, x - AV_CX, y - AV_H + 1); b.restore(); }
          else { b.drawImage(sack, x - 15, y - 18); b.drawImage(av, x - AV_CX, y - AV_H + 1); }
          if (Math.floor(tick / 45) % 4 === 0) {           // 가끔 "호호호!"
            b.save(); b.textAlign = "center"; b.textBaseline = "middle"; b.font = `9px ${monFont ? "Galmuri11, sans-serif" : "sans-serif"}`; b.lineWidth = 3; b.lineJoin = "round";
            b.strokeStyle = "#3a2a33"; b.strokeText("호호호!", x, y - AV_H - 6); b.fillStyle = "#ffe27a"; b.fillText("호호호!", x, y - AV_H - 6); b.restore();
          }
        } });
        const tag = santaBtn.current;
        if (tag) { tag.style.display = ""; tag.style.left = `${((sp0[0] - 12) / W) * 100}%`; tag.style.top = `${((sp0[1] - AV_H) / H) * 100}%`; tag.style.width = `${(24 / W) * 100}%`; tag.style.height = `${(AV_H / H) * 100}%`; }
      } else if (santaBtn.current) santaBtn.current.style.display = "none";
      // ── 마눌고양이: 가끔 마을 어디든 돌아다닌다. 시계만으로 정해져서 모두에게 같은 자리에 보이고 따로 저장할 게 없다 ──
      {
        const nowMs = Date.now(), SLOT = 240_000, STEP = 12_000;
        const slot = Math.floor(nowMs / SLOT), into = nowMs - slot * SLOT;
        const visit = (season === "winter" || xmas) && hash(slot, 77) < 0.3 && into > 1500 && into < SLOT - 1500;
        const tagM = manulBtn.current;
        if (visit) {
          const spot = (i: number) => manulSpots(slot)[i];
          const n = Math.min(23, Math.floor(into / STEP)), ph = (into % STEP) / STEP;
          const from = n === 0 ? spot(0) : spot(n - 1), to = spot(n), k = Math.min(1, ph / 0.6);
          const mx = from.x + (to.x - from.x) * k, my = from.y + (to.y - from.y) * k;
          const walking = k < 1 && Math.hypot(to.x - from.x, to.y - from.y) > 1, face = to.x < from.x;
          const fade = Math.min(1, (into - 1500) / 1200, (SLOT - 1500 - into) / 1200);
                    items.push({ y: my, draw: () => {
            const x = Math.round(mx), y = Math.round(my), hp = (performance.now() - petAt.current) / 1000;
            const name = hp < 1.6 ? "happy" : walking ? `walk${Math.floor(tick / 5) % 4}` : `sit${Math.floor(tick / 45) % 2}`;
            const spr = sp(`manul-${name}`, () => manulGrid(name));
            b.save(); b.globalAlpha = Math.max(0, fade);
            shadow(x, y, 10);
            if (walking && hp >= 1.6 && !face) { b.translate(x * 2, 0); b.scale(-1, 1); }   // 걷는 그림은 왼쪽을 보고 있어서 오른쪽으로 갈 때 뒤집는다
            b.drawImage(spr, x - MANUL_W / 2, y - MANUL_H + 2, MANUL_W, MANUL_H);
            b.restore();
            if (fade < 1) { for (let i = 0; i < 4; i++) { b.fillStyle = (tick + i) % 4 < 2 ? "#fff6b8" : "#ffd6e0"; b.fillRect(x - 10 + ((i * 7 + tick) % 20), y - 16 + ((i * 5 + tick * 2) % 14), 1, 1); } }
            if (performance.now() - petFed.current < 2500) {
              b.save(); b.textAlign = "center"; b.textBaseline = "middle"; b.font = `9px ${monFont ? "Galmuri11, sans-serif" : "sans-serif"}`; b.lineWidth = 3; b.lineJoin = "round";
              b.strokeStyle = "#3a2a33"; b.strokeText(petSay.current, x, y - MANUL_H - 6); b.fillStyle = "#ffd6e0"; b.fillText(petSay.current, x, y - MANUL_H - 6); b.restore();
            }
            if (hp < 1.6) {
              const heart = sp("heart", () => heartGrid());
              for (let i = 0; i < 3; i++) { const t = Math.max(0, hp - i * 0.25); if (t > 0 && t < 1.4) { b.globalAlpha = 1 - t / 1.4; b.drawImage(heart, x - 6 + i * 6, Math.round(y - MANUL_H - 4 - t * 12)); b.globalAlpha = 1; } }
            }
          } });
          if (tagM) { tagM.style.display = ""; tagM.style.left = `${((mx - MANUL_W / 2) / W) * 100}%`; tagM.style.top = `${((my - MANUL_H) / H) * 100}%`; tagM.style.width = `${(MANUL_W / W) * 100}%`; tagM.style.height = `${(MANUL_H / H) * 100}%`; }
        } else if (tagM) tagM.style.display = "none";
      }
      for (const l of LAMPS) items.push({ y: l.y, draw: () => b.drawImage(lamp, l.x - 5, l.y - 28) });
      if (xmas) {
        // 크리스마스 달: 분수 자리에 커다란 트리가 서고, 가로등까지 전구 줄이 이어진다
        const base = { x: PLAZA.x, y: PLAZA.y + 26 };
        items.push({ y: base.y, draw: () => { shadow(base.x, base.y, 24); b.drawImage(xtree[Math.floor(tick / 8) % 4], base.x - TREE_BASE.x, base.y - TREE_BASE.y); } });
        items.push({ y: base.y + 0.5, draw: () => drawLightStrings(b, tick, base, LAMPS, phase !== "day") });
      } else if (ny) {
        // 새해맞이 주간: 분수 자리에 거대 스노우볼. 누르면 흔들리며 눈이 휘몰아친다
        const base = { x: PLAZA.x, y: PLAZA.y + 24 };
        items.push({ y: base.y, draw: () => {
          const el = performance.now() - ballAt.current, shaking = el < 1600, f = Math.floor(tick / (shaking ? 2 : 7)) % 4, dark = night || phase === "dusk";
          const dx = shaking ? Math.round(Math.sin(el / 45) * 2 * (1 - el / 1600)) : 0;
          shadow(base.x, base.y, 24);
          b.drawImage(sp(`sball${f}${dark}`, () => snowballGrid(f, dark)), base.x - SNOWBALL_BASE.x + dx, base.y - SNOWBALL_BASE.y);
          if (performance.now() - ballMsg.current.at < 3000 && ballMsg.current.text) {
            b.save(); b.textAlign = "center"; b.textBaseline = "middle"; b.font = `9px ${monFont ? "Galmuri11, sans-serif" : "sans-serif"}`; b.lineWidth = 3; b.lineJoin = "round";
            b.strokeStyle = "#3a2a33"; b.strokeText(ballMsg.current.text, base.x, base.y - SNOWBALL_H - 2); b.fillStyle = "#ffe27a"; b.fillText(ballMsg.current.text, base.x, base.y - SNOWBALL_H - 2); b.restore();
          }
        } });
      } else items.push({ y: PLAZA.y + 6, draw: () => b.drawImage(fountain[slow % 4], PLAZA.x - 19, PLAZA.y - 24) });
      items.push({ y: PLAZA.y + 30, draw: () => b.drawImage(bench, PLAZA.x - 44, PLAZA.y + 18) });
      items.push({ y: PLAZA.y + 30, draw: () => b.drawImage(bench, PLAZA.x + 20, PLAZA.y + 18) });
      items.push({ y: BOARD.y, draw: () => { shadow(BOARD.x, BOARD.y, 14); b.drawImage(board, BOARD.x - 17, BOARD.y - 33); } });
      items.push({
        y: ORB_POS.y,
        draw: () => {
          shadow(ORB_POS.x, ORB_POS.y, 8);
          b.drawImage(sp("orb-ped", () => orbPedestalGrid()), ORB_POS.x - ORB_W / 2, ORB_POS.y - 12);
          const float = Math.round(Math.sin(tick * 0.09) * 1.5);
          b.drawImage(sp("orb-sphere", () => orbSphereGrid()), ORB_POS.x - 8, ORB_POS.y - ORB_H + float);
          // 구슬 둘레를 도는 작은 별빛
          for (let i = 0; i < 4; i++) {
            const a = tick * 0.05 + (i * Math.PI) / 2, tw = (slow + i) % 3;
            if (tw === 0) continue;
            b.fillStyle = tw === 1 ? "#fff6b0" : "#ffffff";
            b.fillRect(Math.round(ORB_POS.x + Math.cos(a) * 12), Math.round(ORB_POS.y - ORB_H / 2 - 2 + float + Math.sin(a) * 6), 1, 1);
          }
        },
      });
      {
        // 비석: 서 있다가, 부서지면 먼지로 흩어져 사라진다
        const mon = monRef.current;
        if (mon && monSrc) {
          const age = mon.broken_at ? Date.now() - new Date(mon.broken_at).getTime() : -1;
          const t = age < 0 ? -1 : age / 2800;
          if (t < 1) {
            items.push({
              y: MON_POS.y,
              draw: () => {
                if (t < 0.5) shadow(MON_POS.x, MON_POS.y, 12);
                if (t < 0) b.drawImage(monSrc, MON_POS.x - Math.floor(MON_W / 2), MON_POS.y - MON_H + 1);
                else drawMonumentBreak(b, monSrc, MON_POS.x - Math.floor(MON_W / 2), MON_POS.y - MON_H + 1, t);
              },
            });
          }
        }
      }
      if (newRef.current > 0) {
        // 게시판 위에서 반짝이는 N (노란 테두리)
        items.push({
          y: BOARD.y + 1,
          draw: () => {
            const nx = BOARD.x + 12, ny = BOARD.y - 38 + (Math.round(Math.sin(tick * 0.18) * 1.5));
            b.drawImage(sp("newmark", () => newMarkGrid()), nx - 5, ny - 6);
            // 노란 별빛이 N 둘레에서 번갈아 반짝인다
            const star = (x: number, y: number, big: boolean) => {
              b.fillStyle = "#fff6b0"; b.fillRect(x, y, 1, 1);
              if (big) { b.fillRect(x - 1, y, 1, 1); b.fillRect(x + 1, y, 1, 1); b.fillRect(x, y - 1, 1, 1); b.fillRect(x, y + 1, 1, 1); }
            };
            const ph = Math.floor(tick / 5) % 4;
            if (ph !== 1) star(nx - 8, ny - 6, ph === 0);
            if (ph !== 2) star(nx + 8, ny - 4, ph === 3);
            if (ph !== 3) star(nx + 7, ny + 7, ph === 1);
            if (ph !== 0) star(nx - 7, ny + 6, ph === 2);
          },
        });
      }
      if (truck) {
        const tx = TRUCK_POS.x - TRUCK_W / 2, ty = TRUCK_POS.y - TRUCK_H + 3;
        items.push({
          y: TRUCK_POS.y,
          draw: () => {
            shadow(TRUCK_POS.x, TRUCK_POS.y, 22);
            b.drawImage(sp(`truck-${truck}`, () => truckGrid(truck)), tx, ty);
            // 창문에서 올라오는 김
            for (let i = 0; i < 3; i++) {
              const p = (tick * 0.014 + i / 3) % 1;
              b.globalAlpha = 0.9 * (1 - p);
              b.fillStyle = "#ffffff";
              const size = 2 + Math.round(p * 2);
              b.fillRect(Math.round(tx + TRUCK_WINDOW.x + (i - 1) * 5 + Math.sin(p * 6 + i) * 2), Math.round(ty + TRUCK_WINDOW.y - 2 - p * 14), size, size);
            }
            b.globalAlpha = 1;
            // 야식 트럭은 차양 끝에 알전구가 번갈아 반짝인다
            if (truck === "night") for (let x = 5; x < 30; x += 4) {
              b.fillStyle = (slow + x) % 2 ? "#ffe34a" : "#ff9fb6";
              b.fillRect(tx + x + 1, ty + TRUCK_AWNING_Y + 1, 2, 2);
            }
          },
        });
      }
      if (isNewYearDay(nowMs())) {
        // 새해 첫날: 요리사 모자를 쓴 너구리가 광장에서 떡국을 휘젓는다(눌러서 한 그릇 받기)
        items.push({ y: NY_RACCOON.y, draw: () => {
          shadow(NY_RACCOON.x, NY_RACCOON.y, 16);
          const bob = slow % 3 === 0 ? 1 : 0, rx = NY_RACCOON.x - 22, ry = NY_RACCOON.y - 27 - bob;
          b.drawImage(sp("raccoon", () => raccoonGrid()), rx, ry);
          b.drawImage(sp("nypot", () => potGrid()), NY_RACCOON.x - 2, NY_RACCOON.y - POT_H + 3);
          b.drawImage(sp("ladle", () => ladleGrid()), rx + 13 + Math.round(Math.sin(tick * 0.28) * 2), ry + 7 + Math.round(Math.cos(tick * 0.28)));
          for (let i = 0; i < 3; i++) {                       // 솥에서 김이 올라온다
            const p = (tick * 0.014 + i / 3) % 1;
            b.globalAlpha = 0.9 * (1 - p); b.fillStyle = "#ffffff";
            const size = 2 + Math.round(p * 2);
            b.fillRect(Math.round(NY_RACCOON.x + 7 + (i - 1) * 5 + Math.sin(p * 6 + i) * 2), Math.round(NY_RACCOON.y - POT_H - p * 16), size, size);
          }
          b.globalAlpha = 1;
          b.save(); b.textAlign = "center"; b.textBaseline = "middle"; b.font = `9px ${monFont ? "Galmuri11, sans-serif" : "sans-serif"}`; b.lineWidth = 3; b.lineJoin = "round";
          b.strokeStyle = "#3a2a33"; b.strokeText("떡국 나눠 줘요!", NY_RACCOON.x, NY_RACCOON.y - 36); b.fillStyle = "#ffe27a"; b.fillText("떡국 나눠 줘요!", NY_RACCOON.x, NY_RACCOON.y - 36); b.restore();
        } });
      }
      if (truck) {
        // 요리사 모자를 쓴 너구리가 국자를 휘젓는다
        items.push({
          y: RACCOON_POS.y,
          draw: () => {
            shadow(RACCOON_POS.x, RACCOON_POS.y, 7);
            const bob = slow % 3 === 0 ? 1 : 0;
            const rx = RACCOON_POS.x - 11, ry = RACCOON_POS.y - 27 - bob;
            b.drawImage(sp("raccoon", () => raccoonGrid()), rx, ry);
            b.drawImage(sp("ladle", () => ladleGrid()), rx + 13 + Math.round(Math.sin(tick * 0.28) * 2), ry + 7 + Math.round(Math.cos(tick * 0.28)));
          },
        });
      }
      const libLit = night || residents.some((r) => r.shown === "library");
      const bich = libraryStyle === "bicheondang";
      const castle = libraryStyle === "castle" || (xmas && libraryStyle === "classic");   // 마법의 성: 마을 장이 고르거나, 크리스마스 기간엔 기본 도서관 대신
      items.push({ y: LIBRARY.y, draw: () => { const img = sp(`lib${libLit}${libraryStyle}${castle}${capped}`, () => { const g0 = castle ? castleGrid(libLit) : libraryGrid(libLit, libraryStyle as LibraryStyle); return capped ? snowCap(g0, castle ? 0.6 : 0.4, false) : g0; }); const dx = LIBRARY.x - (castle ? CASTLE_W : bich ? BICHEON_W : LIB_W) / 2, dy = LIBRARY.y - (castle ? CASTLE_H : bich ? BICHEON_H : LIB_H) + 2; if (castle) b.drawImage(img, dx, dy, img.width * CASTLE_DRAW, img.height * CASTLE_DRAW); else b.drawImage(img, dx, dy); } });

      if (eve) for (const c of CANDLES) items.push({ y: 400, draw: () => drawCandle(b, candleImg, c, tick) });
      if (eve && !reduced) items.push({ y: 401, draw: () => drawOwl(b, tick, W) });
      if (snow > 0 && !reduced) items.push({ y: 402, draw: () => drawSnowfall(b, tick, W, H, night, snow as 1 | 2 | 3) });
      for (const h of houses) {
        const pos = HOUSE_POS[h.slot], r = bySlot.get(h.slot);
        const lit = Boolean(r?.online), empty = !h.owner_id, mine = h.owner_id === data.current.myId;
        const meta = HOUSE_META[houseTypeOf(h.style)];
        const c = sp(`h${houseTypeOf(h.style)}${lit}${empty}${mine}`, () => capped ? snowCap(houseGrid(h.style, { lit, empty, mine })) : houseGrid(h.style, { lit, empty, mine }));
        items.push({
          y: pos.y,
          draw: () => {
            shadow(pos.x, pos.y, 26);
            b.drawImage(c, pos.x - 27, pos.y - HOUSE_H + 2);
            const born = sparkRef.current.get(h.slot);
            if (born !== undefined) {
              // 새 글이 있는 집: 지붕에 작은 새가 날아와 앉는다. 가끔 콕콕 쪼고, 꼬리를 까딱이고, 폴짝 뛴다.
              if (born < 0) sparkRef.current.set(h.slot, tick);
              const age = born < 0 ? 0 : tick - born, kind = BIRD_KINDS[h.slot % 4], pch = meta.perch;
              const px0 = pos.x - 27 + pch.x - 7, py0 = pos.y - HOUSE_H + 2 + pch.y - 10;
              if (age < 60) {
                const u = age / 60, e = 1 - (1 - u) * (1 - u);                        // 위쪽에서 포물선을 그리며 내려앉는다
                b.drawImage(sp(`bird${kind}3`, () => birdGrid(kind, 3)), Math.round(px0 + (1 - e) * 46), Math.round(py0 - (1 - e) * 40 + Math.sin(u * Math.PI) * -4));
              } else {
                const ph = Math.floor(tick / 10 + h.slot * 3) % 14, pose = ph === 2 || ph === 8 ? 1 : ph === 5 || ph === 11 ? 2 : 0;
                b.globalAlpha = 0.22; b.fillStyle = "#3a2a33"; b.fillRect(px0 + 3, py0 + 11, 8, 1); b.globalAlpha = 1;
                b.drawImage(sp(`bird${kind}${pose}`, () => birdGrid(kind, pose as 0 | 1 | 2)), px0, py0 - (ph === 6 ? 1 : 0));
              }
            }
            const inside = r && r.shown === "focus" && !walkers.current.get(r.user_id)?.visible;
            if (inside) {
              // 창문 너머로 보이는 집중 중인 주민
              const av = sp(`a${JSON.stringify(r.profile.avatar)}0s`, () => avatarGrid(r.profile.avatar, 0, true));
              const wx = pos.x - 27 + meta.window.x, wy = pos.y - 62 + meta.window.y;
              b.save();
              b.beginPath();
              b.rect(wx, wy, 10, 10);
              b.clip();
              b.drawImage(av, wx - 7, wy - 1 + (slow % 4 === 0 ? 1 : 0));
              b.restore();
              b.drawImage(sp("bfocus", () => bubbleGrid("focus")), pos.x - 27 + meta.bubble.x, pos.y - 62 + meta.bubble.y - (slow % 2));
            }
            if (lit && meta.smoke) {
              for (let i = 0; i < 3; i++) {
                const p = ((tick * 0.012 + i / 3) % 1);
                b.globalAlpha = 0.85 * (1 - p);
                b.fillStyle = "#ffffff";
                const size = 2 + Math.round(p * 2);
                b.fillRect(Math.round(pos.x - 27 + meta.smoke.x + Math.sin(p * 5 + i) * 2 + p * 3), Math.round(pos.y - 62 + meta.smoke.y - p * 16), size, size);
              }
              b.globalAlpha = 1;
            }
          },
        });
        const desk = DESK_POS[h.slot];
        const seatedHere = r?.shown === "open" && !walkers.current.get(r.user_id)?.moving;
        items.push({ y: desk.y - 6, draw: () => b.drawImage(sp(`chair${empty}`, () => chairGrid(empty)), desk.x - 6, desk.y - 19) });
        items.push({ y: desk.y + 0.5, draw: () => { shadow(desk.x, desk.y + 1, 12); b.drawImage(sp(`desk${seatedHere}${empty}`, () => deskGrid(Boolean(seatedHere), empty)), desk.x - 14, desk.y - 14); } });
      }

      for (const r of residents) {
        const w = walkers.current.get(r.user_id)!;
        const tag = tagRefs.current.get(r.user_id);
        if (tag) {
          tag.style.display = w.visible ? "" : "none";
          tag.style.left = `${(w.x / W) * 100}%`;
          tag.style.top = `${((w.y - AV_H) / H) * 100}%`;
        }
        if (!w.visible) continue;
        // 연못가에 서 있으면 저절로 쪼그려 앉아 낚싯대를 드리운다
        const fishing = !w.moving && r.shown !== "open" && ((w.x - POND.x) / (POND.rx + 3)) ** 2 + ((w.y - POND.y) / (POND.ry + 3)) ** 2 < 2.2;
        if (fishing) {
          w.left = POND.x < w.x;
          const since = fishSince.current.get(r.user_id) ?? performance.now();
          fishSince.current.set(r.user_id, since);
          if (r.user_id === data.current.myId && !fishDone.current && performance.now() - since > 2500) {   // 앉아 있는 동안엔 한 번만 센다
            fishDone.current = true;
            { const got = sitAtPond(); if (got) { ghostCatch.current = got === "ghost"; fishMsg.current = performance.now(); } }
          }
        } else { fishSince.current.delete(r.user_id); if (r.user_id === data.current.myId) fishDone.current = false; }
        const seated = (r.shown === "open" && !w.moving) || fishing;
        const f = w.moving ? ((Math.floor(tick / 4) % 2) + 1) as 1 | 2 : 0;
        // 간식을 먹는 중(먹고 한 시간): 손에 들고 있다가 가끔 입으로 들어 올려 한 입 먹는다
        const eatK = r.status.snack_kind && r.status.snack_until && Date.parse(r.status.snack_until) > Date.now() ? r.status.snack_kind : null;
        const eatUp = Boolean(eatK) && !w.moving && Math.floor((tick + r.slot * 17) / 22) % 3 === 1;
        const dead = r.user_id === data.current.myId && ghostCatch.current && performance.now() - fishMsg.current < 3000, avProf = dead ? { ...r.profile.avatar, eyes: "dead" } : r.profile.avatar;   // 물귀신에 놀라 눈이 x.x
        const av = sp(`a${JSON.stringify(avProf)}${f}${seated ? "s" : ""}${eatK ? `e${eatK}${eatUp ? "u" : "d"}` : ""}`, () => avatarGrid(avProf, f, seated, eatK ? { kind: eatK, up: eatUp } : undefined));
        const pa = partyRef.current, dancing = Boolean(pa && pa.members.includes(r.user_id) && !w.moving && (performance.now() - pa.start) / 1000 > 3);
        const bob = dancing ? -Math.round(Math.abs(Math.sin(tick * 0.28 + r.slot)) * 6) : !w.moving && (slow + r.slot) % 4 === 0 ? 1 : 0;
        items.push({
          y: w.y,
          draw: () => {
            const x = Math.round(w.x), y = Math.round(w.y);
            if (!seated || fishing) shadow(x, y, 6);
            const dy = fishing ? 4 : 0;   // 다리 없는 앉은 그림을 아래로 내려 쪼그린 모습으로
            if (w.left) {
              b.save();
              b.translate(x * 2, 0);
              b.scale(-1, 1);
              b.drawImage(av, x - AV_CX, y - AV_H + 1 + bob + dy);
              b.restore();
            } else b.drawImage(av, x - AV_CX, y - AV_H + 1 + bob + dy);
            if (fishing) {
              // 낚싯대: 손에서 물 쪽으로 뻗고, 줄이 늘어져 찌가 떠 있다
              const dir = w.left ? -1 : 1, hx = x + dir * 5, hy = y - 9, tx = hx + dir * 13, ty = hy - 9, wx = tx + dir * 1, wy = y + 1;
              b.fillStyle = "#8a5a3a";
              for (let i = 0; i <= 13; i++) b.fillRect(hx + dir * i, Math.round(hy - (i * 9) / 13), 1, 1);
              b.fillStyle = "#e8e0d0"; b.fillRect(wx, ty + 1, 1, wy - ty - 1);
              const bobY = wy + (Math.floor(tick / 18) % 3 === 0 ? 1 : 0);
              b.fillStyle = "#e0605a"; b.fillRect(wx - 1, bobY, 2, 2); b.fillStyle = "#ffffff"; b.fillRect(wx - 1, bobY, 2, 1);
              if (r.user_id === data.current.myId) {
                const e = performance.now() - fishMsg.current, got = e < 2800 && !ghostCatch.current, n = fishCount();
                const hx0 = x, hy0 = y - AV_H - 7;
                if (ghostCatch.current && e < 3000) {                  // 물귀신: 물에서 쑥 올라와 둥둥 떠 있다가 사라진다
                  const up = Math.min(1, e / 600), fade = e > 2300 ? Math.max(0, 1 - (e - 2300) / 700) : 1;
                  b.save(); b.globalAlpha = fade * 0.9;
                  b.drawImage(sp(`ghost${Math.floor(e / 200) % 2}`, () => ghostGrid((Math.floor(e / 200) % 2) as 0 | 1)), Math.round(wx - 7 + Math.sin(e / 260) * 2), Math.round(wy + 2 - up * 22 + Math.sin(e / 300) * 2));
                  b.restore();
                  b.save(); b.textAlign = "center"; b.textBaseline = "middle"; b.font = `9px ${monFont ? "Galmuri11, sans-serif" : "sans-serif"}`; b.lineWidth = 3; b.lineJoin = "round";
                  b.strokeStyle = "#3a2a33"; b.strokeText("으악! 물귀신!", x, hy0); b.fillStyle = "#c9e4ff"; b.fillText("으악! 물귀신!", x, hy0); b.restore();
                } else if (got && e < 700) {                              // 찌 쪽 물에서 튀어 올라 머리 위로 포물선을 그린다
                  const u = e / 700;
                  b.drawImage(sp(`fish${Math.floor(e / 90) % 2}`, () => fishGrid((Math.floor(e / 90) % 2) as 0 | 1)), Math.round(wx + (hx0 - wx) * u - 6), Math.round(wy + (hy0 - wy) * u - Math.sin(Math.PI * u) * 16 - 3));
                } else {
                  const hop = got ? -Math.abs(Math.sin(e / 95)) * 3 : 0, fr = got ? (Math.floor(e / 100) % 2) as 0 | 1 : 0;
                  b.drawImage(sp(`fish${fr}`, () => fishGrid(fr)), Math.round(hx0 - 12), Math.round(hy0 - 3 + hop));
                  b.save(); b.textAlign = "left"; b.textBaseline = "middle"; b.font = `9px ${monFont ? "Galmuri11, sans-serif" : "sans-serif"}`; b.lineWidth = 3; b.lineJoin = "round";
                  b.strokeStyle = "#3a2a33"; b.strokeText(`×${n}`, hx0 + 1, hy0); b.fillStyle = got ? "#ffe27a" : "#ffffff"; b.fillText(`×${n}`, hx0 + 1, hy0); b.restore();
                  if (got) { b.fillStyle = "#fff6b0"; for (let i = 0; i < 4; i++) b.fillRect(hx0 - 14 + ((i * 9 + Math.floor(e / 60) * 3) % 28), hy0 - 8 + ((i * 5 + Math.floor(e / 80)) % 6), 1, 1); }
                }
              }
            }
            if (!w.moving && !r.say && !fishing) b.drawImage(sp(`b${r.shown}`, () => bubbleGrid(r.shown)), x - 6, y - AV_H - 13 - ((slow + r.slot) % 2));
            if (eatUp) {
              // 한 입 먹는 순간: 입가에 작은 별빛이 반짝인다
              const ex = x + 3, ey = y - AV_H + 11;
              b.fillStyle = "#fff6b0"; b.fillRect(ex, ey, 1, 1); b.fillRect(ex + 3, ey - 2, 1, 1);
              b.fillStyle = "#ffffff"; b.fillRect(ex + 1, ey + 1, 1, 1);
            }
          },
        });
      }
      items.sort((a, c) => a.y - c.y);
      for (const it of items) it.draw();
      // ── 던지기: 보낸 사람에게서 받은 사람에게 날아가 별이 튄다 ──
      const f = fxRef.current;
      if (f) {
        const el = (performance.now() - f.start) / 1000;
        const a = walkers.current.get(f.from), t = walkers.current.get(f.to);
        if (!a || !t || el > 1.5) fxRef.current = null;
        else {
          const sx = a.x, sy = a.y - AV_H / 2, tx = t.x, ty = t.y - AV_H / 2;
          if (el < 0.7) {
            const u = el / 0.7, x = sx + (tx - sx) * u, y = sy + (ty - sy) * u - Math.sin(Math.PI * u) * 22;
            const spr = sp(`fx-${f.kind}`, () => fxGrid(f.kind) ?? fxGrid("thesis")!);
            const spin = Math.floor(el * 14) % 4;
            b.save();
            b.translate(Math.round(x), Math.round(y));
            b.rotate((spin * Math.PI) / 2);
            b.drawImage(spr, -Math.floor(spr.width / 2), -Math.floor(spr.height / 2));
            b.restore();
          } else {
            const u = (el - 0.7) / 0.8, star = sp("fx-star", () => fxGrid("star")!);
            for (let i = 0; i < 6; i++) {
              const ang = (i / 6) * Math.PI * 2 + 0.4, r = 4 + u * 16;
              b.globalAlpha = Math.max(0, 1 - u);
              b.drawImage(star, Math.round(tx + Math.cos(ang) * r - 2), Math.round(ty + Math.sin(ang) * r - 2));
            }
            b.globalAlpha = 1;
          }
        }
      }

      // ── 시간대 색조와 불빛 ──
      const tint = TINT[phase];
      if (tint) {
        b.globalCompositeOperation = "multiply";
        b.fillStyle = tint;
        b.fillRect(0, 0, W, H);
        if (night || phase === "dusk") {
          b.globalCompositeOperation = "lighter";
          const glow = (x: number, y: number, rad: number, a: number) => {
            const gr = b.createRadialGradient(x, y, 1, x, y, rad);
            gr.addColorStop(0, `rgb(255 214 120 / ${a})`);
            gr.addColorStop(1, "rgb(255 214 120 / 0)");
            b.fillStyle = gr;
            b.fillRect(x - rad, y - rad, rad * 2, rad * 2);
          };
          const a = night ? 0.5 : 0.22;
          for (const l of LAMPS) glow(l.x, l.y - 23, 26, a);
          if (eve) for (const c of CANDLES) candleGlow(b, c, tick, night ? 0.5 : 0.16);
          if (xmas) { treeAura(b, { x: PLAZA.x, y: PLAZA.y + 26 }, tick, night); drawLibraryXmas(b, LIBRARY, tick, night, "glow"); }
          if (truck) glow(TRUCK_POS.x - 9, TRUCK_POS.y - 17, 26, a + 0.15);
          for (const h of houses) if (bySlot.get(h.slot)?.online) { const m = HOUSE_META[houseTypeOf(h.style)]; glow(HOUSE_POS[h.slot].x - 27 + m.window.x + 5, HOUSE_POS[h.slot].y - 62 + m.window.y + 5, 20, a); }
          if (libLit) { glow(LIBRARY.x - 27, LIBRARY.y - 30, 18, a); glow(LIBRARY.x + 27, LIBRARY.y - 30, 18, a); }
          if (night) for (let i = 0; i < 10; i++) {
            if ((slow + i * 3) % 7 < 3) continue;
            b.fillStyle = "rgb(255 246 160 / 0.9)";
            b.fillRect((i * 97 + 40 + Math.round(Math.sin(tick * 0.02 + i) * 4)) % W, (i * 53 + 70 + Math.round(Math.cos(tick * 0.017 + i) * 3)) % H, 1, 1);
          }
        }
        b.globalCompositeOperation = "source-over";
      }
      if (xmas && !night && phase !== "dusk") treeAura(b, { x: PLAZA.x, y: PLAZA.y + 26 }, tick, false);

      {
        // 책걸이: 색종이가 쏟아지고 별이 터진다
        const pa = partyRef.current;
        if (pa) {
          const el = (performance.now() - pa.start) / 1000;
          if (el > 3 && el < 21) {
            const cols = ["#ff5a5a", "#ffd23f", "#6adf7a", "#5ab0ff", "#ff8ac2", "#ffffff"];
            for (let i = 0; i < 90; i++) {
              const sp0 = 28 + (i * 7) % 22, x = PLAZA.x - 110 + ((i * 53) % 220) + Math.round(Math.sin(el * 2 + i) * 5);
              const y = ((el * sp0 + i * 23) % (H + 20)) - 10;
              b.fillStyle = cols[i % cols.length];
              b.fillRect(Math.round(x), Math.round(y), 2, i % 3 === 0 ? 3 : 2);
            }
            const star = sp("fx-star", () => fxGrid("star")!);
            pa.members.forEach((id, k) => {
              const w = walkers.current.get(id);
              if (!w || !w.visible || w.moving) return;
              const u = ((el * 1.4 + k * 0.37) % 1), ang = k * 1.7;
              b.globalAlpha = Math.max(0, 1 - u);
              for (let j = 0; j < 3; j++) b.drawImage(star, Math.round(w.x + Math.cos(ang + j * 2.1) * (6 + u * 14) - 2), Math.round(w.y - AV_H - 2 - u * 10 + Math.sin(ang + j * 2.1) * 6));
              b.globalAlpha = 1;
            });
            // 폴짝 뛰며 책을 공중으로 던진다
            pa.members.forEach((id, k) => {
              const w = walkers.current.get(id);
              if (!w || !w.visible || w.moving) return;
              for (let n = 0; n < 2; n++) {
                const cyc = el * 0.8 + k * 0.29 + n * 0.5, u = cyc % 1, idx = Math.floor(cyc) + k + n * 3;
                const bx = w.x + (n ? 7 : -7) + Math.sin(idx) * 4 * u, by = w.y - AV_H * 0.55 - Math.sin(Math.PI * u) * 36;
                const bk = sp(`book${idx % BOOK_COLORS.length}`, () => flyingBookGrid(BOOK_COLORS[idx % BOOK_COLORS.length]));
                b.save(); b.translate(Math.round(bx), Math.round(by)); b.rotate(u * Math.PI * 4 * (n ? 1 : -1));
                b.drawImage(bk, -4, -3); b.restore();
              }
            });
          }
          // 현수막 대신 글씨만: 통통 튀는 "책걸이!"와 목표 이름
          if (el > 1.5 && el < 21) {
            const pop = Math.min(1, (el - 1.5) / 0.5), bounce = Math.round(Math.sin(tick * 0.25) * 2), ff = monFont ? "Galmuri11, sans-serif" : "sans-serif";
            b.save();
            b.textAlign = "center"; b.textBaseline = "middle"; b.lineJoin = "round";
            b.globalAlpha = pop;
            b.font = `${Math.round(22 * (0.6 + 0.4 * pop))}px ${ff}`;
            b.lineWidth = 4; b.strokeStyle = "#3a2a33"; b.strokeText("책걸이!", W / 2, 26 + bounce);
            b.fillStyle = Math.floor(tick / 6) % 2 ? "#ffe27a" : "#ffb3c8"; b.fillText("책걸이!", W / 2, 26 + bounce);
            b.font = `11px ${ff}`; b.lineWidth = 3;
            const label = pa.title.length > 24 ? `${pa.title.slice(0, 23)}…` : pa.title;
            b.strokeText(label, W / 2, 45); b.fillStyle = "#ffffff"; b.fillText(label, W / 2, 45);
            b.restore();
          }
        }
      }
      {
        // 졸업식·수상식: 두 가로등 사이에 플랜카드가 걸리고, 주인공은 메달(또는 학사모)과 꽃다발로 꾸민다
        const ce = ceremonyRef.current;
        if (ce) {
          const f11 = monFont ? "Galmuri11, sans-serif" : "sans-serif", f9 = monFont ? "Galmuri9, sans-serif" : "sans-serif", sway = Math.round(Math.sin(tick * 0.08) * 0.6);
          const x0 = LAMPS[0].x + 2, x1 = LAMPS[1].x - 2, yb = 112 + sway, bh = 26;
          b.fillStyle = "#3a2a33"; b.fillRect(x0, yb - 1, x1 - x0, 1);                                // 걸어 둔 줄
          b.fillStyle = "#3a2a33"; b.fillRect(x0 - 1, yb, x1 - x0 + 2, bh + 2);                       // 현수막 테두리
          b.fillStyle = "#fffaf0"; b.fillRect(x0, yb + 1, x1 - x0, bh);
          b.fillStyle = "#d9303a"; b.fillRect(x0, yb + 1, x1 - x0, 2); b.fillRect(x0, yb + bh - 1, x1 - x0, 2);   // 빨간 가장자리 띠
          for (let x = x0 + 4; x < x1 - 2; x += 8) { b.fillStyle = "#e8c24a"; b.fillRect(x, yb + 2, 2, 1); }
          b.save(); b.textAlign = "center"; b.textBaseline = "middle";
          b.fillStyle = "#c0222d"; b.font = `11px ${f11}`; b.fillText(ce.heading, Math.round((x0 + x1) / 2), yb + 10);
          b.fillStyle = "#3a2a33"; b.font = `9px ${f9}`; b.fillText(ce.sub, Math.round((x0 + x1) / 2), yb + 21);
          b.restore();
          for (const k of [x0 + 1, x1 - 2]) { b.fillStyle = "#e8c24a"; b.fillRect(k, yb - 1, 2, 3); }
          // 색종이
          const cols = ["#ff5a5a", "#ffd23f", "#6adf7a", "#5ab0ff", "#ff8ac2", "#ffffff"];
          for (let i = 0; i < 40; i++) {
            const x = x0 + ((i * 41) % (x1 - x0)) + Math.round(Math.sin(tick * 0.06 + i) * 3), y = 120 + ((tick * (0.5 + (i % 4) * 0.2) + i * 19) % 100);
            b.fillStyle = cols[i % cols.length]; b.fillRect(Math.round(x), Math.round(y), 2, i % 3 === 0 ? 3 : 2);
          }
          for (const id of ce.members) {
            const w = walkers.current.get(id);
            if (!w || !w.visible) continue;
            const hx = Math.round(w.x), hy = Math.round(w.y - AV_H);
            if (ce.kind === "graduation") {
              b.fillStyle = "#1d1d23"; b.fillRect(hx - 6, hy + 1, 12, 2); b.fillRect(hx - 4, hy + 3, 8, 2); b.fillStyle = "#e8c24a"; b.fillRect(hx + 5, hy + 3, 1, 4);   // 학사모와 술
            } else if (id === ce.guest) {
              b.fillStyle = "#e8c24a"; b.fillRect(hx - 2, hy + AV_H - 14, 5, 5); b.fillStyle = "#fff0a8"; b.fillRect(hx - 1, hy + AV_H - 13, 1, 1);                        // 금메달
              b.fillStyle = "#d9303a"; b.fillRect(hx - 1, hy + AV_H - 18, 1, 4); b.fillRect(hx + 1, hy + AV_H - 18, 1, 4);                                              // 리본
              b.fillStyle = "#3f8a4e"; b.fillRect(hx + 7, hy + AV_H - 10, 3, 5);                                                                                          // 꽃다발 줄기
              b.fillStyle = "#ff8fb4"; b.fillRect(hx + 6, hy + AV_H - 14, 2, 2); b.fillRect(hx + 9, hy + AV_H - 14, 2, 2); b.fillStyle = "#ffd65c"; b.fillRect(hx + 7, hy + AV_H - 16, 3, 2);
            }
          }
        }
      }
      {
        // 소원구슬의 은은한 보랏빛 번짐
        b.globalCompositeOperation = "lighter";
        const gx = ORB_POS.x, gy = ORB_POS.y - ORB_H / 2 - 1, gr = b.createRadialGradient(gx, gy, 1, gx, gy, 20);
        const ga = night ? 0.5 : 0.22 + 0.06 * Math.sin(tick * 0.07);
        gr.addColorStop(0, `rgb(170 150 255 / ${ga})`);
        gr.addColorStop(1, "rgb(170 150 255 / 0)");
        b.fillStyle = gr;
        b.fillRect(gx - 20, gy - 20, 40, 40);
        b.globalCompositeOperation = "source-over";
      }

      if (ny) {
        // 12/31 밤~1/1 새벽: 불꽃놀이, 카운트다운, 새해 인사
        const nm = nowMs(), fl = fireworkLevel(nm), cd = countdown(nm), gr = greeting(nm);
        if (fl !== 0 && !reduced) drawFireworks(b, nm, W, fl);
        const big = cd > 0 ? String(cd) : gr > 0 ? String(gr) : "";
        if (cd > 0 || gr > 0) {
          const bx = PLAZA.x, by = PLAZA.y - 46;
          b.save(); b.textAlign = "center"; b.textBaseline = "middle"; b.lineWidth = 4; b.lineJoin = "round";
          if (cd > 0) { b.font = `${22 + (cd <= 3 ? 8 : 0)}px ${monFont ? "Galmuri11, sans-serif" : "sans-serif"}`; b.strokeStyle = "#3a2a33"; b.strokeText(big, bx, by); b.fillStyle = "#ffe27a"; b.fillText(big, bx, by); }
          else {
            b.font = `14px ${monFont ? "Galmuri11, sans-serif" : "sans-serif"}`; b.strokeStyle = "#3a2a33"; b.strokeText(`${gr} 새해 복 많이 받으세요!`, bx, by); b.fillStyle = "#ffe27a"; b.fillText(`${gr} 새해 복 많이 받으세요!`, bx, by);
          }
          b.restore();
        }
      }
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = buf.width > canvas.width;   // 5배 그림판을 작게 줄일 때만 부드럽게
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(buf, 0, 0, canvas.width, canvas.height);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [clock, truck, libraryStyle, monFont]);

  const bySlot = new Map(residents.map((r) => [r.slot, r]));
  const castleLib = libraryStyle === "castle" || (clock.xmas && libraryStyle === "classic");
  const libHit = castleLib ? pct(LIBRARY.x - CASTLE_W / 2, LIBRARY.y - CASTLE_H + 4, CASTLE_W, CASTLE_H - 4) : (libraryStyle === "bicheondang" ? pct(LIBRARY.x - BICHEON_W / 2, LIBRARY.y - BICHEON_H + 4, BICHEON_W, BICHEON_H - 4) : pct(LIBRARY.x - LIB_W / 2, LIBRARY.y - LIB_H + 4, LIB_W, LIB_H - 4));
  return (
    <div ref={wrapRef} className="scene relative w-full" style={{ aspectRatio: `${W} / ${H}` }} role="group" aria-label={`마을 지도 — ${SEASONS[clock.season].label}, ${PHASE_LABEL[clock.phase]}`}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden onClick={(e) => {
        if (!onWalk) return;
        const r = e.currentTarget.getBoundingClientRect();
        const p = nearestWalkable(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
        if (p) onWalk(p.x, p.y);
      }} />

      <button type="button" className="scene-hit" style={pct(PLAZA.x - PLAZA.rx, PLAZA.y - PLAZA.ry, PLAZA.rx * 2, PLAZA.ry * 2)} aria-label="마을 광장 — 눌러서 열기" onClick={() => onPlace("plaza")}>
      </button>
      {clock.ny && <button type="button" className="scene-hit" style={pct(PLAZA.x - 26, PLAZA.y + 24 - SNOWBALL_BASE.y, 52, SNOWBALL_H - 2)} aria-label="거대 스노우볼 — 눌러서 흔들어 보기" onClick={() => { ballAt.current = performance.now(); ballMsg.current = { at: performance.now(), text: newYearGift() ? "새해 선물! 생선 +1" : "" }; }} />}
      {isNewYearDay(nowMs()) && <button type="button" className="scene-hit" style={pct(NY_RACCOON.x - 24, NY_RACCOON.y - 36, 46, 38)} aria-label="떡국 너구리 — 눌러서 떡국 받기" onClick={() => onTteokguk?.()} />}
      <button type="button" className="scene-hit" style={libHit} aria-label="공동 도서관 — 눌러서 열기" onClick={() => onPlace("library")}>
      </button>

      <button type="button" className="scene-hit" style={pct(ORB_POS.x - 10, ORB_POS.y - ORB_H, 20, ORB_H + 1)} aria-label="소원구슬 — 눌러서 소원 빌기" onClick={() => onOrb?.()} />
      {truck && <button type="button" className="scene-hit" style={pct(TRUCK_POS.x - TRUCK_W / 2, TRUCK_POS.y - TRUCK_H + 3, TRUCK_W, TRUCK_H - 4)} aria-label={truck === "night" ? "새벽 야식 트럭 — 눌러서 메뉴 보기" : "아침 밥차 — 눌러서 메뉴 보기"} onClick={() => onTruck?.()} />}
      {monument && !monument.broken_at && canBreakMonument && <button type="button" className="scene-hit" style={pct(MON_POS.x - Math.floor(MON_W / 2), MON_POS.y - MON_H + 1, MON_W, MON_H - 2)} aria-label="비석" onClick={() => onBreakMonument?.()} />}
      <button type="button" className="scene-hit" style={pct(TREES[FISH_TREE][0] - 14, TREES[FISH_TREE][1] - TREE_H + 4, 28, TREE_H - 6)} aria-label="나무 — 눌러 보기" onClick={() => { treeAt.current = { at: performance.now(), got: treeFish() }; }} />
      <button ref={manulBtn} type="button" className="scene-hit" style={{ display: "none" }} aria-label="마눌고양이 — 한 번 눌러 쓰다듬기, 두 번 눌러 생선 주기" onClick={(e) => { petAt.current = performance.now(); if (e.detail >= 2) { if (takeFish()) { petFed.current = performance.now(); petSay.current = eatReaction(); } else { petFed.current = performance.now(); petSay.current = "생선이 없어요"; } } }} />
      <button ref={santaBtn} type="button" className="scene-hit" style={{ display: "none" }} aria-label="산타 할아버지 — 눌러서 선물 받기" onClick={() => onSanta?.()} />
      {boardNew > 0 && <span className="sr-only" role="status" aria-label={`게시판에 안 읽은 새 글 ${boardNew}개`}>게시판에 새 글이 있어요</span>}
      <button type="button" className="scene-hit" style={pct(BOARD.x - 17, BOARD.y - 33, 34, 34)} aria-label="마을 게시판 — 눌러서 소식 보기" onClick={() => onPlace("board")} />

      {houses.map((h) => {
        const r = bySlot.get(h.slot);
        const d = DESK_POS[h.slot];
        const label = !r ? `${h.slot + 1}번 연구실 앞 책상 — 비어 있음` : r.user_id === myId ? "내 책상 — 눌러서 밖에서 공부하기" : `${r.profile.display_name}의 책상 — 눌러서 프로필 보기`;
        return <button key={`desk-${h.slot}`} type="button" className="scene-hit" style={pct(d.x - 14, d.y - 20, 28, 22)} aria-label={label} disabled={!r} onClick={() => onDesk(h.slot)} />;
      })}

      {houses.map((h) => {
        const r = bySlot.get(h.slot) ?? null;
        const mine = h.owner_id === myId;
        const label = !r ? `${h.slot + 1}번 연구실 — 비어 있음` : mine ? "내 연구실 — 눌러서 들어가기" : `${labTitle(r.profile)} — ${STATUS_META[r.shown].label}. 눌러서 연구실 방문하기`;
        const pos = HOUSE_POS[h.slot];
        return (
          <button key={h.slot} type="button" className="scene-hit" style={pct(pos.x - 27, pos.y - HOUSE_H + 6, 54, HOUSE_H - 4)} aria-label={label} disabled={!r} onClick={() => onHouse(h.slot)}>
          </button>
        );
      })}

      {houses.map((h) => {
        const r = bySlot.get(h.slot);
        if (!r) return null;
        const sx = HOUSE_POS[h.slot].x - 20, sy = HOUSE_POS[h.slot].y + 12;
        return (
          <span key={`sign-${h.slot}`} className="scene-sign" aria-hidden style={{ left: `${(sx / W) * 100}%`, top: `${(sy / H) * 100}%` }}>
            <span className={`scene-sign-board ${r.user_id === myId ? "scene-sign-board-mine" : ""}`}>
              {r.profile.lab_name?.trim() ? (() => { const [l1, l2] = signLines(r.profile.lab_name); return <><span className="scene-sign-name">{l1}</span>{l2 && <span className="scene-sign-sub">{l2}</span>}</>; })() : <><span className="scene-sign-name">{r.profile.display_name}의</span><span className="scene-sign-sub">연구실</span></>}
            </span>
            <span className="scene-sign-post" />
          </span>
        );
      })}

      {residents.map((r) => (
        <button
          key={r.user_id}
          type="button"
          ref={(el) => {
            if (el) tagRefs.current.set(r.user_id, el);
            else tagRefs.current.delete(r.user_id);
          }}
          className="scene-hit scene-char"
          style={{ width: `${(20 / W) * 100}%`, height: `${(AV_H / H) * 100}%`, display: "none" }}
          aria-label={`${r.profile.display_name}${r.user_id === myId ? " (나)" : ""} — ${STATUS_META[r.shown].label}. 눌러서 프로필 보기`}
          onClick={() => onCharacter(r.user_id)}
        >
          {r.say && <span className={`scene-say ${r.user_id === myId ? "scene-say-mine" : ""}`}><span className="scene-say-text">{r.say}</span></span>}
          <span className={`scene-label scene-label-name ${r.user_id === myId ? "scene-label-mine" : ""}`} style={{ top: r.shown === "open" ? "128%" : "104%" }}>
            {r.profile.display_name}
          </span>
        </button>
      ))}
    </div>
  );
}
