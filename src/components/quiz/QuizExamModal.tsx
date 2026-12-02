import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flag,
  MapPin,
  RotateCcw,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import type { ExamQuestion, QuizAttemptRecord } from '@/types';
import { QUESTION_BANK } from '@/data/questions';
import { CHAPTERS, CHAPTER_MAP } from '@/data';

type FilterSource = 'ALL' | 'EXAM-01' | 'EXAM-02' | 'EXAM-03' | 'CURRICULUM' | 'WRONG' | 'UNSEEN';

interface QuizExamModalProps {
  initialQuestionId?: string;
  initialSource?: FilterSource;
  quizAttempts: QuizAttemptRecord[];
  onRecordAttempt: (attempt: Omit<QuizAttemptRecord, 'id' | 'timestamp'>) => void;
  onJumpToNode: (nodeId: string) => void;
  onClose: () => void;
}

export function QuizExamModal({
  initialQuestionId,
  initialSource = 'ALL',
  quizAttempts,
  onRecordAttempt,
  onJumpToNode,
  onClose,
}: QuizExamModalProps) {
  const [tab, setTab] = useState<'practice' | 'mock'>('practice');
  const [sourceFilter, setSourceFilter] = useState<FilterSource>(initialSource);
  const [chapterFilter, setChapterFilter] = useState<string>('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('ALL');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [submittedPractice, setSubmittedPractice] = useState(false);

  // Mock exam states
  const [mockSource, setMockSource] = useState<'MIXED' | 'EXAM-01' | 'EXAM-02' | 'EXAM-03'>('MIXED');
  const [mockCount, setMockCount] = useState<number>(20);
  const [mockQuestions, setMockQuestions] = useState<ExamQuestion[]>([]);
  const [mockAnswers, setMockAnswers] = useState<Record<string, string>>({});
  const [mockFlagged, setMockFlagged] = useState<Set<string>>(new Set());
  const [mockCursor, setMockCursor] = useState(0);
  const [mockRunning, setMockRunning] = useState(false);
  const [mockFinished, setMockFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(1800);

  const wrongIds = useMemo(() => {
    const latest = new Map<string, boolean>();
    for (const a of quizAttempts) {
      latest.set(a.questionId, a.isCorrect);
    }
    return new Set([...latest.entries()].filter(([, ok]) => !ok).map(([id]) => id));
  }, [quizAttempts]);

  const seenIds = useMemo(() => new Set(quizAttempts.map((a) => a.questionId)), [quizAttempts]);

  const practiceList = useMemo(() => {
    return QUESTION_BANK.filter((q) => {
      if (sourceFilter === 'WRONG' && !wrongIds.has(q.id)) return false;
      if (sourceFilter === 'UNSEEN' && seenIds.has(q.id)) return false;
      if (
        sourceFilter !== 'ALL' &&
        sourceFilter !== 'WRONG' &&
        sourceFilter !== 'UNSEEN' &&
        q.examId !== sourceFilter
      ) {
        return false;
      }
      if (chapterFilter !== 'ALL' && q.chapterId !== chapterFilter) return false;
      if (difficultyFilter !== 'ALL' && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [sourceFilter, chapterFilter, difficultyFilter, wrongIds, seenIds]);

  // Jump to initialQuestionId if provided
  useEffect(() => {
    if (!initialQuestionId) return;
    const idx = practiceList.findIndex((q) => q.id === initialQuestionId);
    if (idx >= 0) {
      setCurrentIdx(idx);
      setSelectedChoice(null);
      setSubmittedPractice(false);
    }
  }, [initialQuestionId, practiceList]);

  useEffect(() => {
    if (currentIdx >= practiceList.length) {
      setCurrentIdx(0);
    }
  }, [practiceList.length, currentIdx]);

  // Mock exam countdown timer
  useEffect(() => {
    if (!mockRunning || mockFinished) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          finishMockExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mockRunning, mockFinished]);

  const currentQuestion = practiceList[currentIdx];

  const handleCheckPractice = () => {
    if (!currentQuestion || !selectedChoice) return;
    const isCorrect = selectedChoice === currentQuestion.correctAnswer;
    setSubmittedPractice(true);
    onRecordAttempt({
      questionId: currentQuestion.id,
      nodeIds: currentQuestion.relatedNodeIds,
      chapterId: currentQuestion.chapterId,
      selectedAnswer: selectedChoice,
      isCorrect,
      mode: 'practice',
    });
  };

  const startMockExam = () => {
    const pool =
      mockSource === 'MIXED'
        ? QUESTION_BANK.filter((q) => q.isOriginalQuestion)
        : QUESTION_BANK.filter((q) => q.examId === mockSource);
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(mockCount, pool.length));
    setMockQuestions(shuffled);
    setMockAnswers({});
    setMockFlagged(new Set());
    setMockCursor(0);
    setSecondsLeft(Math.max(300, Math.round(shuffled.length * 90)));
    setMockFinished(false);
    setMockRunning(true);
  };

  const finishMockExam = () => {
    setMockRunning(false);
    setMockFinished(true);
    for (const q of mockQuestions) {
      const ans = mockAnswers[q.id] ?? '';
      onRecordAttempt({
        questionId: q.id,
        nodeIds: q.relatedNodeIds,
        chapterId: q.chapterId,
        selectedAnswer: ans,
        isCorrect: ans === q.correctAnswer,
        mode: 'mock-exam',
      });
    }
  };

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const mockSummary = useMemo(() => {
    if (!mockFinished) return null;
    let correct = 0;
    const weakChapters = new Map<string, number>();
    const weakNodeIds = new Set<string>();
    for (const q of mockQuestions) {
      if (mockAnswers[q.id] === q.correctAnswer) {
        correct += 1;
      } else {
        weakChapters.set(q.chapterId, (weakChapters.get(q.chapterId) ?? 0) + 1);
        q.relatedNodeIds.forEach((nid) => weakNodeIds.add(nid));
      }
    }
    return {
      correct,
      total: mockQuestions.length,
      percent: mockQuestions.length ? Math.round((correct / mockQuestions.length) * 100) : 0,
      weakChapters: [...weakChapters.entries()].sort((a, b) => b[1] - a[1]),
      weakNodeIds: [...weakNodeIds],
    };
  }, [mockFinished, mockQuestions, mockAnswers]);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Ngân hàng câu hỏi & Thi thử">
      <div className="modal-shell quiz-modal" data-no-highlight="true">
        <div className="modal-header">
          <div className="modal-title-group">
            <ClipboardCheck size={20} />
            <div>
              <h2>Ngân hàng câu hỏi ({QUESTION_BANK.length} câu) &amp; Thi thử 60 phút</h2>
              <p className="modal-sub">Phân biệt rõ câu hỏi từ 3 đề thi gốc (EXAM-01/02/03) và câu tự kiểm tra giáo trình</p>
            </div>
          </div>
          <div className="modal-head-actions">
            <div className="segmented-toggle">
              <button type="button" className={tab === 'practice' ? 'active' : ''} onClick={() => setTab('practice')}>
                Luyện tập
              </button>
              <button type="button" className={tab === 'mock' ? 'active' : ''} onClick={() => setTab('mock')}>
                Thi thử (Mock Exam)
              </button>
            </div>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Đóng">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* PRACTICE TAB */}
        {tab === 'practice' && (
          <div className="quiz-body">
            <div className="quiz-filters">
              <select value={sourceFilter} onChange={(e) => { setSourceFilter(e.target.value as FilterSource); setCurrentIdx(0); setSelectedChoice(null); setSubmittedPractice(false); }}>
                <option value="ALL">Tất cả nguồn ({QUESTION_BANK.length})</option>
                <option value="EXAM-01">Đề thi 01 — EXAM-01</option>
                <option value="EXAM-02">Đề thi 02 — EXAM-02</option>
                <option value="EXAM-03">Đề thi 03 — EXAM-03</option>
                <option value="CURRICULUM">Tự kiểm tra Giáo trình (72 câu)</option>
                <option value="WRONG">Câu từng trả lời sai ({wrongIds.size})</option>
                <option value="UNSEEN">Câu chưa từng làm</option>
              </select>

              <select value={chapterFilter} onChange={(e) => { setChapterFilter(e.target.value); setCurrentIdx(0); setSelectedChoice(null); setSubmittedPractice(false); }}>
                <option value="ALL">Mọi chương (Ch.1–Ch.8)</option>
                {CHAPTERS.filter((c) => !c.isExamBranch).map((c) => (
                  <option key={c.id} value={c.id}>{c.shortLabel}: {c.title}</option>
                ))}
              </select>

              <select value={difficultyFilter} onChange={(e) => { setDifficultyFilter(e.target.value); setCurrentIdx(0); setSelectedChoice(null); setSubmittedPractice(false); }}>
                <option value="ALL">Mọi mức độ khó</option>
                <option value="Cơ bản">Cơ bản</option>
                <option value="Trung bình">Trung bình</option>
                <option value="Khó">Khó</option>
              </select>

              <span className="quiz-counter">
                {practiceList.length > 0 ? `Câu ${currentIdx + 1} / ${practiceList.length}` : '0 câu phù hợp'}
              </span>
            </div>

            {currentQuestion ? (
              <div className="quiz-card">
                <div className="quiz-meta-row">
                  <span className={`exam-tag ${currentQuestion.isOriginalQuestion ? 'orig' : 'curr'}`}>
                    {currentQuestion.id} · {currentQuestion.isOriginalQuestion ? 'Đề thi gốc' : 'Giáo trình'}
                  </span>
                  <span className="mm-pill">{CHAPTER_MAP[currentQuestion.chapterId]?.shortLabel} · {currentQuestion.weekId}</span>
                  <span className="mm-pill">{currentQuestion.cognitiveLevel}</span>
                  <span className="mm-pill">{currentQuestion.difficulty}</span>
                </div>

                <h3 className="quiz-question-text">{currentQuestion.content}</h3>
                {currentQuestion.codeSnippet && (
                  <pre className="dp-code-pre">{currentQuestion.codeSnippet}</pre>
                )}

                <div className="quiz-options">
                  {(currentQuestion.options ?? []).map((opt) => {
                    const isPicked = selectedChoice === opt;
                    const isRight = submittedPractice && opt === currentQuestion.correctAnswer;
                    const isWrongPick = submittedPractice && isPicked && opt !== currentQuestion.correctAnswer;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={submittedPractice}
                        className={`quiz-opt ${isPicked ? 'picked' : ''} ${isRight ? 'correct' : ''} ${isWrongPick ? 'wrong' : ''}`}
                        onClick={() => setSelectedChoice(opt)}
                      >
                        <span>{opt}</span>
                        {isRight && <CheckCircle2 size={16} />}
                        {isWrongPick && <XCircle size={16} />}
                      </button>
                    );
                  })}
                </div>

                <div className="quiz-footer-actions">
                  {!submittedPractice ? (
                    <button
                      type="button"
                      className="btn-primary"
                      disabled={!selectedChoice}
                      onClick={handleCheckPractice}
                    >
                      Kiểm tra đáp án
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => {
                        setCurrentIdx((i) => (i + 1) % practiceList.length);
                        setSelectedChoice(null);
                        setSubmittedPractice(false);
                      }}
                    >
                      Câu tiếp theo →
                    </button>
                  )}

                  <div className="quiz-nav-group">
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={currentIdx === 0}
                      onClick={() => {
                        setCurrentIdx((i) => Math.max(0, i - 1));
                        setSelectedChoice(null);
                        setSubmittedPractice(false);
                      }}
                    >
                      ← Trước
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={currentIdx >= practiceList.length - 1}
                      onClick={() => {
                        setCurrentIdx((i) => Math.min(practiceList.length - 1, i + 1));
                        setSelectedChoice(null);
                        setSubmittedPractice(false);
                      }}
                    >
                      Sau →
                    </button>
                  </div>
                </div>

                {submittedPractice && (
                  <div className={`quiz-explanation ${selectedChoice === currentQuestion.correctAnswer ? 'ok' : 'err'}`}>
                    <div className="quiz-exp-head">
                      <strong>
                        {selectedChoice === currentQuestion.correctAnswer ? 'Chính xác!' : 'Chưa đúng — Xem giải thích:'}
                      </strong>
                      <span className="muted">
                        Nguồn: {currentQuestion.sourceReference} ({currentQuestion.answerSource === 'official-key' ? 'Đáp án chuẩn' : 'Đối chiếu giáo trình'})
                      </span>
                    </div>
                    <p>{currentQuestion.explanation}</p>
                    {currentQuestion.solutionSteps && (
                      <ol>
                        {currentQuestion.solutionSteps.map((s, i) => <li key={i}>{s}</li>)}
                      </ol>
                    )}
                    <div className="dp-chip-list" style={{ marginTop: 8 }}>
                      {currentQuestion.relatedNodeIds.map((nid) => (
                        <button
                          key={nid}
                          type="button"
                          className="dp-mini-btn primary"
                          onClick={() => {
                            onJumpToNode(nid);
                            onClose();
                          }}
                        >
                          <MapPin size={13} /> Ôn lại node {nid} trên Mindmap
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="empty-state">Không có câu hỏi nào phù hợp bộ lọc hiện tại.</div>
            )}
          </div>
        )}

        {/* MOCK EXAM TAB */}
        {tab === 'mock' && (
          <div className="quiz-body">
            {!mockRunning && !mockFinished && (
              <div className="mock-setup-card">
                <h3>Cấu hình bài thi thử chuẩn phòng máy</h3>
                <p className="muted">Không hiển thị đáp án trong quá trình làm bài. Đồng hồ đếm ngược tự động nộp bài khi hết giờ và phân tích điểm yếu theo từng chương.</p>
                <div className="mock-setup-grid">
                  <label>
                    <span>Chọn nguồn đề</span>
                    <select value={mockSource} onChange={(e) => setMockSource(e.target.value as typeof mockSource)}>
                      <option value="MIXED">Trộn ngẫu nhiên từ 3 đề gốc (EXAM-01/02/03)</option>
                      <option value="EXAM-01">Đề thi 01 (EXAM-01)</option>
                      <option value="EXAM-02">Đề thi 02 (EXAM-02)</option>
                      <option value="EXAM-03">Đề thi 03 (EXAM-03)</option>
                    </select>
                  </label>
                  <label>
                    <span>Số lượng câu hỏi</span>
                    <select value={mockCount} onChange={(e) => setMockCount(Number(e.target.value))}>
                      <option value={10}>10 câu (15 phút — luyện nhanh)</option>
                      <option value={20}>20 câu (30 phút — chuẩn giữa kỳ)</option>
                      <option value={40}>40 câu (60 phút — chuẩn cuối kỳ)</option>
                    </select>
                  </label>
                </div>
                <button type="button" className="btn-primary" onClick={startMockExam}>
                  <Target size={15} /> Bắt đầu thi thử ngay
                </button>
              </div>
            )}

            {mockRunning && mockQuestions[mockCursor] && (
              <div className="mock-active">
                <div className="mock-topbar">
                  <span className="mock-timer"><Clock size={15} /> {formatClock(secondsLeft)}</span>
                  <span>Đã làm: <strong>{Object.keys(mockAnswers).length} / {mockQuestions.length}</strong></span>
                  <button
                    type="button"
                    className={`dp-mini-btn ${mockFlagged.has(mockQuestions[mockCursor].id) ? 'primary' : ''}`}
                    onClick={() => {
                      const qid = mockQuestions[mockCursor].id;
                      setMockFlagged((prev) => {
                        const next = new Set(prev);
                        if (next.has(qid)) next.delete(qid);
                        else next.add(qid);
                        return next;
                      });
                    }}
                  >
                    <Flag size={13} /> Đánh dấu xem lại
                  </button>
                  <button type="button" className="btn-primary" onClick={finishMockExam}>
                    Nộp bài
                  </button>
                </div>

                <div className="mock-grid-palette">
                  {mockQuestions.map((q, idx) => (
                    <button
                      key={q.id}
                      type="button"
                      className={`mock-num ${idx === mockCursor ? 'current' : ''} ${mockAnswers[q.id] ? 'answered' : ''} ${mockFlagged.has(q.id) ? 'flagged' : ''}`}
                      onClick={() => setMockCursor(idx)}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>

                <div className="quiz-card">
                  <div className="quiz-meta-row">
                    <span className="exam-tag orig">Câu {mockCursor + 1} / {mockQuestions.length}</span>
                    <span className="mm-pill">{CHAPTER_MAP[mockQuestions[mockCursor].chapterId]?.shortLabel}</span>
                  </div>
                  <h3 className="quiz-question-text">{mockQuestions[mockCursor].content}</h3>
                  {mockQuestions[mockCursor].codeSnippet && (
                    <pre className="dp-code-pre">{mockQuestions[mockCursor].codeSnippet}</pre>
                  )}
                  <div className="quiz-options">
                    {(mockQuestions[mockCursor].options ?? []).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className={`quiz-opt ${mockAnswers[mockQuestions[mockCursor].id] === opt ? 'picked' : ''}`}
                        onClick={() =>
                          setMockAnswers((prev) => ({ ...prev, [mockQuestions[mockCursor].id]: opt }))
                        }
                      >
                        <span>{opt}</span>
                      </button>
                    ))}
                  </div>
                  <div className="quiz-footer-actions">
                    <button type="button" className="btn-secondary" disabled={mockCursor === 0} onClick={() => setMockCursor((c) => c - 1)}>
                      ← Câu trước
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={mockCursor >= mockQuestions.length - 1}
                      onClick={() => setMockCursor((c) => c + 1)}
                    >
                      Câu sau →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {mockFinished && mockSummary && (
              <div className="mock-result">
                <div className="mock-score-hero">
                  <div className="mock-score-big">{mockSummary.correct} / {mockSummary.total}</div>
                  <div>
                    <h3>Kết quả thi thử: {mockSummary.percent}% ({(mockSummary.correct / Math.max(1, mockSummary.total) * 10).toFixed(2)} / 10 điểm)</h3>
                    <p className="muted">Các câu sai đã được tự động ghi nhận vào danh sách Smart Review.</p>
                  </div>
                  <button type="button" className="btn-secondary" onClick={() => setMockFinished(false)}>
                    <RotateCcw size={14} /> Thi đề mới
                  </button>
                </div>

                {mockSummary.weakNodeIds.length > 0 && (
                  <div className="dp-section">
                    <h4>Gợi ý node Mindmap cần học lại ngay:</h4>
                    <div className="dp-chip-list">
                      {mockSummary.weakNodeIds.map((nid) => (
                        <button
                          key={nid}
                          type="button"
                          className="dp-link-chip code"
                          onClick={() => {
                            onJumpToNode(nid);
                            onClose();
                          }}
                        >
                          <MapPin size={12} /> {nid}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mock-review-list">
                  {mockQuestions.map((q, idx) => {
                    const picked = mockAnswers[q.id];
                    const ok = picked === q.correctAnswer;
                    return (
                      <div key={q.id} className={`mock-review-row ${ok ? 'ok' : 'err'}`}>
                        <div>
                          <strong>Câu {idx + 1} ({q.id}):</strong> {q.content}
                        </div>
                        <div className="muted">
                          Bạn chọn: <strong>{picked || '(Bỏ trống)'}</strong> · Đáp án: <strong>{String(q.correctAnswer)}</strong>
                        </div>
                        <p>{q.explanation}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
