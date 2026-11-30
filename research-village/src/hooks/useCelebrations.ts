"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Celebration } from "@/lib/types";

const COLS = "id, village_id, honoree_id, kind, title, message, starts_at, ends_at, keepsake_until";

/** 한 마을의 마을 경사(수상식·졸업식). 지금 열린 것과, 주인공 책상에 선물이 남아 있는 것을 불러온다 */
export function useVillageCelebrations(villageId: string | null) {
  const [list, setList] = useState<Celebration[]>([]);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!villageId) return;
    let alive = true;
    supabase().from("celebrations").select(COLS).eq("village_id", villageId).gt("keepsake_until", new Date().toISOString())
      .then(({ data }) => { if (alive) setList((data as Celebration[]) ?? []); });
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => { alive = false; clearInterval(t); };
  }, [villageId]);
  const active = list.find((c) => Date.parse(c.starts_at) <= now && now < Date.parse(c.ends_at)) ?? null;
  return { active, list };
}

/** 한 사람(주인공)의 연구실 책상에 놓인 꽃다발·축하 메시지: 행사가 시작된 뒤 일주일 동안 */
export function useKeepsake(honoreeId: string) {
  const [c, setC] = useState<Celebration | null>(null);
  useEffect(() => {
    let alive = true;
    const iso = new Date().toISOString();
    supabase().from("celebrations").select(COLS).eq("honoree_id", honoreeId).lte("starts_at", iso).gt("keepsake_until", iso).order("starts_at", { ascending: false }).limit(1)
      .then(({ data }) => { if (alive) setC(((data as Celebration[]) ?? [])[0] ?? null); });
    return () => { alive = false; };
  }, [honoreeId]);
  return c;
}
