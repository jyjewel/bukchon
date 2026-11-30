"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Celebration } from "@/lib/types";
import { Modal } from "./ui";

/** 마을 경사가 열린 날 처음 들어오면 한 번 뜨는 안내. 시루떡과 막걸리가 간식 상자에 도착한다 */
export default function CelebrationIntro({ celebration, honoreeName, myId, onClose }: { celebration: Celebration; honoreeName: string; myId: string; onClose: () => void }) {
  const [gift, setGift] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    void supabase().rpc("claim_celebration", { p_celebration: celebration.id }).then(({ data, error }) => { if (alive) setGift(error ? false : Boolean((data as { claimed?: boolean })?.claimed)); });
    return () => { alive = false; };
  }, [celebration.id]);
  const mine = celebration.honoree_id === myId;
  const what = celebration.kind === "award" ? `${celebration.title} 수상식` : celebration.title;
  return (
    <Modal title="🎉 마을 경사" onClose={onClose}>
      <div className="space-y-3 p-4 text-center">
        <p className="font-display text-lg">{mine ? `${honoreeName} 님, 축하해요!` : `${honoreeName} 님의 경사예요!`}</p>
        <p className="text-sm">오늘 광장에서 <b>{what}</b>이 열려요. 마을 식구들이 모두 모여 축하하고 있어요.</p>
        {mine && <p className="text-sm">연구실 책상에 꽃다발과 축하 메시지를 놓아 두었어요. 일주일 동안 있어요.</p>}
        {!mine && gift === true && <p className="text-sm">🍡 팥시루떡과 🍶 막걸리가 간식 상자에 도착했어요.</p>}
        <button type="button" className="btn btn-primary" onClick={onClose}>{mine ? "광장 보기" : "축하하러 가기"}</button>
      </div>
    </Modal>
  );
}
