"use client";
import type { Celebration } from "@/lib/types";
import { Window } from "./ui";

/** 마을 경사의 주인공 연구실에 일주일 동안 놓이는 축하 메시지 */
export default function KeepsakeCard({ c, name, villageName }: { c: Celebration; name: string; villageName?: string }) {
  const until = new Date(c.keepsake_until);
  const text = c.message.trim() || `${villageName ?? "마을"} 식구들이 ${name} 님의 ${c.title} ${c.kind === "award" ? "수상" : ""}을 진심으로 축하해요!`;
  return (
    <Window title="🎉 축하 메시지" tone="rose">
      <div className="space-y-1 p-3">
        <p className="whitespace-pre-wrap break-words font-display">{text}</p>
        <p className="text-xs text-ink-soft">{until.getMonth() + 1}월 {until.getDate()}일까지 책상 위 꽃다발과 함께 놓여 있어요.</p>
      </div>
    </Window>
  );
}
