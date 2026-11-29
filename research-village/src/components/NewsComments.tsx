"use client";
import { useState, type FormEvent } from "react";
import { errorMessage, supabase } from "@/lib/supabase";
import { relativeTime } from "@/lib/time";
import type { NewsComment } from "@/lib/types";

/** 마을 게시판 소식 아래 댓글: 참석 여부를 묻거나 한마디 남긴다 */
export default function NewsComments({ postId, comments, myId, isAdmin, who, onChanged }: {
  postId: string; comments: NewsComment[]; myId: string; isAdmin: boolean; who: (id: string | null) => string; onChanged: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const send = async (e: FormEvent) => {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    const { error: err } = await supabase().from("news_comments").insert({ post_id: postId, author_id: myId, body });
    if (err) return setError(errorMessage(err));
    setText(""); setError("");
    onChanged();
  };
  const remove = async (id: string) => {
    const { error: err } = await supabase().from("news_comments").delete().eq("id", id);
    if (err) return setError(errorMessage(err));
    onChanged();
  };
  const shown = open || comments.length > 0;
  return (
    <div className="mt-2">
      {!shown && <button type="button" className="text-xs text-ink-soft underline" onClick={() => setOpen(true)}>댓글 달기</button>}
      {shown && (
        <div className="space-y-1 border-t border-dotted border-line pt-2">
          {comments.length > 0 && (
            <ul className="space-y-1" aria-label="댓글">
              {comments.map((c) => (
                <li key={c.id} className="flex items-start gap-2 text-sm">
                  <span className="min-w-0 flex-1 break-words"><span className="font-display">{c.author_id === myId ? "나" : who(c.author_id)}:</span> <span className="whitespace-pre-wrap">{c.body}</span> <span className="text-xs text-ink-soft">{relativeTime(c.created_at)}</span></span>
                  {(c.author_id === myId || isAdmin) && <button type="button" className="shrink-0 text-xs text-ink-soft underline" aria-label="댓글 지우기" onClick={() => void remove(c.id)}>지우기</button>}
                </li>
              ))}
            </ul>
          )}
          <form className="flex items-start gap-1" onSubmit={send}>
            <label className="sr-only" htmlFor={`nc-${postId}`}>댓글 쓰기</label>
            <input id={`nc-${postId}`} className="input" maxLength={300} value={text} onChange={(e) => setText(e.target.value)} placeholder="댓글 달기 (예: 저 참석해요!)" autoComplete="off" />
            <button type="submit" className="btn btn-sm btn-mint mt-[5px] shrink-0 whitespace-nowrap" disabled={!text.trim()}>달기</button>
          </form>
          {error && <p role="alert" className="text-xs text-[#c0392b]">{error}</p>}
        </div>
      )}
    </div>
  );
}
