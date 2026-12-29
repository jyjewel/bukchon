/** 새해맞이(12/28~1/3): 분수 자리에 거대 스노우볼이 서고, 12/31 밤~1/1 새벽엔 카운트다운과 불꽃놀이가 있다. 모두 한국 시간 기준. */
const KST = 9 * 3600_000;

/** 지금 시각(ms). 주소에 ?ny=2026-12-31T23:59:45+09:00 처럼 붙이면 그 시각부터 흘러가서 미리 볼 수 있다 */
const OFFSET = (() => {
  try {
    const q = new URLSearchParams(location.search).get("ny");
    const t = q ? Date.parse(q) : NaN;
    return Number.isFinite(t) ? t - Date.now() : 0;
  } catch { return 0; }
})();
export const nowMs = () => Date.now() + OFFSET;

function kst(ms: number) {
  const k = new Date(ms + KST);
  return { y: k.getUTCFullYear(), m: k.getUTCMonth() + 1, d: k.getUTCDate(), h: k.getUTCHours(), mi: k.getUTCMinutes(), s: k.getUTCSeconds() };
}

export function isNewYearWeek(ms = nowMs()): boolean {
  const { m, d } = kst(ms);
  return (m === 12 && d >= 28) || (m === 1 && d <= 3);
}
export function isNewYearDay(ms = nowMs()): boolean { const { m, d } = kst(ms); return m === 1 && d === 1; }

/** 새해 카운트다운: 자정 10초 전부터 10, 9, … 1. 아니면 0 */
export function countdown(ms = nowMs()): number {
  const { m, d, h, mi, s } = kst(ms);
  return m === 12 && d === 31 && h === 23 && mi === 59 && s >= 50 ? 60 - s : 0;
}
/** 자정 직후 10분: "새해 복 많이 받으세요!" 와 올해 숫자 */
export function greeting(ms = nowMs()): number {
  const { y, m, d, h, mi } = kst(ms);
  return m === 1 && d === 1 && h === 0 && mi < 10 ? y : 0;
}
/** 불꽃놀이 세기: 0 없음, 1 가끔(12/31 23시~1/1 1시), 2 한창(자정 전후 5분) */
export function fireworkLevel(ms = nowMs()): 0 | 1 | 2 {
  const { m, d, h, mi } = kst(ms);
  if (m === 12 && d === 31 && h === 23) return mi >= 59 ? 2 : 1;
  if (m === 1 && d === 1 && h === 0) return mi < 5 ? 2 : 1;
  return 0;
}

/** 1/1 새해 선물(하루 한 번 생선 한 마리). 이미 받았거나 1/1이 아니면 false */
export function newYearGift(): boolean {
  if (!isNewYearDay()) return false;
  const key = String(kst(nowMs()).y);
  try {
    if (localStorage.getItem("village.nyGift") === key) return false;
    localStorage.setItem("village.nyGift", key);
    const n = Number(localStorage.getItem("village.fish")) || 0;
    localStorage.setItem("village.fish", String(n + 1));
  } catch { return false; }
  return true;
}
