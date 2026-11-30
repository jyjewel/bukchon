"use client";
import { useCallback, useState } from "react";

/** 창 크기 단계(0 작게 · 1 보통 · 2 크게). 고른 단계는 이 기기에 기억한다 */
export function useSizeLevel(key: string, initial: 0 | 1 | 2 = 1) {
  const [level, setLevel] = useState<0 | 1 | 2>(() => {
    try { const raw = localStorage.getItem(`size:${key}`); if (raw === null) return initial; const v = Number(raw); return v === 0 || v === 1 || v === 2 ? v : initial; } catch { return initial; }
  });
  const change = useCallback((d: -1 | 1) => setLevel((l) => {
    const n = Math.max(0, Math.min(2, l + d)) as 0 | 1 | 2;
    try { localStorage.setItem(`size:${key}`, String(n)); } catch { /* 저장 못 해도 괜찮다 */ }
    return n;
  }), [key]);
  return { level, smaller: () => change(-1), larger: () => change(1) };
}
