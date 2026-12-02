import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  HelpCircle,
  MapPin,
  Maximize2,
  Minimize2,
  RotateCcw,
  Target,
  X,
} from 'lucide-react';
import type { CodeAttemptRecord, CodeTypingExercise } from '@/types';
import { CODE_EXERCISES } from '@/data/exercises';
import { CHAPTER_MAP } from '@/data';
import { compareTypedCode } from '@/features/code-typing/diffEngine';

type CodeMode = 'read' | 'copy' | 'memory' | 'fill-blank' | 'debug' | 'output' | 'explain' | 'free';

const MODES: Array<{ id: CodeMode; label: string }> = [
  { id: 'read', label: 'Đọc hiểu' },
  { id: 'copy', label: 'Gõ lại (Copy)' },
  { id: 'memory', label: 'Gõ trí nhớ' },
  { id: 'fill-blank', label: 'Điền khuyết' },
  { id: 'debug', label: 'Sửa lỗi' },
  { id: 'output', label: 'Đoán đầu ra' },
  { id: 'explain', label: 'Giải thích dòng' },
  { id: 'free', label: 'Tự viết code' },
];

interface CodeTypingModalProps {
  initialExerciseId?: string;
  codeAttempts: CodeAttemptRecord[];
  onRecordAttempt: (attempt: Omit<CodeAttemptRecord, 'id' | 'timestamp'>) => void;
  onJumpToNode: (nodeId: string) => void;
  onClose: () => void;
}

export function CodeTypingModal({
  initialExerciseId,
  codeAttempts,
  onRecordAttempt,
  onJumpToNode,
  onClose,
}: CodeTypingModalProps) {
  const [selectedId, setSelectedId] = useState<string>(
    initialExerciseId && CODE_EXERCISES.some((e) => e.id === initialExerciseId)
      ? initialExerciseId
      : CODE_EXERCISES[0].id
  );
  const [mode, setMode] = useState<CodeMode>('copy');
  const [typed, setTyped] = useState('');
  const [memoryHidden, setMemoryHidden] = useState(false);
  const [fillValues, setFillValues] = useState<string[]>([]);
  const [debugInput, setDebugInput] = useState('');
  const [outputInput, setOutputInput] = useState('');
  const [explainInput, setExplainInput] = useState('');
  const [freeInput, setFreeInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [filterPriority, setFilterPriority] = useState<'all' | 'critical'>('all');
  const editorRef = useRef<HTMLTextAreaElement | null>(null);

  const exercise: CodeTypingExercise = useMemo(
    () => CODE_EXERCISES.find((e) => e.id === selectedId) ?? CODE_EXERCISES[0],
    [selectedId]
  );

  const filteredList = useMemo(
    () =>
      filterPriority === 'critical'
        ? CODE_EXERCISES.filter((e) => e.priority === 'critical')
        : CODE_EXERCISES,
    [filterPriority]
  );

  // Reset inputs when switching exercise or mode
  useEffect(() => {
    setTyped('');
    setMemoryHidden(false);
    setFillValues(exercise.fillBlankAnswers.map(() => ''));
    setDebugInput(exercise.buggyCode);
    setOutputInput('');
    setExplainInput('');
    setFreeInput('');
    setShowHint(false);
    setShowAnswer(false);
    setFeedbackMsg(null);
    setStartedAt(null);
    setElapsedSec(0);
  }, [exercise, mode]);

  useEffect(() => {
    if (!startedAt) return;
    const id = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startedAt) / 1000));
    }, 500);
    return () => clearInterval(id);
  }, [startedAt]);

  const diff = useMemo(
    () => compareTypedCode(exercise.referenceCode, typed),
    [exercise.referenceCode, typed]
  );

  const handleKeyDownTab = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
    value: string,
    setter: (v: string) => void
  ) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = `${value.slice(0, start)}    ${value.slice(end)}`;
      setter(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  const getMasteryLabel = (exId: string) => {
    const atts = codeAttempts.filter((a) => a.exerciseId === exId);
    if (!atts.length) return 'Chưa luyện';
    const passedCount = atts.filter((a) => a.passed).length;
    if (passedCount >= 2) return 'Thành thạo';
    if (passedCount === 1) return 'Đã gõ đạt';
    return 'Đang luyện';
  };

  const handleSubmit = () => {
    const durationMs = startedAt ? Date.now() - startedAt : 1000;

    if (mode === 'copy' || mode === 'memory') {
      const passed = diff.isExactMatch || (diff.accuracy >= 95 && diff.missingChars === 0 && diff.extraChars === 0);
      onRecordAttempt({
        exerciseId: exercise.id,
        nodeId: exercise.nodeId,
        chapterId: exercise.chapterId,
        mode,
        accuracy: diff.accuracy,
        correctChars: diff.correctChars,
        wrongChars: diff.wrongChars,
        errors: diff.wrongChars + diff.extraChars + diff.missingChars,
        durationMs,
        passed,
      });
      setFeedbackMsg(
        passed
          ? `Xuất sắc! Độ chính xác ${diff.accuracy}% trong ${Math.max(1, Math.round(durationMs / 1000))} giây.`
          : `Độ chính xác ${diff.accuracy}% (sai ${diff.wrongChars}, thiếu ${diff.missingChars}, thừa ${diff.extraChars}). Hãy sửa các ký tự màu đỏ và nộp lại!`
      );
      return;
    }

    if (mode === 'fill-blank') {
      const total = exercise.fillBlankAnswers.length;
      let ok = 0;
      exercise.fillBlankAnswers.forEach((ans, idx) => {
        if ((fillValues[idx] ?? '').trim() === ans.trim()) ok += 1;
      });
      const accuracy = Math.round((ok / total) * 100);
      const passed = ok === total;
      onRecordAttempt({
        exerciseId: exercise.id,
        nodeId: exercise.nodeId,
        chapterId: exercise.chapterId,
        mode: 'fill-blank',
        accuracy,
        correctChars: ok,
        wrongChars: total - ok,
        errors: total - ok,
        durationMs,
        passed,
      });
      setFeedbackMsg(
        passed
          ? `Đúng trọn vẹn ${ok}/${total} chỗ trống!`
          : `Đúng ${ok}/${total} chỗ trống. Nhấn "Xem gợi ý / Đáp án" để đối chiếu.`
      );
      return;
    }

    if (mode === 'debug') {
      const normRef = exercise.referenceCode.replace(/\s+/g, '');
      const normUser = debugInput.replace(/\s+/g, '');
      const passed = normUser === normRef || exercise.fillBlankAnswers.every((tok) => debugInput.includes(tok));
      onRecordAttempt({
        exerciseId: exercise.id,
        nodeId: exercise.nodeId,
        chapterId: exercise.chapterId,
        mode: 'debug',
        accuracy: passed ? 100 : 50,
        correctChars: passed ? 1 : 0,
        wrongChars: passed ? 0 : 1,
        errors: passed ? 0 : 1,
        durationMs,
        passed,
      });
      setFeedbackMsg(
        passed
          ? 'Đã khắc phục lỗi cú pháp/logic chính xác theo tiêu chí tĩnh!'
          : `Chưa khớp bản sửa chuẩn. Gợi ý: ${exercise.bugHint}`
      );
      return;
    }

    if (mode === 'output') {
      const clean = (s: string) => s.toLowerCase().replace(/\s+/g, '');
      const passed = clean(outputInput) === clean(exercise.outputAnswer);
      onRecordAttempt({
        exerciseId: exercise.id,
        nodeId: exercise.nodeId,
        chapterId: exercise.chapterId,
        mode: 'output',
        accuracy: passed ? 100 : 0,
        correctChars: passed ? 1 : 0,
        wrongChars: passed ? 0 : 1,
        errors: passed ? 0 : 1,
        durationMs,
        passed,
      });
      setFeedbackMsg(
        passed
          ? `Chính xác! Đầu ra là: ${exercise.outputAnswer}`
          : `Chưa chính xác. Đáp án đúng là: ${exercise.outputAnswer}`
      );
      return;
    }

    if (mode === 'explain') {
      const passed = explainInput.trim().length >= 15;
      onRecordAttempt({
        exerciseId: exercise.id,
        nodeId: exercise.nodeId,
        chapterId: exercise.chapterId,
        mode: 'explain',
        accuracy: passed ? 100 : 0,
        correctChars: passed ? 1 : 0,
        wrongChars: 0,
        errors: 0,
        durationMs,
        passed,
      });
      setShowAnswer(true);
      setFeedbackMsg('Đã ghi nhận câu giải thích — hãy tự đối chiếu với đáp án tham khảo bên dưới.');
      return;
    }

    if (mode === 'free') {
      const passed = freeInput.trim().length >= 15;
      onRecordAttempt({
        exerciseId: exercise.id,
        nodeId: exercise.nodeId,
        chapterId: exercise.chapterId,
        mode: 'free',
        accuracy: passed ? 100 : 0,
        correctChars: passed ? 1 : 0,
        wrongChars: 0,
        errors: 0,
        durationMs,
        passed,
      });
      setShowAnswer(true);
      setFeedbackMsg(
        'Lưu ý: Chế độ tự viết code đánh giá theo tiêu chí tĩnh và đáp án tham khảo (không thực thi Python runtime trên server).'
      );
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Code Typing Challenge">
      <div className={`modal-shell code-modal ${isFullscreen ? 'fullscreen' : ''}`} data-no-highlight="true">
        <div className="modal-header">
          <div className="modal-title-group">
            <Code2 size={20} />
            <div>
              <h2>Code Typing Challenge — Luyện gõ &amp; ghi nhớ code KHDL</h2>
              <p className="modal-sub">Gõ chủ động để nhớ cú pháp Python, NumPy, Pandas, Matplotlib, SQL &amp; Scikit-learn</p>
            </div>
          </div>
          <div className="modal-head-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setIsFullscreen((v) => !v)}
              title={isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
            >
              {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            </button>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Đóng">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="code-modal-body">
          {/* Exercise List Sidebar */}
          <aside className="code-sidebar">
            <div className="code-sidebar-filter">
              <button
                type="button"
                className={`pill-btn ${filterPriority === 'all' ? 'active' : ''}`}
                onClick={() => setFilterPriority('all')}
              >
                Tất cả ({CODE_EXERCISES.length})
              </button>
              <button
                type="button"
                className={`pill-btn red ${filterPriority === 'critical' ? 'active' : ''}`}
                onClick={() => setFilterPriority('critical')}
              >
                <Target size={12} /> Trọng tâm
              </button>
            </div>
            <div className="code-ex-list">
              {filteredList.map((ex) => {
                const ch = CHAPTER_MAP[ex.chapterId];
                const mastery = getMasteryLabel(ex.id);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    className={`code-ex-item ${ex.id === exercise.id ? 'active' : ''} ${ex.priority === 'critical' ? 'critical' : ''}`}
                    onClick={() => setSelectedId(ex.id)}
                  >
                    <div className="code-ex-top">
                      <span className="mini-ch-tag" style={{ backgroundColor: ch?.color }}>
                        {ch?.shortLabel}
                      </span>
                      <span className={`mastery-mini ${mastery === 'Thành thạo' ? 'done' : ''}`}>{mastery}</span>
                    </div>
                    <div className="code-ex-name">{ex.title}</div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Workspace */}
          <main className="code-workspace">
            <div className="code-ws-head">
              <div>
                <h3>{exercise.title}</h3>
                <p className="muted">{exercise.goal}</p>
              </div>
              <button
                type="button"
                className="dp-mini-btn"
                onClick={() => {
                  onJumpToNode(exercise.nodeId);
                  onClose();
                }}
              >
                <MapPin size={13} /> Về node Mindmap
              </button>
            </div>

            <div className="mode-tabs">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`mode-tab ${mode === m.id ? 'active' : ''}`}
                  onClick={() => setMode(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* READ MODE */}
            {mode === 'read' && (
              <div className="code-panel">
                <pre className="dp-code-pre">{exercise.referenceCode}</pre>
                <div className="dp-output-box">
                  <strong>Đầu vào:</strong> {exercise.inputDescription} · <strong>Đầu ra:</strong> <code>{exercise.expectedOutput}</code>
                </div>
                <ul className="dp-line-expl">
                  {exercise.explanationLines.map((l, i) => (
                    <li key={i}>
                      <code>{l.line}</code> — {l.explanation}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* COPY & MEMORY TYPING MODES */}
            {(mode === 'copy' || mode === 'memory') && (
              <div className="code-panel">
                {mode === 'memory' && (
                  <div className="memory-banner">
                    <span>
                      {memoryHidden
                        ? 'Code mẫu đang được ẨN — hãy gõ lại từ trí nhớ!'
                        : 'Đọc kỹ đoạn code mẫu bên dưới, sau đó nhấn "Bắt đầu gõ trí nhớ" để ẩn đi.'}
                    </span>
                    <button
                      type="button"
                      className="dp-mini-btn primary"
                      onClick={() => {
                        setMemoryHidden((v) => !v);
                        if (!memoryHidden) {
                          setTyped('');
                          setStartedAt(Date.now());
                          editorRef.current?.focus();
                        }
                      }}
                    >
                      {memoryHidden ? <Eye size={13} /> : <EyeOff size={13} />}
                      {memoryHidden ? 'Hiện code mẫu' : 'Ẩn code & Gõ ngay'}
                    </button>
                  </div>
                )}

                {(!memoryHidden || mode === 'copy') && (
                  <div className="typing-diff-box" aria-label="So sánh từng ký tự theo thời gian thực">
                    <div className="typing-diff-label">
                      So sánh trực tiếp (Xanh = đúng · Đỏ = sai/thừa · Xám = chưa gõ):
                    </div>
                    <pre className="typing-diff-pre">
                      {diff.chars.map((c, idx) => (
                        <span key={idx} className={`tc-${c.state}`}>
                          {c.char === '\n' ? (c.state === 'wrong' ? '↵\n' : '\n') : c.char}
                        </span>
                      ))}
                    </pre>
                  </div>
                )}

                <div className="typing-stats-row">
                  <span>Độ chính xác: <strong>{diff.accuracy}%</strong></span>
                  <span>Hoàn thành: <strong>{diff.completionPercent}%</strong></span>
                  <span>Đúng: <strong className="ok">{diff.correctChars}</strong></span>
                  <span>Sai: <strong className="err">{diff.wrongChars}</strong></span>
                  <span>Thiếu: <strong>{diff.missingChars}</strong></span>
                  <span>Thừa: <strong className="err">{diff.extraChars}</strong></span>
                  <span>Thời gian: <strong>{elapsedSec}s</strong></span>
                </div>

                <textarea
                  ref={editorRef}
                  className="code-editor-surface"
                  rows={Math.max(5, exercise.referenceCode.split('\n').length + 1)}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoCorrect="off"
                  value={typed}
                  placeholder="Gõ chính xác đoạn code tại đây (hỗ trợ phím Tab để thụt lề 4 dấu cách)..."
                  onChange={(e) => {
                    if (!startedAt) setStartedAt(Date.now());
                    setTyped(e.target.value);
                  }}
                  onKeyDown={(e) => handleKeyDownTab(e, typed, setTyped)}
                />
              </div>
            )}

            {/* FILL IN THE BLANK */}
            {mode === 'fill-blank' && (
              <div className="code-panel">
                <p className="muted">Điền chính xác các từ khóa/tham số bị ẩn (ký hiệu <code>___</code>) theo thứ tự:</p>
                <pre className="dp-code-pre">{exercise.fillBlankTemplate}</pre>
                <div className="fill-blanks-grid">
                  {exercise.fillBlankAnswers.map((_, idx) => (
                    <label key={idx} className="fill-blank-field">
                      <span>Chỗ trống #{idx + 1}</span>
                      <input
                        type="text"
                        value={fillValues[idx] ?? ''}
                        onChange={(e) => {
                          if (!startedAt) setStartedAt(Date.now());
                          setFillValues((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)));
                        }}
                        placeholder="Nhập từ khóa..."
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* DEBUG MODE */}
            {mode === 'debug' && (
              <div className="code-panel">
                <p className="muted">Đoạn code sau chứa lỗi cú pháp hoặc lỗi logic. Hãy sửa trực tiếp cho đúng:</p>
                <textarea
                  className="code-editor-surface"
                  rows={6}
                  spellCheck={false}
                  value={debugInput}
                  onChange={(e) => {
                    if (!startedAt) setStartedAt(Date.now());
                    setDebugInput(e.target.value);
                  }}
                  onKeyDown={(e) => handleKeyDownTab(e, debugInput, setDebugInput)}
                />
                {showHint && <div className="hint-box">Gợi ý sửa lỗi: {exercise.bugHint}</div>}
              </div>
            )}

            {/* OUTPUT PREDICTION */}
            {mode === 'output' && (
              <div className="code-panel">
                <pre className="dp-code-pre">{exercise.referenceCode}</pre>
                <p><strong>Câu hỏi dự đoán đầu ra:</strong> {exercise.outputQuestion}</p>
                <input
                  type="text"
                  className="text-input-full"
                  value={outputInput}
                  onChange={(e) => {
                    if (!startedAt) setStartedAt(Date.now());
                    setOutputInput(e.target.value);
                  }}
                  placeholder="Nhập kết quả bạn dự đoán..."
                />
              </div>
            )}

            {/* CODE EXPLANATION */}
            {mode === 'explain' && (
              <div className="code-panel">
                <p><strong>Hãy giải thích ý nghĩa dòng lệnh sau:</strong></p>
                <pre className="dp-code-pre">{exercise.explainTargetLine}</pre>
                <textarea
                  className="dp-note-textarea"
                  rows={3}
                  value={explainInput}
                  onChange={(e) => setExplainInput(e.target.value)}
                  placeholder="Viết giải thích bằng lời của bạn..."
                />
              </div>
            )}

            {/* FREE CODING */}
            {mode === 'free' && (
              <div className="code-panel">
                <p><strong>Đề bài tự viết code:</strong> {exercise.freeCodingPrompt}</p>
                <div className="static-criteria-box">
                  <strong>Tiêu chí tự kiểm tra tĩnh:</strong>
                  <ul>
                    {exercise.staticCriteria.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
                <textarea
                  className="code-editor-surface"
                  rows={6}
                  spellCheck={false}
                  value={freeInput}
                  onChange={(e) => setFreeInput(e.target.value)}
                  onKeyDown={(e) => handleKeyDownTab(e, freeInput, setFreeInput)}
                  placeholder="Viết lời giải Python/SQL của bạn tại đây..."
                />
              </div>
            )}

            {/* Action Buttons */}
            {mode !== 'read' && (
              <div className="code-action-row">
                <button type="button" className="btn-primary" onClick={handleSubmit}>
                  <CheckCircle2 size={15} /> Kiểm tra &amp; Lưu kết quả
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setTyped('');
                    setFillValues(exercise.fillBlankAnswers.map(() => ''));
                    setDebugInput(exercise.buggyCode);
                    setFeedbackMsg(null);
                    setStartedAt(null);
                    setElapsedSec(0);
                  }}
                >
                  <RotateCcw size={14} /> Làm lại
                </button>
                <button type="button" className="btn-secondary" onClick={() => setShowHint((v) => !v)}>
                  <HelpCircle size={14} /> Gợi ý
                </button>
                <button type="button" className="btn-secondary" onClick={() => setShowAnswer((v) => !v)}>
                  <Eye size={14} /> {showAnswer ? 'Ẩn đáp án' : 'Xem đáp án'}
                </button>
              </div>
            )}

            {feedbackMsg && <div className="feedback-banner">{feedbackMsg}</div>}

            {showAnswer && (
              <div className="answer-ref-box">
                <strong>Đáp án tham khảo:</strong>
                {mode === 'fill-blank' && (
                  <p>Thứ tự điền: <code>{exercise.fillBlankAnswers.join(' , ')}</code></p>
                )}
                {mode === 'output' && <p>Đầu ra đúng: <code>{exercise.outputAnswer}</code></p>}
                {mode === 'explain' && <p>{exercise.explainReference}</p>}
                <pre className="dp-code-pre">{exercise.referenceCode}</pre>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
