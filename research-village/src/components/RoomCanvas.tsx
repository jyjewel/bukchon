"use client";
import { useEffect, useRef, useState } from "react";
import { eatReaction, fishCount, takeFish } from "@/lib/fish";
import { currentPhase } from "@/lib/time";
import type { BoardTab, Resident } from "@/lib/types";
import { normalizeLabStyle } from "@/lib/labStyle";
import { paint } from "@/pixel/core";
import { PORTAL_HOLE, ROOM_H, ROOM_W, roomGrid } from "@/pixel/room";

const PET_TALK = ["골골~", "좋아, 좋아!", "기분 좋다 ♥", "더 쓰다듬어 줘~"];

/** 달력 열쇠(날짜|날짜:초,…)를 다시 풀어 그림에 넘긴다 */
function parseCal(k: string) {
  const [today, rest] = k.split("|");
  return { today, days: Object.fromEntries((rest ? rest.split(",") : []).map((x) => { const [d, v] = x.split(":"); return [d, Number(v)]; })) };
}

function pos(x: number, y: number, w: number, h: number) {
  return { left: `${(x / ROOM_W) * 100}%`, top: `${(y / ROOM_H) * 100}%`, width: `${(w / ROOM_W) * 100}%`, height: `${(h / ROOM_H) * 100}%` };
}

/** 연구실 내부 도트 그림. 화이트보드·책장·포스트잇이 실제 데이터를 반영하고, 누르면 해당 탭으로 이동한다. */
export default function RoomCanvas({
  owner, inside, studying, boardCount, postitColors, shelf, favs = [], gifts = [], tips = 0, badges = [], calendar = null, onCalendar, bouquet = false, note, onPick, onDesk, onPortal, onOpen, onShelf,
}: {
  owner: Resident; inside: boolean; studying: boolean; boardCount: number; postitColors: string[]; shelf: string[]; favs?: { shelf: number; color: string }[]; gifts?: string[]; tips?: number; badges?: string[]; onShelf?: (k: "results" | "favs" | "badges") => void; calendar?: { days: Record<string, number>; today: string } | null; onCalendar?: () => void; bouquet?: boolean; note?: string; onPick?: (t: BoardTab) => void; onPortal?: () => void; onOpen?: () => void; onDesk?: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [petMsg, setPetMsg] = useState<string | null>(null);   // 반려동물에게 생선을 줬을 때(또는 없을 때) 잠깐 뜨는 말
  useEffect(() => { if (!petMsg) return; const t = setTimeout(() => setPetMsg(null), 1800); return () => clearTimeout(t); }, [petMsg]);
  const actRef = useRef<{ kind: "hop" | "shake" | "nod"; start: number } | null>(null);   // 생선 받은 동물의 동작
  const drawRef = useRef<() => void>(() => {});
  const [menu, setMenu] = useState(false);   // 동물을 누르면 뜨는 작은 메뉴(쓰다듬기 / 생선 주기)
  const playAct = () => {
    const kinds = ["hop", "shake", "nod"] as const;
    actRef.current = { kind: kinds[Math.floor(Math.random() * kinds.length)], start: performance.now() };
    const iv = setInterval(() => { drawRef.current(); if (!actRef.current || performance.now() - actRef.current.start > 1700) { actRef.current = null; clearInterval(iv); drawRef.current(); } }, 140);
  };
  const hasPet = normalizeLabStyle(owner.profile.lab_style).pet !== "none";
  const avatarKey = JSON.stringify(owner.profile.avatar);
  const pcKey = postitColors.join(","), shelfKey = shelf.join(","), giftKey = gifts.join(","), favKey = favs.map((f) => `${f.shelf}:${f.color}`).join(","), badgeKey = badges.slice(0, 5).join(","), calKey = calendar ? `${calendar.today}|${Object.entries(calendar.days).filter(([d]) => d.startsWith(calendar.today.slice(0, 7))).map(([d, v]) => `${d}:${v}`).join(",")}` : "";
  const styleKey = JSON.stringify(normalizeLabStyle(owner.profile.lab_style));
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    let frame = 0;
    const draw = () => {
      paint(ctx, roomGrid({
        slot: owner.slot, avatar: JSON.parse(avatarKey), inside, studying, phase: currentPhase(), frame,
        petAct: actRef.current ? { kind: actRef.current.kind, t: Math.floor((performance.now() - actRef.current.start) / 140) } : undefined,
        boardCount, postitColors: pcKey ? pcKey.split(",") : [], shelf: shelfKey ? shelfKey.split(",") : [], gifts: giftKey ? giftKey.split(",") : [], tips, badges: badgeKey ? badgeKey.split(",") : [], calendar: calKey ? parseCal(calKey) : null, bouquet, style: JSON.parse(styleKey), favs: favKey ? favKey.split(",").map((x) => { const [s, c] = x.split(":"); return { shelf: Number(s), color: c }; }) : [],
      }), 0, 0);
      frame++;
    };
    drawRef.current = draw;
    ctx.clearRect(0, 0, ROOM_W, ROOM_H);
    draw();
    const t = setInterval(draw, 700);
    return () => clearInterval(t);
  }, [owner.slot, avatarKey, inside, studying, boardCount, pcKey, shelfKey, giftKey, favKey, tips, styleKey, badgeKey, calKey, bouquet]);
  return (
    <div className="relative">
      <canvas ref={ref} width={ROOM_W} height={ROOM_H} className="pixelated block h-auto w-full" role="img" aria-label={`${owner.profile.display_name}의 연구실`} />
      {onOpen && <button type="button" className="scene-hit" style={pos(0, 0, ROOM_W, ROOM_H)} aria-label="연구실 꾸미기" onClick={onOpen} />}
      {onPick && (
        <>
          <button type="button" className="scene-hit" style={pos(52, 5, 48, 32)} aria-label="화이트보드 보기" onClick={() => onPick("whiteboard")} />
        </>
      )}
      {onShelf && (
        <>
          <button type="button" className="scene-hit" style={pos(103, 7, 32, 13)} aria-label="연구 성과 보기" onClick={() => onShelf("results")} />
          <button type="button" className="scene-hit" style={pos(103, 20, 32, 11)} aria-label="좋아하는 책 보기" onClick={() => onShelf("favs")} />
          <button type="button" className="scene-hit" style={pos(103, 31, 32, 11)} aria-label="참석 뱃지 보기" onClick={() => onShelf("badges")} />
          <button type="button" className="scene-hit" style={pos(103, 42, 32, 12)} aria-label="추천받은 책 보기" onClick={() => onShelf("results")} />
        </>
      )}
      {calendar && onCalendar && <button type="button" className="scene-hit" style={pos(50, 35, 11, 12)} aria-label="공부 달력 열기" onClick={onCalendar} />}
      {onDesk && <button type="button" className="scene-hit" style={pos(50, 40, 46, 14)} aria-label="책상에 건네기" onClick={onDesk} />}
      {onPortal && <button type="button" className="scene-hit" style={pos(PORTAL_HOLE.x - 8, PORTAL_HOLE.y - 9, 17, 12)} aria-label="포탈 — 눌러서 다른 연구실로 건너가기" onClick={onPortal} />}
      {hasPet && <button type="button" className="scene-hit" style={pos(96, 60, 32, 24)} aria-label="반려동물 — 눌러서 쓰다듬기·생선 주기" onClick={() => setMenu((m) => !m)} />}
      {hasPet && menu && (
        <div className="absolute z-10 flex gap-1" style={{ left: "52%", top: "58%" }}>
          <button type="button" className="btn btn-sm" onClick={() => { setMenu(false); setPetMsg(PET_TALK[Math.floor(Math.random() * PET_TALK.length)]); playAct(); }}>쓰다듬기</button>
          <button type="button" className="btn btn-sm" onClick={() => {
            setMenu(false);
            if (!takeFish()) { setPetMsg("생선이 없어요. 연못에서 낚시해 보세요"); return; }
            setPetMsg(`${eatReaction()} (남은 생선 ${fishCount()}마리)`);
            playAct();
          }}>생선 주기 ({fishCount()})</button>
        </div>
      )}
      {petMsg && <p className="scene-label" style={{ top: "52%", left: "50%", transform: "translateX(-50%)", whiteSpace: "nowrap", zIndex: 5 }}>{petMsg}</p>}
      {note && <p className="scene-label" style={{ top: "88%" }}>{note}</p>}
    </div>
  );
}
