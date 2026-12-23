/** 낚시 기록(이 기기에만 저장): 연못에서 앉은 횟수와 가진 생선 수. 3번 앉을 때마다 생선 한 마리. */
const KEY_TRIPS = "village.fishTrips", KEY_FISH = "village.fish";

function read(k: string): number {
  try { const n = Number(localStorage.getItem(k)); return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0; } catch { return 0; }
}
function write(k: string, n: number) { try { localStorage.setItem(k, String(n)); } catch { /* 저장 못 해도 괜찮다 */ } }

export const fishCount = () => read(KEY_FISH);

/** 연못에서 한 번 앉았다. 3번째면 생선(또는 가끔 물귀신)이 걸린다. 물귀신이 걸리면 생선은 없다 */
export function sitAtPond(): "fish" | "ghost" | null {
  const t = read(KEY_TRIPS) + 1;
  if (t < 3) { write(KEY_TRIPS, t); return null; }
  write(KEY_TRIPS, 0);
  if (Math.random() < 0.25) return "ghost";
  write(KEY_FISH, read(KEY_FISH) + 1);
  return "fish";
}

/** 생선을 한 마리 쓴다. 없으면 false */
export function takeFish(): boolean {
  const n = read(KEY_FISH);
  if (n <= 0) return false;
  write(KEY_FISH, n - 1);
  return true;
}

const REACTIONS = ["냠냠! ♥", "맛있다!", "꼬리를 살랑살랑 ~", "더 줘! 더 줘!", "행복해 ♥", "고마워! 쓰담쓰담 해 줘", "우와, 생선이다!", "배불러~"];
/** 생선을 받은 동물의 반응(그때그때 다르게) */
export const eatReaction = () => REACTIONS[Math.floor(Math.random() * REACTIONS.length)];

/** 연목구어 나무: 하루에 한 번 생선이 떨어진다(한국 날짜 기준). 이미 받았으면 false */
export function treeFish(): boolean {
  const day = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
  try {
    if (localStorage.getItem("village.treeFish") === day) return false;
    localStorage.setItem("village.treeFish", day);
  } catch { return false; }
  write(KEY_FISH, read(KEY_FISH) + 1);
  return true;
}
