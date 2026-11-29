"use client";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

/** 한 사람의 날짜별 공부 시간(초). 남의 것은 그 사람이 공개했을 때만 들어온다 */
export function useStudyDays(userId: string) {
  const [days, setDays] = useState<Record<string, number> | null>(null);
  const load = useCallback(async () => {
    const { data } = await supabase().from("study_days").select("day, seconds").eq("user_id", userId).order("day", { ascending: false }).limit(800);
    setDays(Object.fromEntries(((data as { day: string; seconds: number }[]) ?? []).map((r) => [r.day, r.seconds])));
  }, [userId]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 처음 한 번 불러온다
    void load();
  }, [load]);
  return { days, reload: load };
}

/** 공부한 시간 → 색 단계 0~3 (0 / 2시간 미만 / 2~4시간 / 4시간 이상) */
export const studyLevel = (sec: number) => (sec <= 0 ? 0 : sec < 7200 ? 1 : sec < 14400 ? 2 : 3);
/** 지금의 공부 하루(한국 시각 오전 6시 기준) */
export const studyToday = () => new Date(Date.now() - 6 * 3600e3 + 9 * 3600e3).toISOString().slice(0, 10);
