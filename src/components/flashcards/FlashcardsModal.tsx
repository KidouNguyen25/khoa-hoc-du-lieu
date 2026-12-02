import { useMemo, useState } from 'react';
import { Layers, MapPin, RotateCw, Target, X } from 'lucide-react';
import type { FlashcardSRState } from '@/types';
import { FLASHCARDS } from '@/data/flashcards';
import { CHAPTERS, CHAPTER_MAP } from '@/data';
import type { ReviewRating } from '@/features/spaced-repetition/sm2';
import { FormulaView } from '@/components/common/FormulaView';

interface FlashcardsModalProps {
  srStates: Map<string, FlashcardSRState>;
  onRateCard: (cardId: string, rating: ReviewRating) => void;
  onJumpToNode: (nodeId: string) => void;
  onClose: () => void;
}

export function FlashcardsModal({
  srStates,
  onRateCard,
  onJumpToNode,
  onClose,
}: FlashcardsModalProps) {
  const [chapterFilter, setChapterFilter] = useState('ALL');
  const [onlyDue, setOnlyDue] = useState(false);
  const [onlyCritical, setOnlyCritical] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [cursor, setCursor] = useState(0);

  const deck = useMemo(() => {
    const now = Date.now();
    return FLASHCARDS.filter((c) => {
      if (chapterFilter !== 'ALL' && c.chapterId !== chapterFilter) return false;
      if (onlyCritical && c.priority !== 'critical') return false;
      if (onlyDue) {
        const st = srStates.get(c.id);
        if (st && st.nextReviewAt > now) return false;
      }
      return true;
    }).sort((a, b) => {
      // Prioritize critical cards & due cards first
      const aDue = (srStates.get(a.id)?.nextReviewAt ?? 0) <= now ? 1 : 0;
      const bDue = (srStates.get(b.id)?.nextReviewAt ?? 0) <= now ? 1 : 0;
      if (aDue !== bDue) return bDue - aDue;
      return (b.priority === 'critical' ? 1 : 0) - (a.priority === 'critical' ? 1 : 0);
    });
  }, [chapterFilter, onlyDue, onlyCritical, srStates]);

  const card = deck[cursor % Math.max(1, deck.length)];

  const handleRate = (rating: ReviewRating) => {
    if (!card) return;
    onRateCard(card.id, rating);
    setFlipped(false);
    setCursor((c) => (deck.length > 1 ? (c + 1) % deck.length : 0));
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Flashcards & Spaced Repetition">
      <div className="modal-shell fc-modal" data-no-highlight="true">
        <div className="modal-header">
          <div className="modal-title-group">
            <Layers size={20} />
            <div>
              <h2>Flashcard Active Recall &amp; Spaced Repetition</h2>
              <p className="modal-sub">Tự nhớ lại trước khi lật thẻ — lịch ôn tập thích ứng theo mức độ ghi nhớ (SM-2)</p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>

        <div className="quiz-filters">
          <select value={chapterFilter} onChange={(e) => { setChapterFilter(e.target.value); setCursor(0); setFlipped(false); }}>
            <option value="ALL">Tất cả chương ({FLASHCARDS.length} thẻ)</option>
            {CHAPTERS.filter((c) => !c.isExamBranch).map((c) => (
              <option key={c.id} value={c.id}>{c.shortLabel}: {c.title}</option>
            ))}
          </select>
          <label className="check-pill">
            <input type="checkbox" checked={onlyCritical} onChange={(e) => { setOnlyCritical(e.target.checked); setCursor(0); setFlipped(false); }} />
            <Target size={13} /> Chỉ trọng tâm
          </label>
          <label className="check-pill">
            <input type="checkbox" checked={onlyDue} onChange={(e) => { setOnlyDue(e.target.checked); setCursor(0); setFlipped(false); }} />
            Chỉ thẻ đến hạn ôn
          </label>
          <span className="quiz-counter">
            {deck.length > 0 ? `Thẻ ${(cursor % deck.length) + 1} / ${deck.length}` : '0 thẻ'}
          </span>
        </div>

        <div className="fc-stage">
          {card ? (
            <>
              <div
                className={`fc-card ${flipped ? 'flipped' : ''} ${card.priority === 'critical' ? 'critical' : ''}`}
                onClick={() => setFlipped((v) => !v)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    setFlipped((v) => !v);
                  }
                }}
              >
                <div className="fc-card-top">
                  <span className="mini-ch-tag" style={{ backgroundColor: CHAPTER_MAP[card.chapterId]?.color }}>
                    {CHAPTER_MAP[card.chapterId]?.shortLabel} · {card.category}
                  </span>
                  {card.priority === 'critical' && (
                    <span className="mm-pill mm-pill-red"><Target size={11} /> Trọng tâm</span>
                  )}
                  <span className="muted">{flipped ? 'MẶT SAU (ĐÁP ÁN)' : 'MẶT TRƯỚC (NHẤN ĐỂ LẬT)'}</span>
                </div>

                {!flipped ? (
                  <div className="fc-face front">
                    <h3>{card.front}</h3>
                    <span className="fc-flip-hint"><RotateCw size={14} /> Tự trả lời trong đầu rồi nhấn để lật thẻ</span>
                  </div>
                ) : (
                  <div className="fc-face back">
                    <p className="fc-answer-text">{card.back}</p>
                    {card.formulaLatex && <FormulaView latex={card.formulaLatex} displayMode />}
                    {card.codeSnippet && <pre className="dp-code-pre">{card.codeSnippet}</pre>}
                    <div className="fc-source">Nguồn: {card.sourceReference}</div>
                  </div>
                )}
              </div>

              <div className="fc-actions">
                {flipped ? (
                  <div className="sr-rating-row">
                    <button type="button" className="sr-btn again" onClick={() => handleRate('again')}>
                      Không nhớ <span>(Ôn ngay)</span>
                    </button>
                    <button type="button" className="sr-btn hard" onClick={() => handleRate('hard')}>
                      Khó nhớ <span>(12 giờ)</span>
                    </button>
                    <button type="button" className="sr-btn good" onClick={() => handleRate('good')}>
                      Nhớ được <span>(1–3 ngày)</span>
                    </button>
                    <button type="button" className="sr-btn easy" onClick={() => handleRate('easy')}>
                      Nhớ tốt <span>(4–7 ngày)</span>
                    </button>
                  </div>
                ) : (
                  <button type="button" className="btn-primary" onClick={() => setFlipped(true)}>
                    Lật xem đáp án
                  </button>
                )}

                <button
                  type="button"
                  className="dp-mini-btn"
                  onClick={() => {
                    onJumpToNode(card.nodeId);
                    onClose();
                  }}
                >
                  <MapPin size={13} /> Mở node trên Mindmap
                </button>
              </div>
            </>
          ) : (
            <div className="empty-state">Tuyệt vời! Hiện không còn thẻ nào đến hạn ôn theo bộ lọc này.</div>
          )}
        </div>
      </div>
    </div>
  );
}
