"use client";
import { useState } from "react";
import { errorMessage, supabase } from "@/lib/supabase";
import { studyLevel, studyToday } from "@/hooks/useStudyDays";
import { Notice } from "./ui";

const LEVELS = ["#efe8d4", "#c4e6b4", "#6fc27a", "#2e8a4c"];
const clock = (sec: number) => { const m = Math.round(sec / 60); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; };
const exact = (sec: number) => { const h = Math.floor(sec / 3600), mi = Math.floor((sec % 3600) / 60), se = sec % 60; return [h ? `${h}시간` : "", mi || (h && !se) ? `${mi}분` : "", se || (!h && !mi) ? `${se}초` : ""].filter(Boolean).join(" "); };
const hm = (sec: number) => { const m = Math.round(sec / 60); return m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ""}` : `${m}분`; };

/** 공부 달력: 도서관에서 공부한 날마다 칸이 칠해지고, 오래 할수록 진해진다. 본인은 방문자에게 보일지 고른다 */
export default function StudyCalendar({ days, userId, mine, shared, name, onSharedChanged }: {
  days: Record<string, number>; userId: string; mine?: boolean; shared?: boolean; name?: string; onSharedChanged?: () => void;
}) {
  const today = studyToday();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [error, setError] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [y, m] = month.split("-").map(Number);
  const first = new Date(y, m - 1, 1).getDay(), count = new Date(y, m, 0).getDate();
  const cells: (string | null)[] = [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)];
  const move = (n: number) => { const d = new Date(y, m - 1 + n, 1); setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); };
  const studied = cells.filter((d): d is string => Boolean(d && (days[d] ?? 0) > 0));
  const total = studied.reduce((a, d) => a + days[d], 0);
  const toggle = async (on: boolean) => {
    const { error: err } = await supabase().from("profiles").update({ show_study_calendar: on }).eq("id", userId);
    if (err) return setError(errorMessage(err));
    setError(""); onSharedChanged?.();
  };
  return (
    <div className="max-w-sm space-y-2" aria-label={name ? `${name}님의 공부 달력` : "공부 달력"}>
      <div className="flex items-center justify-between">
        <button type="button" className="btn btn-sm" onClick={() => move(-1)} aria-label="이전 달">◀</button>
        <span className="font-display">{y}년 {m}월</span>
        <button type="button" className="btn btn-sm" disabled={month >= today.slice(0, 7)} onClick={() => move(1)} aria-label="다음 달">▶</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-ink-soft" aria-hidden>
        {["일", "월", "화", "수", "목", "금", "토"].map((w) => <span key={w}>{w}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (!d) return <span key={`e${i}`} />;
          const sec = days[d] ?? 0, lv = studyLevel(sec), future = d > today;
          return (
            <button key={d} type="button" disabled={future} onClick={() => setPicked(picked === d ? null : d)} aria-pressed={picked === d}
              aria-label={`${m}월 ${Number(d.slice(8))}일${sec > 0 ? ` ${exact(sec)} 공부` : ""}`}
              className={`flex h-12 flex-col items-center justify-center rounded-md border leading-tight ${d === today ? "ring-2 ring-[#e07a8a]" : ""} ${picked === d ? "outline outline-2 outline-[#3a2a33]" : ""} ${future ? "opacity-40" : ""}`}
              style={{ background: LEVELS[lv], borderColor: lv ? "#3a2a33" : "#e6dfc8", color: lv === 3 ? "#fff" : undefined }}>
              <span className="text-sm">{Number(d.slice(8))}</span>
              <span className="text-[10px] tabular-nums">{sec > 0 ? clock(sec) : "\u00a0"}</span>
            </button>
          );
        })}
      </div>
      <p className="min-h-6 text-sm" role="status">{picked ? `${Number(picked.slice(5, 7))}월 ${Number(picked.slice(8))}일 · ${(days[picked] ?? 0) > 0 ? exact(days[picked]) : "공부 기록 없음"}` : "날짜를 누르면 정확한 시간이 나와요. (칸 안의 숫자는 시간:분)"}</p>
      <p className="text-sm">{studied.length > 0 ? `이 달 ${studied.length}일 · 모두 ${hm(total)}` : "이 달에는 아직 공부 기록이 없어요."}</p>
      <p className="flex flex-wrap items-center gap-1 text-xs text-ink-soft" aria-hidden>
        적게 {LEVELS.map((c) => <span key={c} className="inline-block h-3 w-3 rounded-sm border border-[#3a2a33]" style={{ background: c }} />)} 많이
        <span className="ml-1">(2시간 · 4시간 기준)</span>
      </p>
      {mine && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(shared)} onChange={(e) => void toggle(e.target.checked)} /> 연구실을 찾아온 이웃에게도 보여 주기
        </label>
      )}
      {mine && <p className="text-xs text-ink-soft">도서관에서 시계를 재면 그날 합계가 여기에 쌓여요. 하루는 오전 6시에 바뀌고, 오늘 칸은 시계를 멈출 때 칠해져요.</p>}
      {error && <Notice kind="error">{error}</Notice>}
    </div>
  );
}
