"use client";
import { useEffect, useMemo, useState } from "react";
import { errorMessage, supabase } from "@/lib/supabase";
import { GIFTS, SNACK_IDS } from "@/lib/social";
import { raccoonGrid } from "@/pixel/truck";
import { treatGrid, type TreatId } from "@/pixel/treats";
import PixelArt from "./PixelArt";
import { Modal } from "./ui";

/** 도서관 너구리: 공부 시계가 한 시간 쌓일 때마다 와서 간식·음료를 번갈아 하나 고르게 한다(도서관 창을 열어 둔 때만 나타난다) */
export default function RaccoonTreat() {
  const [due, setDue] = useState<"snack" | "drink" | null>(null);
  const [later, setLater] = useState(false);
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let alive = true;
    const check = async () => {
      const { data } = await supabase().rpc("raccoon_status");
      const r = data as { due?: boolean; category?: "snack" | "drink" } | null;
      if (alive) setDue(r?.due ? r.category ?? "snack" : null);
    };
    void check();
    const t = setInterval(() => void check(), 60_000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  const raccoon = useMemo(() => raccoonGrid(), []);
  const arts = useMemo(() => Object.fromEntries(GIFTS.map((g) => [g.id, treatGrid(g.id as TreatId)])) as Record<TreatId, ReturnType<typeof treatGrid>>, []);
  if (done) return (
    <Modal title="🦝 너구리" onClose={() => setDone(null)}>
      <div className="space-y-3 p-4 text-center"><p>{done}을(를) 간식 상자에 넣어 뒀어요. 맛있게 드세요!</p><button type="button" className="btn btn-primary btn-sm" onClick={() => setDone(null)}>고마워요</button></div>
    </Modal>
  );
  if (!due || later) return null;
  const snacks = new Set<string>(SNACK_IDS);
  const list = GIFTS.filter((g) => (due === "snack") === snacks.has(g.id));
  const pick = async (id: string, label: string) => {
    setBusy(true); setMsg("");
    const { error } = await supabase().rpc("claim_raccoon_treat", { p_kind: id });
    setBusy(false);
    if (error) return setMsg(error.message.includes("not_due") ? "아직 한 시간이 안 됐어요." : errorMessage(error));
    setDue(null);
    setDone(label);
  };
  return (
    <Modal title="🦝 너구리가 왔어요" onClose={() => setLater(true)}>
      <div className="space-y-3 p-3">
        <div className="flex items-center gap-3">
          <PixelArt art={raccoon} scale={3} label="요리사 모자를 쓴 너구리" />
          <p className="text-sm">한 시간 공부했네요! 수고했어요.<br />{due === "snack" ? "간식" : "음료"}을 하나 골라 보세요.</p>
        </div>
        <div className="flex flex-wrap items-stretch gap-1.5" role="group" aria-label={due === "snack" ? "간식 고르기" : "음료 고르기"}>
          {list.map((g) => (
            <button key={g.id} type="button" disabled={busy} className="card flex w-[88px] flex-col items-center px-1 pb-1 pt-1.5 text-center hover:bg-[#fff3c4]" onClick={() => void pick(g.id, g.label)}>
              <PixelArt art={arts[g.id as TreatId]} scale={3} label={`${g.label} 도트 그림`} />
              <span className="mt-1 block text-xs leading-tight">{g.label}</span>
            </button>
          ))}
        </div>
        {msg && <p role="alert" className="text-sm text-[#c0392b]">{msg}</p>}
        <button type="button" className="btn btn-sm" onClick={() => setLater(true)}>나중에</button>
      </div>
    </Modal>
  );
}
