"use client";
import { useState, type FormEvent } from "react";
import { NEWS_CATEGORIES } from "@/lib/constants";
import { errorMessage, supabase } from "@/lib/supabase";
import { relativeTime } from "@/lib/time";
import { useNews } from "@/hooks/useNews";
import type { NewsCategory, Resident } from "@/lib/types";
import ConferenceHost from "./ConferenceHost";
import NewsComments from "./NewsComments";
import { Modal, Notice } from "./ui";

const deadlineLabel = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, m - 1, day).toLocaleDateString("ko-KR", { month: "long", day: "numeric" });
};

const eventAtLabel = (iso: string) =>
  new Date(iso).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", hour12: true });

/** 마을 광장: 학회·채용·학술 뉴스를 이웃에게 알리는 곳 */
export default function PlazaNews({
  villageId, myId, isAdmin, residents, onClose,
}: { villageId: string; myId: string; isAdmin: boolean; residents: Resident[]; onClose: () => void }) {
  const news = useNews(villageId, true);
  const [cat, setCat] = useState<NewsCategory>("conference");
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [deadline, setDeadline] = useState("");
  const [eventAt, setEventAt] = useState("");
  const [place, setPlace] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confCode, setConfCode] = useState("");
  const [confTalk, setConfTalk] = useState("");
  const [confRole, setConfRole] = useState<"attendee" | "discussant" | "presenter" | "host">("attendee");
  const [confMsg, setConfMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const who = (id: string | null) => (id ? residents.find((r) => r.user_id === id)?.profile.display_name ?? "이웃마을 주민" : "떠난 주민");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (link.trim() && !/^https?:\/\//i.test(link.trim())) return setError("링크는 http:// 또는 https:// 로 시작해야 해요.");
    const isConf = cat === "conference";
    if (isConf && !eventAt) return setError("개최 일시를 적어 주세요.");
    setBusy(true);
    setError("");
    const { error } = await supabase().from("news_posts").insert({
      village_id: villageId, author_id: myId, category: cat, title: title.trim(), body: body.trim(), link_url: link.trim(), deadline: isConf ? null : deadline || null,
      event_at: isConf ? new Date(`${eventAt}:00+09:00`).toISOString() : null, place: isConf ? place.trim() || null : null,
    });
    setBusy(false);
    if (error) return setError(errorMessage(error));
    setTitle(""); setLink(""); setDeadline(""); setEventAt(""); setPlace(""); setBody("");
    await news.reload();
  };
  const checkin = async (e: FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase().rpc("checkin_conference", { p_code: confCode.trim(), p_role: confRole, p_talk: confRole === "attendee" || confRole === "host" ? null : confTalk.trim() || null });
    if (error) {
      const m = error.message;
      return setConfMsg({ ok: false, text: m.includes("invalid_code") ? "암호가 맞지 않아요. 현장에서 들은 암호를 다시 확인해 주세요." : m.includes("not_today") ? "아직 열리지 않았거나 지난 학회예요. 행사일과 다음 날까지만 입력할 수 있어요." : errorMessage(error) });
    }
    const r = data as { title: string; role: string };
    setConfCode(""); setConfTalk("");
    setConfMsg({ ok: true, text: `‘${r.title}’ 참석을 확인했어요! ‘내 연구실 → 뱃지 보관함’에 뱃지가 생겼어요.` });
  };
  const remove = async (id: string) => {
    if (!window.confirm("이 소식을 지울까요?")) return;
    const { error } = await supabase().from("news_posts").delete().eq("id", id);
    if (error) setError(errorMessage(error));
    await news.reload();
  };

  return (
    <Modal title="마을 게시판" tone="mint" onClose={onClose} wide>
      <div className="space-y-4">
        <div className="card p-3" style={{ background: "#fff3c4" }}>
          <p className="font-display text-lg">새로운 소식을 알려주세요!</p>
          <p className="mt-1 text-sm">학회·학술대회 공고, 채용공고, 연구비·공모사업, 학술 뉴스… 이웃 연구자에게 도움이 될 소식을 올려 주세요.</p>
        </div>

        <form onSubmit={checkin} className="card space-y-1 p-3" style={{ background: "#f6f2ff" }}>
          <label className="label" htmlFor="conf-code">학회 참석 확인</label>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm" role="radiogroup" aria-label="내 역할">
            {([["attendee", "참석자"], ["discussant", "토론자"], ["presenter", "발표자"], ["host", "개최자"]] as const).map(([id, label]) => (
              <label key={id} className="flex items-center gap-1"><input type="radio" name="conf-role" checked={confRole === id} onChange={() => setConfRole(id)} /> {label}</label>
            ))}
          </div>
          {(confRole === "discussant" || confRole === "presenter") && (
            <input className="input" maxLength={150} value={confTalk} onChange={(e) => setConfTalk(e.target.value)} aria-label="발표문 제목" placeholder={confRole === "presenter" ? "발표문 제목 (선택)" : "토론한 발표문 제목 (선택)"} autoComplete="off" />
          )}
          <div className="flex items-start gap-1">
            <input id="conf-code" className="input" maxLength={20} value={confCode} onChange={(e) => setConfCode(e.target.value)} placeholder="현장에서 들은 암호 (예: 금색코끼리)" autoComplete="off" />
            <button type="submit" className="btn btn-sm btn-primary mt-[5px] shrink-0 whitespace-nowrap" disabled={confCode.trim().length < 2}>참석 확인</button>
          </div>
          {confMsg && <p role={confMsg.ok ? "status" : "alert"} className={`text-sm ${confMsg.ok ? "" : "text-[#c0392b]"}`}>{confMsg.text}</p>}
        </form>

        <form onSubmit={submit} className="card space-y-2 p-3">
          <div className="flex flex-wrap items-center" role="group" aria-label="소식 종류">
            {NEWS_CATEGORIES.map((c) => (
              <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)} className={`btn btn-sm ${cat === c.id ? "btn-primary" : ""}`}>{c.label}</button>
            ))}
          </div>
          <div>
            <label className="label" htmlFor="news-title">제목</label>
            <input id="news-title" className="input" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="예: 한국사학회 가을 학술대회 발표 모집" required />
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="min-w-48 flex-[2]">
              <label className="label" htmlFor="news-link">링크 <span className="text-ink-soft">(선택)</span></label>
              <input id="news-link" type="url" className="input" maxLength={600} value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" />
            </div>
            {cat !== "conference" && (
              <div className="min-w-40 flex-1">
                <label className="label" htmlFor="news-deadline">마감일 <span className="text-ink-soft">(선택)</span></label>
                <input id="news-deadline" type="date" className="input" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
              </div>
            )}
          </div>
          {cat === "conference" && (
            <div className="flex flex-wrap gap-2">
              <div className="min-w-48 flex-1">
                <label className="label" htmlFor="news-event-at">개최 일시</label>
                <input id="news-event-at" type="datetime-local" className="input" value={eventAt} onChange={(e) => setEventAt(e.target.value)} required />
              </div>
              <div className="min-w-48 flex-[2]">
                <label className="label" htmlFor="news-place">장소 <span className="text-ink-soft">(선택)</span></label>
                <input id="news-place" className="input" maxLength={100} value={place} onChange={(e) => setPlace(e.target.value)} placeholder="예: 서울대학교 규장각 세미나실" />
              </div>
            </div>
          )}
          <div>
            <label className="label" htmlFor="news-body">한마디 설명 <span className="text-ink-soft">(선택)</span></label>
            <textarea id="news-body" className="input" rows={2} maxLength={600} value={body} onChange={(e) => setBody(e.target.value)} />
          </div>
          {error && <Notice kind="error">{error}</Notice>}
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy || !title.trim()}>소식 올리기</button>
        </form>

        <ul className="space-y-2">
          {news.loaded && news.posts.length === 0 && <li className="py-3 text-center text-sm text-ink-soft">아직 올라온 소식이 없어요.</li>}
          {news.posts.map((p) => {
            const c = NEWS_CATEGORIES.find((x) => x.id === p.category);
            return (
              <li key={p.id} className="card p-3">
                <p className="flex flex-wrap items-center gap-1">
                  <span className="chip" style={{ background: c?.color }}>{c?.label}</span>
                  {p.deadline && <span className="chip">마감 {deadlineLabel(p.deadline)}</span>}
                  {p.event_at ? <span className="chip" style={{ background: "#e6ccf7" }}>{eventAtLabel(p.event_at)}</span> : p.event_date && <span className="chip" style={{ background: "#e6ccf7" }}>행사 {deadlineLabel(p.event_date)}</span>}
                  {p.place && <span className="chip">📍 {p.place}</span>}
                  <span className="flex-1" />
                  <span className="text-xs text-ink-soft">{who(p.author_id)} · {relativeTime(p.created_at)}</span>
                </p>
                <h3 className="mt-1 break-words font-display">{p.title}</h3>
                {p.body && <p className="mt-1 whitespace-pre-wrap break-words text-sm">{p.body}</p>}
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  {p.link_url && <a className="text-sm text-[#2f6fd0] underline" href={p.link_url} target="_blank" rel="noopener noreferrer">링크 열기</a>}
                  {(p.author_id === myId || isAdmin) && <button type="button" className="btn btn-sm btn-danger" onClick={() => void remove(p.id)}>지우기</button>}
                </div>
                <NewsComments postId={p.id} comments={news.comments.filter((c) => c.post_id === p.id)} myId={myId} isAdmin={isAdmin} who={who} onChanged={() => void news.reload()} />
                {p.category === "conference" && p.author_id === myId && <ConferenceHost postId={p.id} eventDate={p.event_date} hasTime={!!p.event_at} onChanged={() => void news.reload()} />}
              </li>
            );
          })}
        </ul>
      </div>
    </Modal>
  );
}
