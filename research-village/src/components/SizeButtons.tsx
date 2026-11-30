"use client";

/** 창 안쪽을 줄이고 늘리는 작은 버튼 두 개 */
export default function SizeButtons({ level, onSmaller, onLarger }: { level: 0 | 1 | 2; onSmaller: () => void; onLarger: () => void }) {
  return (
    <span className="inline-flex gap-1" role="group" aria-label="창 크기">
      <button type="button" className="btn btn-sm" disabled={level === 0} onClick={onSmaller} aria-label="대화창 줄이기" title="줄이기">－</button>
      <button type="button" className="btn btn-sm" disabled={level === 2} onClick={onLarger} aria-label="대화창 늘리기" title="늘리기">＋</button>
    </span>
  );
}
