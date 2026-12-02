import { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Code2,
  Copy,
  Eye,
  EyeOff,
  FileQuestion,
  Link2,
  Pencil,
  Pin,
  Plus,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ContentBlock,
  HighlightColor,
  KnowledgeNode,
  MasteryStatus,
  PersonalNote,
  TextHighlight,
} from '@/types';
import { ALL_NODES_MAP, CHAPTER_MAP } from '@/data';
import { QUESTION_MAP } from '@/data/questions';
import { AppIcon } from '@/components/common/Icon';
import { FormulaView } from '@/components/common/FormulaView';
import { HighlightableText } from '@/components/common/HighlightableText';
import { VisualDiagram } from '@/components/common/VisualDiagram';

const MASTERY_LABELS: Array<{ value: MasteryStatus; label: string }> = [
  { value: 0, label: 'Chưa học' },
  { value: 1, label: 'Đã đọc' },
  { value: 2, label: 'Đang học' },
  { value: 3, label: 'Đã hiểu' },
  { value: 4, label: 'Cần ôn lại' },
  { value: 5, label: 'Thành thạo' },
];

interface DetailPanelProps {
  node: KnowledgeNode;
  status: MasteryStatus;
  isBookmarked: boolean;
  notes: PersonalNote[];
  highlights: TextHighlight[];
  autoHighlight: boolean;
  defaultHighlightColor: HighlightColor;
  onClose: () => void;
  onNavigateNode: (nodeId: string) => void;
  onChangeStatus: (nodeId: string, chapterId: string, status: MasteryStatus) => void;
  onToggleBookmark: (nodeId: string, chapterId: string) => void;
  onAddNote: (nodeId: string, chapterId: string, content: string) => void;
  onUpdateNote: (note: PersonalNote, content: string) => void;
  onTogglePinNote: (note: PersonalNote) => void;
  onDeleteNote: (noteId: string) => void;
  onCreateHighlight: (hl: Omit<TextHighlight, 'id' | 'createdAt' | 'updatedAt'>, rect: DOMRect) => void;
  onSelectHighlight: (hl: TextHighlight, rect: DOMRect) => void;
  onOpenCodeExercise: (exerciseId: string) => void;
  onOpenQuizQuestion: (questionId: string) => void;
  onFocusBranch: (nodeId: string) => void;
}

export function DetailPanel({
  node,
  status,
  isBookmarked,
  notes,
  highlights,
  autoHighlight,
  defaultHighlightColor,
  onClose,
  onNavigateNode,
  onChangeStatus,
  onToggleBookmark,
  onAddNote,
  onUpdateNote,
  onTogglePinNote,
  onDeleteNote,
  onCreateHighlight,
  onSelectHighlight,
  onOpenCodeExercise,
  onOpenQuizQuestion,
  onFocusBranch,
}: DetailPanelProps) {
  const [activeRecallMask, setActiveRecallMask] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [noteInput, setNoteInput] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showExamEvidence, setShowExamEvidence] = useState(false);

  const chapter = CHAPTER_MAP[node.chapterId];
  const nodeNotes = notes
    .filter((n) => n.nodeId === node.id)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);

  const copyText = (text: string, id: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1500);
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isMasked = (id: string) => activeRecallMask && !revealedIds.has(id);

  const renderBlock = (block: ContentBlock) => {
    const masked = isMasked(block.id);

    if (block.kind === 'svg' && block.visualizationId) {
      return (
        <div key={block.id} className="dp-block dp-block-svg">
          {block.title && <h4 className="dp-block-title">{block.title}</h4>}
          <VisualDiagram id={block.visualizationId} />
        </div>
      );
    }

    if (block.kind === 'formula' && block.formula) {
      const f = block.formula;
      return (
        <div key={block.id} className="dp-block dp-block-formula">
          <div className="dp-block-head">
            <h4 className="dp-block-title">{f.name}</h4>
            <div className="dp-inline-actions">
              <button
                type="button"
                className="dp-mini-btn"
                onClick={() => copyText(f.latex, block.id)}
                title="Sao chép LaTeX"
              >
                {copiedId === block.id ? <Check size={13} /> : <Copy size={13} />} LaTeX
              </button>
            </div>
          </div>

          <div
            className={`dp-formula-box ${masked ? 'recall-blur' : ''}`}
            onClick={() => masked && toggleReveal(block.id)}
          >
            <FormulaView latex={f.latex} displayMode />
            {masked && <span className="recall-hint">Nhấn để mở công thức</span>}
          </div>

          <ul className="dp-var-list">
            {f.variables.map((v, i) => (
              <li key={i}>
                <FormulaView latex={v.symbol} displayMode={false} />:{' '}
                <HighlightableText
                  nodeId={node.id}
                  chapterId={node.chapterId}
                  blockId={`${block.id}-v${i}`}
                  text={v.meaning}
                  highlights={highlights}
                  autoHighlight={autoHighlight}
                  defaultColor={defaultHighlightColor}
                  onCreateHighlight={onCreateHighlight}
                  onSelectHighlight={onSelectHighlight}
                />
              </li>
            ))}
          </ul>

          <p className="dp-sub-note">
            <strong>Điều kiện &amp; Ý nghĩa:</strong>{' '}
            <HighlightableText
              nodeId={node.id}
              chapterId={node.chapterId}
              blockId={`${block.id}-cond`}
              text={`${f.conditions} ${f.interpretation}`}
              highlights={highlights}
              autoHighlight={autoHighlight}
              defaultColor={defaultHighlightColor}
              onCreateHighlight={onCreateHighlight}
              onSelectHighlight={onSelectHighlight}
            />
          </p>

          <div className="dp-worked-box">
            <strong>Ví dụ thay số:</strong> {f.workedExample.input}
            <ol>
              {f.workedExample.steps.map((st, idx) => (
                <li key={idx}>{st}</li>
              ))}
            </ol>
            <div className="dp-worked-result">Kết quả: {f.workedExample.result}</div>
          </div>

          {f.commonMistakes.length > 0 && (
            <div className="dp-warning-inline">
              <strong>Lỗi tính toán hay gặp:</strong> {f.commonMistakes.join(' · ')}
            </div>
          )}
        </div>
      );
    }

    if (block.kind === 'algorithm' && block.algorithm) {
      const alg = block.algorithm;
      return (
        <div key={block.id} className="dp-block dp-block-algo">
          <h4 className="dp-block-title">{alg.name}</h4>
          <p className="dp-para">
            <strong>Mục tiêu:</strong> {alg.goal}
          </p>
          <p className="dp-para">
            <strong>Nguyên lý:</strong>{' '}
            <HighlightableText
              nodeId={node.id}
              chapterId={node.chapterId}
              blockId={`${block.id}-princ`}
              text={alg.principle}
              highlights={highlights}
              autoHighlight={autoHighlight}
              defaultColor={defaultHighlightColor}
              onCreateHighlight={onCreateHighlight}
              onSelectHighlight={onSelectHighlight}
            />
          </p>
          <div className="dp-kv-grid">
            <div><strong>Input:</strong> {alg.input}</div>
            <div><strong>Output:</strong> {alg.output}</div>
          </div>
          <div className={masked ? 'recall-blur' : ''} onClick={() => masked && toggleReveal(block.id)}>
            <strong>Các bước thực hiện:</strong>
            <ol className="dp-list">
              {alg.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
            <pre className="dp-code-pre">{alg.pseudocode}</pre>
          </div>
          <div className="dp-block-head" style={{ marginTop: 8 }}>
            <strong>Code Python mẫu:</strong>
            <button type="button" className="dp-mini-btn" onClick={() => copyText(alg.code, `${block.id}-code`)}>
              {copiedId === `${block.id}-code` ? <Check size={13} /> : <Copy size={13} />} Sao chép
            </button>
          </div>
          <pre className="dp-code-pre">{alg.code}</pre>
          <p className="dp-sub-note"><strong>Chạy mẫu:</strong> {alg.walkthrough}</p>
          <div className="dp-pros-cons">
            <div><strong>Ưu điểm:</strong> {alg.pros.join('; ')}</div>
            <div><strong>Nhược điểm:</strong> {alg.cons.join('; ')}</div>
          </div>
          <div className="dp-exam-hint">
            <strong>Dạng câu hỏi thi thường gặp:</strong> {alg.examPatterns.join(' · ')}
          </div>
        </div>
      );
    }

    if (block.kind === 'code' && block.codeSpec) {
      const cs = block.codeSpec;
      return (
        <div key={block.id} className="dp-block dp-block-code">
          <div className="dp-block-head">
            <h4 className="dp-block-title">{block.title ?? 'Code thực hành'}</h4>
            <div className="dp-inline-actions">
              <button type="button" className="dp-mini-btn" onClick={() => copyText(cs.code, block.id)}>
                {copiedId === block.id ? <Check size={13} /> : <Copy size={13} />} Sao chép
              </button>
              {cs.exerciseId && (
                <button
                  type="button"
                  className="dp-mini-btn primary"
                  onClick={() => onOpenCodeExercise(cs.exerciseId!)}
                >
                  <Code2 size={13} /> Luyện gõ code
                </button>
              )}
            </div>
          </div>
          <p className="dp-sub-note">{cs.goal}</p>
          <pre className={`dp-code-pre ${masked ? 'recall-blur' : ''}`} onClick={() => masked && toggleReveal(block.id)}>
            {cs.code}
          </pre>
          <div className="dp-output-box">
            <strong>Kết quả đầu ra:</strong> <code>{cs.expectedOutput}</code>
          </div>
          <ul className="dp-line-expl">
            {cs.lineExplanations.map((le, i) => (
              <li key={i}>
                <code>{le.line}</code>: {le.explanation}
              </li>
            ))}
          </ul>
          {cs.commonMistakes.length > 0 && (
            <div className="dp-warning-inline">
              <strong>Lỗi hay gặp:</strong> {cs.commonMistakes.join(' · ')}
            </div>
          )}
        </div>
      );
    }

    if ((block.kind === 'table' || block.kind === 'comparison') && block.headers && block.rows) {
      return (
        <div key={block.id} className="dp-block dp-block-table">
          {block.title && <h4 className="dp-block-title">{block.title}</h4>}
          <div className="dp-table-wrap">
            <table className="dp-table">
              <thead>
                <tr>
                  {block.headers.map((h, i) => (
                    <th key={i}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx}>
                        <HighlightableText
                          nodeId={node.id}
                          chapterId={node.chapterId}
                          blockId={`${block.id}-r${rIdx}c${cIdx}`}
                          text={cell}
                          highlights={highlights}
                          autoHighlight={autoHighlight}
                          defaultColor={defaultHighlightColor}
                          onCreateHighlight={onCreateHighlight}
                          onSelectHighlight={onSelectHighlight}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (block.kind === 'list' && block.items) {
      return (
        <div key={block.id} className="dp-block">
          {block.title && <h4 className="dp-block-title">{block.title}</h4>}
          <ul className="dp-list">
            {block.items.map((item, idx) => (
              <li key={idx}>
                <HighlightableText
                  nodeId={node.id}
                  chapterId={node.chapterId}
                  blockId={`${block.id}-li${idx}`}
                  text={item}
                  highlights={highlights}
                  autoHighlight={autoHighlight}
                  defaultColor={defaultHighlightColor}
                  onCreateHighlight={onCreateHighlight}
                  onSelectHighlight={onSelectHighlight}
                />
              </li>
            ))}
          </ul>
        </div>
      );
    }

    return (
      <div
        key={block.id}
        className={`dp-block ${block.kind === 'warning' ? 'dp-block-warning' : ''} ${block.kind === 'definition' ? 'dp-block-def' : ''} ${block.kind === 'example' ? 'dp-block-example' : ''}`}
      >
        {block.title && <h4 className="dp-block-title">{block.title}</h4>}
        {block.text && (
          <p
            className={`dp-para ${masked && block.kind === 'definition' ? 'recall-blur' : ''}`}
            onClick={() => masked && toggleReveal(block.id)}
          >
            <HighlightableText
              nodeId={node.id}
              chapterId={node.chapterId}
              blockId={block.id}
              text={block.text}
              highlights={highlights}
              autoHighlight={autoHighlight}
              defaultColor={defaultHighlightColor}
              onCreateHighlight={onCreateHighlight}
              onSelectHighlight={onSelectHighlight}
            />
          </p>
        )}
      </div>
    );
  };

  return (
    <aside className="detail-panel" aria-label={`Chi tiết kiến thức: ${node.title}`}>
      <div className="dp-header" style={{ borderBottomColor: chapter?.color ?? '#2563eb' }}>
        <div className="dp-header-top">
          <div className="dp-header-badges">
            {chapter && (
              <span className="dp-ch-badge" style={{ backgroundColor: chapter.color }}>
                {chapter.shortLabel}
              </span>
            )}
            {node.weekIds.map((w) => (
              <span key={w} className="dp-week-badge">{w}</span>
            ))}
            {node.priority === 'critical' && (
              <button
                type="button"
                className="dp-priority-badge critical"
                onClick={() => setShowExamEvidence((v) => !v)}
                title="Nhấn để xem bằng chứng đề thi"
              >
                <Target size={12} /> Trọng tâm ({node.examReferences.length} câu thi)
              </button>
            )}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Đóng bảng chi tiết">
            <X size={18} />
          </button>
        </div>

        <h3 className="dp-title">
          <AppIcon name={node.icon} size={18} style={{ color: chapter?.color }} />
          <span>{node.title}</span>
        </h3>
        {node.englishTerm && <div className="dp-en-term">{node.englishTerm}</div>}

        <div className="dp-action-bar">
          <button
            type="button"
            className={`dp-tool-btn ${isBookmarked ? 'active' : ''}`}
            onClick={() => onToggleBookmark(node.id, node.chapterId)}
          >
            {isBookmarked ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
            {isBookmarked ? 'Đã lưu' : 'Đánh dấu'}
          </button>
          <button
            type="button"
            className={`dp-tool-btn ${activeRecallMask ? 'active' : ''}`}
            onClick={() => {
              setActiveRecallMask((v) => !v);
              setRevealedIds(new Set());
            }}
            title="Ẩn định nghĩa, công thức, code để tự nhớ lại (Active Recall)"
          >
            {activeRecallMask ? <EyeOff size={14} /> : <Eye size={14} />}
            Active Recall
          </button>
          <button type="button" className="dp-tool-btn" onClick={() => onFocusBranch(node.id)}>
            <Target size={14} /> Focus nhánh
          </button>
          <button
            type="button"
            className="dp-tool-btn"
            onClick={() => copyText(`${window.location.origin}${window.location.pathname}#/node/${node.id}`, 'link')}
          >
            {copiedId === 'link' ? <Check size={14} /> : <Link2 size={14} />} Link
          </button>
        </div>

        {/* Mastery Status Bar */}
        <div className="dp-mastery-bar">
          <span className="dp-mastery-label">Mức độ thành thạo:</span>
          <div className="dp-mastery-pills">
            {MASTERY_LABELS.map((m) => (
              <button
                key={m.value}
                type="button"
                className={`mastery-pill m-${m.value} ${status === m.value ? 'active' : ''}`}
                onClick={() => onChangeStatus(node.id, node.chapterId, m.value)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="dp-scroll">
        {/* Priority Evidence Box */}
        {(showExamEvidence || node.priority === 'critical') && node.priorityReasons.length > 0 && (
          <div className="dp-evidence-box">
            <div className="dp-evidence-head">
              <Target size={14} /> <strong>Cơ sở đánh dấu trọng tâm</strong>
            </div>
            <ul>
              {node.priorityReasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Summary */}
        <div className="dp-summary-card">
          <HighlightableText
            nodeId={node.id}
            chapterId={node.chapterId}
            blockId={`${node.id}-dp-summary`}
            text={node.summary}
            highlights={highlights}
            autoHighlight={autoHighlight}
            defaultColor={defaultHighlightColor}
            onCreateHighlight={onCreateHighlight}
            onSelectHighlight={onSelectHighlight}
          />
        </div>

        {/* Content Blocks */}
        {node.contentBlocks.map(renderBlock)}

        {/* Linked Code Exercises */}
        {node.exerciseIds.length > 0 && (
          <div className="dp-section">
            <h4 className="dp-section-title"><Code2 size={15} /> Thực hành gõ code</h4>
            <div className="dp-chip-list">
              {node.exerciseIds.map((exId) => (
                <button
                  key={exId}
                  type="button"
                  className="dp-link-chip code"
                  onClick={() => onOpenCodeExercise(exId)}
                >
                  <Code2 size={13} /> Mở bài luyện: {exId}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Exam References */}
        {node.examReferences.length > 0 && (
          <div className="dp-section">
            <h4 className="dp-section-title">
              <FileQuestion size={15} /> Câu hỏi thi &amp; Tự kiểm tra liên quan ({node.examReferences.length})
            </h4>
            <div className="dp-exam-list">
              {node.examReferences.map((qId) => {
                const q = QUESTION_MAP[qId];
                if (!q) return null;
                return (
                  <button
                    key={qId}
                    type="button"
                    className="dp-exam-item"
                    onClick={() => onOpenQuizQuestion(qId)}
                  >
                    <span className={`exam-tag ${q.isOriginalQuestion ? 'orig' : 'curr'}`}>{q.id}</span>
                    <span className="exam-item-title">{q.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Related & Prerequisite Nodes */}
        {(node.prerequisiteIds.length > 0 || node.relatedNodeIds.length > 0) && (
          <div className="dp-section">
            <h4 className="dp-section-title">Liên kết kiến thức trên Mindmap</h4>
            <div className="dp-chip-list">
              {node.prerequisiteIds.map((pid) => {
                const target = ALL_NODES_MAP.get(pid);
                if (!target) return null;
                return (
                  <button
                    key={`pre-${pid}`}
                    type="button"
                    className="dp-link-chip prereq"
                    onClick={() => onNavigateNode(pid)}
                  >
                    Tiên quyết: {target.title}
                  </button>
                );
              })}
              {node.relatedNodeIds.map((rid) => {
                const target = ALL_NODES_MAP.get(rid);
                if (!target) return null;
                return (
                  <button
                    key={`rel-${rid}`}
                    type="button"
                    className="dp-link-chip"
                    onClick={() => onNavigateNode(rid)}
                  >
                    Liên quan: {target.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Personal Notes */}
        <div className="dp-section">
          <h4 className="dp-section-title">Ghi chú cá nhân ({nodeNotes.length})</h4>
          <div className="dp-note-form">
            <textarea
              rows={2}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Thêm ghi chú ôn thi cho mục này (lưu trực tiếp trên máy bạn)..."
              className="dp-note-textarea"
            />
            <button
              type="button"
              className="dp-note-add-btn"
              disabled={!noteInput.trim()}
              onClick={() => {
                if (!noteInput.trim()) return;
                onAddNote(node.id, node.chapterId, noteInput.trim());
                setNoteInput('');
              }}
            >
              <Plus size={14} /> Lưu ghi chú
            </button>
          </div>
          {nodeNotes.map((n) => (
            <div key={n.id} className={`dp-note-item ${n.pinned ? 'pinned' : ''}`}>
              {editingNoteId === n.id ? (
                <div className="dp-note-form">
                  <textarea
                    rows={2}
                    value={editingNoteText}
                    onChange={(e) => setEditingNoteText(e.target.value)}
                    className="dp-note-textarea"
                  />
                  <div className="dp-note-actions">
                    <button
                      type="button"
                      className="dp-mini-btn primary"
                      onClick={() => {
                        if (editingNoteText.trim()) {
                          onUpdateNote(n, editingNoteText.trim());
                        }
                        setEditingNoteId(null);
                      }}
                    >
                      <Check size={12} /> Lưu sửa
                    </button>
                    <button
                      type="button"
                      className="dp-mini-btn"
                      onClick={() => setEditingNoteId(null)}
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p>{n.content}</p>
                  <div className="dp-note-actions">
                    <button
                      type="button"
                      className="dp-mini-btn"
                      onClick={() => onTogglePinNote(n)}
                      title={n.pinned ? 'Bỏ ghim' : 'Ghim ghi chú'}
                    >
                      <Pin size={12} /> {n.pinned ? 'Đã ghim' : 'Ghim'}
                    </button>
                    <button
                      type="button"
                      className="dp-mini-btn"
                      onClick={() => {
                        setEditingNoteId(n.id);
                        setEditingNoteText(n.content);
                      }}
                      title="Chỉnh sửa ghi chú"
                    >
                      <Pencil size={12} /> Sửa
                    </button>
                    <button
                      type="button"
                      className="dp-mini-btn danger"
                      onClick={() => onDeleteNote(n.id)}
                      title="Xóa ghi chú"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        {/* Source Reference */}
        {node.sourceReferences.length > 0 && (
          <div className="dp-sources">
            <strong>Nguồn giáo trình:</strong> {node.sourceReferences.join(' · ')}
          </div>
        )}
      </div>
    </aside>
  );
}
