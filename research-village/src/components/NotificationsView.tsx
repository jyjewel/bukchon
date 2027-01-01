"use client";
import { useState } from "react";
import { relativeTime } from "@/lib/time";
import type { AppNotification, Resident, VillageInfo } from "@/lib/types";
import { gestureOf, giftOf, reactionOf } from "@/lib/social";
import { Window } from "./ui";

/** 알림 문구 아래에 따로 보여 줄 글(포스트잇·댓글 내용 등). 코드값이 들어 있는 종류는 보여 주지 않는다. */
/** 공개 일지 댓글 알림의 요약은 "날짜|본문"(예전 알림은 본문만) */
const splitJournal = (n: AppNotification) => { const m = n.kind === "journal_comment" ? n.summary.match(/^(\d{4})-(\d{2})-(\d{2})\|([\s\S]*)$/) : null; return m ? { when: `${Number(m[2])}월 ${Number(m[3])}일 `, body: m[4] } : { when: "", body: n.summary }; };
export const summaryText = (n: AppNotification) => splitJournal(n).body;
export const showsSummary = (n: AppNotification) => ["postit", "postit_reply", "comment", "journal_comment", "meeting"].includes(n.kind) && Boolean(n.summary);

export function notifText(n: AppNotification, residents: Resident[], myId: string, names: Record<string, string> = {}): string {
  const nameOf = (id: string) => residents.find((r) => r.user_id === id)?.profile.display_name ?? names[id];
  const actor = nameOf(n.actor_id) ?? "누군가";
  if (n.kind === "award") return `🏅 ‘${n.summary}’ 선물이 도착했어요! 프로필 편집의 소품에서 달 수 있어요`;
  if (n.kind === "chat_request") return `${actor}님이 대화를 신청했어요`;
  if (n.kind === "meeting") return `${actor}님이 Zoom 회의를 열었어요`;
  if (n.kind === "moving_cake") { const i = n.summary.indexOf(":"); const k = i < 0 ? n.summary : n.summary.slice(0, i); const note = i < 0 ? "" : n.summary.slice(i + 1); return `${actor}님이 이사 떡(${giftOf(k)?.label ?? "떡"})을 돌렸어요${note ? ` — “${note}”` : ""}`; }
  if (n.kind === "study_goal") { const [, title, st] = n.summary.split("|"); if (st === "missed") return `‘${title}’ 공동 목표는 아쉽게 기준을 채우지 못하고 끝났어요. 다음에 다시 도전해요!`;
    return st === "done" ? `📖 ‘${title}’ 공부 목표를 이뤄서 책걸이 기념으로 송편과 막걸리를 돌렸어요 (간식 상자로 갔어요)` : `${actor}님이 공동 공부 목표를 정했어요: ${title}`; }
  if (n.kind === "study_alarm") return `📚 스터디 시간이에요: ${n.summary.split("|").slice(1).join("|")}`;
  if (n.kind === "moving_thanks") return `${actor}님이 이사 떡을 잘 먹겠대요 🍡`;
  if (n.kind === "gesture") return `${actor}님이 ${gestureOf(n.summary)?.hit ?? "던지기를 했어요!"}`;
  if (n.kind === "gift") { const i = n.summary.indexOf(":"); const k = i < 0 ? n.summary : n.summary.slice(0, i); const note = i < 0 ? "" : n.summary.slice(i + 1); return `${actor}님이 ${giftOf(k)?.label ?? "선물"}을(를) 건넸어요${note ? ` — “${note}”` : ""}`; }
  if (n.kind === "book_tip") return `${actor}님이 책 《${n.summary}》을(를) 추천해 책장에 꽂아 두었어요`;
  if (n.kind === "journal_reaction") {
    const [emoji, day] = n.summary.split(":");
    const m = day?.match(/^\d{4}-(\d{2})-(\d{2})$/);
    const when = m ? `${Number(m[1])}월 ${Number(m[2])}일 ` : "";
    return `${actor}님이 ${n.room_owner_id === myId ? "내" : `${nameOf(n.room_owner_id) ?? ""}님의`} ${when}공개 일지에 ‘${reactionOf(emoji)?.label ?? "반응"}’을 눌렀어요`;
  }
  if (n.kind === "journal_comment") return `${actor}님이 ${n.room_owner_id === myId ? "내" : `${nameOf(n.room_owner_id) ?? ""}님의`} ${splitJournal(n).when}공개 일지에 댓글을 남겼어요`;
  if (n.kind === "news_comment") return `${actor}님이 마을 게시판 ‘${n.summary}’ 소식에 댓글을 남겼어요`;
  if (n.kind === "cheer") return `${actor}님이 내 마감 ‘${n.summary}’을(를) 응원해요. 파이팅!`;
  if (n.kind === "nudge") { const [title, due] = n.summary.split("|"); return due ? `${actor}님이 마감을 챙겨 보래요: ${title} (${due})` : `${actor}님이 요즘 어떻게 지내는지 궁금해해요. 마감 잘 챙기고 계시죠?`; }
  const roomOwner = n.room_owner_id === myId ? "내" : `${nameOf(n.room_owner_id) ?? ""}님의`;
  if (n.kind === "postit_reply") return `${actor}님이 ${roomOwner} 화이트보드의 내 포스트잇에 답장했어요`;
  return n.kind === "postit" ? `${actor}님이 ${roomOwner} 화이트보드에 포스트잇을 붙였어요` : `${actor}님이 ${roomOwner} 화이트보드에 댓글을 남겼어요`;
}

export default function NotificationsView({
  list, residents, myId, names, villages, villageId, onOpen, onReadAll, onRemove, onThank,
}: { list: AppNotification[]; residents: Resident[]; myId: string; names: Record<string, string>; villages: VillageInfo[]; villageId: string; onOpen: (n: AppNotification) => void; onReadAll: () => void; onRemove: (ids: string[]) => void; onThank: (n: AppNotification) => Promise<string | null> }) {
  const [replied, setReplied] = useState<Record<string, string>>({});
  const unread = list.filter((n) => !n.read_at).length;
  return (
    <Window title="알림" tone="mint" actions={<span className="flex gap-1"><button type="button" className="btn btn-sm" disabled={!unread} onClick={onReadAll}>모두 읽음</button><button type="button" className="btn btn-sm" disabled={!list.some((n) => n.read_at)} onClick={() => { if (window.confirm("읽은 알림을 모두 지울까요?")) onRemove(list.filter((n) => n.read_at).map((n) => n.id)); }}>읽은 알림 지우기</button></span>}>
      <ul className="p-2">
        {list.length === 0 && <li className="p-4 text-center text-sm text-ink-soft">아직 알림이 없어요.</li>}
        {list.map((n) => (
          <li key={n.id} className="relative">
            <button type="button" onClick={() => onOpen(n)} className={`card flex w-[calc(100%-6px)] items-start gap-3 p-2 text-left text-sm ${n.read_at ? "pr-14" : "card-on"}`}>
              <span className="mt-1 inline-block h-3 w-3 shrink-0" style={{ background: n.read_at ? "transparent" : "#d9547a" }} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block">{notifText(n, residents, myId, names)}{n.read_at ? "" : <span className="sr-only"> (새 알림)</span>}</span>
                {showsSummary(n) && <span className="block truncate text-xs text-ink-soft">“{summaryText(n)}”</span>}
                <span className="text-xs text-ink-soft">{relativeTime(n.created_at)}{n.village_id !== villageId && villages.length > 1 ? ` · ${villages.find((x) => x.id === n.village_id)?.name ?? "다른 마을"}` : ""}</span>
              </span>
            </button>
            {n.read_at && !n.id.startsWith("portal-") && <button type="button" className="absolute right-3 top-2 text-xs text-ink-soft underline" aria-label="이 알림 지우기" onClick={() => onRemove([n.id])}>지우기</button>}
            {n.kind === "moving_cake" && (
              <div className="px-3 pb-1">
                <button type="button" className="btn btn-sm" disabled={Boolean(replied[n.id])} onClick={async () => { const e = await onThank(n); setReplied((r) => ({ ...r, [n.id]: e ?? "잘 먹겠다고 전했어요 🍡" })); }}>{replied[n.id] ?? "잘 먹을게요"}</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </Window>
  );
}
