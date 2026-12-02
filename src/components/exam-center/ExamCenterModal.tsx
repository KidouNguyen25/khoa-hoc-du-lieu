import { useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Download,
  FileText,
  Highlighter,
  MapPin,
  RefreshCw,
  RotateCcw,
  Target,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  BookmarkItem,
  CodeAttemptRecord,
  ExportBundle,
  FlashcardSRState,
  HighlightColor,
  NodeProgressRecord,
  PersonalNote,
  QuizAttemptRecord,
  TextHighlight,
  UserPreferences,
} from '@/types';
import { ALL_NODES_MAP, CHAPTERS, CHAPTER_MAP, TOPIC_STUDY_NODES } from '@/data';
import { EXAM_SOURCES, EXAM_STRUCTURE_BREAKDOWN, EXAM_TREND_MATRIX } from '@/data/exams';
import { FLASHCARDS } from '@/data/flashcards';
import { CODE_EXERCISES } from '@/data/exercises';
import { HIGHLIGHT_COLORS, HIGHLIGHT_COLOR_MAP } from '@/features/highlight/highlightEngine';
import { buildSmartReviewList } from '@/features/progress/smartReview';
import { DB_SCHEMA_VERSION, validateExportBundle } from '@/storage/db';

type CenterTab = 'exam-matrix' | 'stats-review' | 'highlights' | 'notes-bookmarks' | 'backup';

interface ExamCenterModalProps {
  initialTab?: CenterTab;
  preferences: UserPreferences;
  highlights: TextHighlight[];
  notes: PersonalNote[];
  bookmarks: BookmarkItem[];
  progressMap: Map<string, NodeProgressRecord>;
  quizAttempts: QuizAttemptRecord[];
  codeAttempts: CodeAttemptRecord[];
  flashcardStates: Map<string, FlashcardSRState>;
  onJumpToNode: (nodeId: string) => void;
  onStartExamPractice: (examId: 'EXAM-01' | 'EXAM-02' | 'EXAM-03') => void;
  onDeleteHighlight: (id: string) => void;
  onDeleteNote: (id: string) => void;
  onRemoveBookmark: (nodeId: string) => void;
  onImportBundle: (bundle: ExportBundle, mode: 'overwrite' | 'merge') => Promise<void>;
  onResetAllData: () => Promise<void>;
  onClose: () => void;
}

export function ExamCenterModal({
  initialTab = 'exam-matrix',
  preferences,
  highlights,
  notes,
  bookmarks,
  progressMap,
  quizAttempts,
  codeAttempts,
  flashcardStates,
  onJumpToNode,
  onStartExamPractice,
  onDeleteHighlight,
  onDeleteNote,
  onRemoveBookmark,
  onImportBundle,
  onResetAllData,
  onClose,
}: ExamCenterModalProps) {
  const [tab, setTab] = useState<CenterTab>(initialTab);
  const [hlColorFilter, setHlColorFilter] = useState<HighlightColor | 'all'>('all');
  const [hlChapterFilter, setHlChapterFilter] = useState<string>('all');
  const [hlQuery, setHlQuery] = useState('');
  const [nbChapterFilter, setNbChapterFilter] = useState<string>('all');
  const [nbQuery, setNbQuery] = useState('');
  const [importMode, setImportMode] = useState<'merge' | 'overwrite'>('merge');
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const studyNodes = TOPIC_STUDY_NODES;

  const stats = useMemo(() => {
    let learned = 0;
    let understood = 0;
    let mastered = 0;
    let criticalUnlearned = 0;

    for (const n of studyNodes) {
      const s = progressMap.get(n.id)?.status ?? 0;
      if (s >= 1) learned += 1;
      if (s >= 3) understood += 1;
      if (s === 5) mastered += 1;
      if (n.priority === 'critical' && s < 3) criticalUnlearned += 1;
    }

    const correctQuiz = quizAttempts.filter((a) => a.isCorrect).length;
    const quizAcc = quizAttempts.length ? Math.round((correctQuiz / quizAttempts.length) * 100) : 0;
    const uniqueCodePracticed = new Set(codeAttempts.map((a) => a.exerciseId)).size;
    const avgCodeAcc = codeAttempts.length
      ? Math.round(codeAttempts.reduce((sum, a) => sum + a.accuracy, 0) / codeAttempts.length)
      : 0;
    const now = Date.now();
    const dueCards = FLASHCARDS.filter((fc) => {
      const st = flashcardStates.get(fc.id);
      return !st || st.nextReviewAt <= now;
    }).length;

    return {
      totalNodes: studyNodes.length,
      learned,
      understood,
      mastered,
      criticalUnlearned,
      quizTotal: quizAttempts.length,
      quizAcc,
      uniqueCodePracticed,
      avgCodeAcc,
      dueCards,
    };
  }, [studyNodes, progressMap, quizAttempts, codeAttempts, flashcardStates]);

  const smartReviews = useMemo(
    () => buildSmartReviewList(progressMap, quizAttempts, codeAttempts, flashcardStates),
    [progressMap, quizAttempts, codeAttempts, flashcardStates]
  );

  const filteredHighlights = useMemo(() => {
    const q = hlQuery.trim().toLowerCase();
    return highlights
      .filter((h) => {
        if (hlColorFilter !== 'all' && h.color !== hlColorFilter) return false;
        if (hlChapterFilter !== 'all' && h.chapterId !== hlChapterFilter) return false;
        if (q && !`${h.selectedText} ${h.note}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [highlights, hlColorFilter, hlChapterFilter, hlQuery]);

  const downloadJson = (payload: unknown, filename: string) => {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportAll = () => {
    const bundle: ExportBundle = {
      schemaVersion: DB_SCHEMA_VERSION,
      app: 'khdl-mindmap',
      exportedAt: new Date().toISOString(),
      preferences,
      highlights,
      notes,
      bookmarks,
      progress: [...progressMap.values()],
      quizAttempts,
      codeAttempts,
      flashcardStates: [...flashcardStates.values()],
    };
    downloadJson(bundle, `khdl-mindmap-backup-${new Date().toISOString().slice(0, 10)}.json`);
    setBackupStatus('Đã xuất toàn bộ dữ liệu học tập thành file JSON!');
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const checked = validateExportBundle(parsed);
      if (!checked.valid || !checked.bundle) {
        setBackupStatus(`Lỗi kiểm định tệp import: ${checked.error}`);
        return;
      }
      await onImportBundle(checked.bundle, importMode);
      setBackupStatus(
        `Khôi phục thành công (${importMode === 'merge' ? 'hợp nhất' : 'ghi đè'}): ${checked.bundle.highlights.length} highlight, ${checked.bundle.notes.length} ghi chú, ${checked.bundle.progress.length} tiến độ.`
      );
    } catch {
      setBackupStatus('Không thể đọc tệp JSON. Vui lòng kiểm tra định dạng tệp.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Trung tâm Ôn thi & Quản lý học tập">
      <div className="modal-shell center-modal" data-no-highlight="true">
        <div className="modal-header">
          <div className="modal-title-group">
            <Target size={20} />
            <div>
              <h2>Trung tâm Phân tích Đề thi, Thư viện &amp; Dữ liệu cá nhân</h2>
              <p className="modal-sub">Đối chiếu 3 đề thi gốc · Thống kê tiến độ · Smart Review · Thư viện Highlight &amp; Sao lưu JSON</p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>

        <div className="mode-tabs" style={{ padding: '0 20px' }}>
          <button type="button" className={`mode-tab ${tab === 'exam-matrix' ? 'active' : ''}`} onClick={() => setTab('exam-matrix')}>
            <Target size={14} /> Ma trận 3 đề thi
          </button>
          <button type="button" className={`mode-tab ${tab === 'stats-review' ? 'active' : ''}`} onClick={() => setTab('stats-review')}>
            <RefreshCw size={14} /> Tiến độ &amp; Smart Review
          </button>
          <button type="button" className={`mode-tab ${tab === 'highlights' ? 'active' : ''}`} onClick={() => setTab('highlights')}>
            <Highlighter size={14} /> Highlight ({highlights.length})
          </button>
          <button type="button" className={`mode-tab ${tab === 'notes-bookmarks' ? 'active' : ''}`} onClick={() => setTab('notes-bookmarks')}>
            <Bookmark size={14} /> Ghi chú &amp; Đánh dấu ({notes.length + bookmarks.length})
          </button>
          <button type="button" className={`mode-tab ${tab === 'backup' ? 'active' : ''}`} onClick={() => setTab('backup')}>
            <Download size={14} /> Sao lưu / Khôi phục
          </button>
        </div>

        <div className="center-scroll">
          {/* TAB 1: EXAM MATRIX */}
          {tab === 'exam-matrix' && (
            <div className="center-section">
              <div className="exam-source-grid">
                {EXAM_SOURCES.map((ex) => (
                  <div key={ex.id} className="exam-source-card">
                    <div className="exam-source-head">
                      <strong>{ex.name}</strong>
                      <button
                        type="button"
                        className="dp-mini-btn primary"
                        onClick={() => onStartExamPractice(ex.id)}
                      >
                        Luyện {ex.id}
                      </button>
                    </div>
                    <p className="muted">{ex.subtitle}</p>
                    <ul>
                      {ex.highlights.map((h, i) => <li key={i}>{h}</li>)}
                    </ul>
                  </div>
                ))}
              </div>

              <h3 className="center-h3">Tỷ trọng dạng câu hỏi trong đề thi 40 câu / 60 phút</h3>
              <div className="structure-bars">
                {EXAM_STRUCTURE_BREAKDOWN.map((s) => (
                  <div key={s.label} className="structure-row">
                    <div className="structure-head">
                      <strong>{s.label}</strong>
                      <span>{s.percentage}%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${s.percentage}%`, backgroundColor: s.color }} />
                    </div>
                    <small className="muted">{s.note}</small>
                  </div>
                ))}
              </div>

              <h3 className="center-h3">Ma trận Kiến thức — 3 Đề thi (Bằng chứng khung đỏ)</h3>
              <p className="muted" style={{ marginBottom: 10 }}>
                Lưu ý học thuật: Tần suất xuất hiện qua 3 bộ đề là bằng chứng định hướng ưu tiên ôn tập, không phải xác suất tuyệt đối của đề tương lai. Nhấn vào chủ đề để mở trực tiếp node trên Mindmap.
              </p>
              <div className="dp-table-wrap">
                <table className="dp-table">
                  <thead>
                    <tr>
                      <th>Chủ đề</th>
                      <th>Tuần</th>
                      <th>Đề 1</th>
                      <th>Đề 2</th>
                      <th>Đề 3</th>
                      <th>Số đề</th>
                      <th>Ưu tiên</th>
                    </tr>
                  </thead>
                  <tbody>
                    {EXAM_TREND_MATRIX.map((row) => (
                      <tr key={row.topic}>
                        <td>
                          <button
                            type="button"
                            className="table-jump-btn"
                            onClick={() => {
                              onJumpToNode(row.relatedNodeIds[0]);
                              onClose();
                            }}
                          >
                            {row.topic}
                          </button>
                        </td>
                        <td>{row.weeks}</td>
                        <td>{row.exam1Evidence}</td>
                        <td>{row.exam2Evidence}</td>
                        <td>{row.exam3Evidence}</td>
                        <td><strong>{row.examCount}/3</strong> ({row.questionCount} câu)</td>
                        <td>
                          <span className="mm-pill mm-pill-red">Nhóm A</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: STATS & SMART REVIEW */}
          {tab === 'stats-review' && (
            <div className="center-section">
              <div className="stats-kpi-grid">
                <div className="kpi-card">
                  <span>Tiến độ kiến thức</span>
                  <strong>{stats.learned} / {stats.totalNodes}</strong>
                  <small>{stats.understood} đã hiểu · {stats.mastered} thành thạo</small>
                </div>
                <div className="kpi-card critical">
                  <span>Trọng tâm chưa vững</span>
                  <strong>{stats.criticalUnlearned}</strong>
                  <small>Mục khung đỏ cần ưu tiên học trước</small>
                </div>
                <div className="kpi-card">
                  <span>Quiz &amp; Luyện đề</span>
                  <strong>{stats.quizAcc}%</strong>
                  <small>Trên {stats.quizTotal} lượt trả lời</small>
                </div>
                <div className="kpi-card">
                  <span>Code Typing &amp; Flashcard</span>
                  <strong>{stats.uniqueCodePracticed} / {CODE_EXERCISES.length}</strong>
                  <small>Code TB {stats.avgCodeAcc}% · {stats.dueCards} thẻ đến hạn</small>
                </div>
              </div>

              <h3 className="center-h3">Smart Review — Gợi ý nội dung nên ôn ngay (chạy cục bộ theo trọng số)</h3>
              <div className="smart-review-list">
                {smartReviews.map((item) => (
                  <div key={item.node.id} className="smart-review-card">
                    <div>
                      <div className="smart-review-head">
                        <span className="mini-ch-tag" style={{ backgroundColor: CHAPTER_MAP[item.node.chapterId]?.color }}>
                          {CHAPTER_MAP[item.node.chapterId]?.shortLabel}
                        </span>
                        <strong>{item.node.title}</strong>
                      </div>
                      <div className="muted">{item.reasons.join(' · ')}</div>
                    </div>
                    <button
                      type="button"
                      className="dp-mini-btn primary"
                      onClick={() => {
                        onJumpToNode(item.node.id);
                        onClose();
                      }}
                    >
                      <MapPin size={13} /> Học ngay
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: HIGHLIGHT LIBRARY */}
          {tab === 'highlights' && (
            <div className="center-section">
              <div className="quiz-filters" style={{ padding: 0, border: 'none', marginBottom: 12 }}>
                <input
                  type="text"
                  className="hl-search-input"
                  value={hlQuery}
                  onChange={(e) => setHlQuery(e.target.value)}
                  placeholder="Tìm trong nội dung highlight hoặc ghi chú..."
                />
                <select value={hlChapterFilter} onChange={(e) => setHlChapterFilter(e.target.value)}>
                  <option value="all">Tất cả chương</option>
                  {CHAPTERS.map((c) => <option key={c.id} value={c.id}>{c.shortLabel}: {c.title}</option>)}
                </select>
                <select value={hlColorFilter} onChange={(e) => setHlColorFilter(e.target.value as HighlightColor | 'all')}>
                  <option value="all">Mọi màu highlight</option>
                  {HIGHLIGHT_COLORS.map((c) => <option key={c.id} value={c.id}>{c.label} — {c.meaning}</option>)}
                </select>
              </div>

              {filteredHighlights.length === 0 ? (
                <div className="empty-state">
                  Chưa có highlight nào khớp bộ lọc. Hãy bôi đen trực tiếp bất kỳ đoạn văn nào trên Mindmap hoặc Detail Panel để tự động highlight!
                </div>
              ) : (
                <div className="hl-library-list">
                  {filteredHighlights.map((h) => {
                    const meta = HIGHLIGHT_COLOR_MAP[h.color];
                    const node = ALL_NODES_MAP.get(h.nodeId);
                    return (
                      <div key={h.id} className="hl-lib-item">
                        <div className="hl-lib-top">
                          <span className="mini-ch-tag" style={{ backgroundColor: CHAPTER_MAP[h.chapterId]?.color }}>
                            {CHAPTER_MAP[h.chapterId]?.shortLabel}
                          </span>
                          <strong>{node?.title ?? h.nodeId}</strong>
                          <span className="hl-color-chip" style={{ backgroundColor: meta.bg, borderColor: meta.border }}>
                            {meta.label}
                          </span>
                        </div>
                        <blockquote style={{ borderLeftColor: meta.border, backgroundColor: `${meta.bg}55` }}>
                          {h.selectedText}
                        </blockquote>
                        {h.note && <p className="muted"><FileText size={12} /> Ghi chú: {h.note}</p>}
                        <div className="hl-lib-actions">
                          <button
                            type="button"
                            className="dp-mini-btn primary"
                            onClick={() => {
                              onJumpToNode(h.nodeId);
                              onClose();
                            }}
                          >
                            <MapPin size={12} /> Về node gốc
                          </button>
                          <button type="button" className="dp-mini-btn danger" onClick={() => onDeleteHighlight(h.id)}>
                            <Trash2 size={12} /> Xóa
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: NOTES & BOOKMARKS */}
          {tab === 'notes-bookmarks' && (
            <div className="center-section">
              <div className="quiz-filters" style={{ padding: 0, border: 'none', marginBottom: 12 }}>
                <input
                  type="text"
                  className="hl-search-input"
                  value={nbQuery}
                  onChange={(e) => setNbQuery(e.target.value)}
                  placeholder="Tìm kiếm trong ghi chú hoặc tên mục đã đánh dấu..."
                />
                <select value={nbChapterFilter} onChange={(e) => setNbChapterFilter(e.target.value)}>
                  <option value="all">Tất cả chương</option>
                  {CHAPTERS.map((c) => <option key={c.id} value={c.id}>{c.shortLabel}: {c.title}</option>)}
                </select>
              </div>

              <h3 className="center-h3">Kiến thức đã đánh dấu (Bookmarks — {bookmarks.length})</h3>
              {bookmarks.filter((b) => {
                if (nbChapterFilter !== 'all' && b.chapterId !== nbChapterFilter) return false;
                const title = ALL_NODES_MAP.get(b.nodeId)?.title ?? b.nodeId;
                return !nbQuery.trim() || title.toLowerCase().includes(nbQuery.trim().toLowerCase());
              }).length === 0 ? (
                <p className="muted">Chưa có mục đánh dấu nào khớp bộ lọc.</p>
              ) : (
                <div className="dp-chip-list" style={{ marginBottom: 16 }}>
                  {bookmarks
                    .filter((b) => {
                      if (nbChapterFilter !== 'all' && b.chapterId !== nbChapterFilter) return false;
                      const title = ALL_NODES_MAP.get(b.nodeId)?.title ?? b.nodeId;
                      return !nbQuery.trim() || title.toLowerCase().includes(nbQuery.trim().toLowerCase());
                    })
                    .map((b) => {
                      const node = ALL_NODES_MAP.get(b.nodeId);
                      return (
                        <div key={b.nodeId} className="bm-pill">
                          <button
                            type="button"
                            onClick={() => {
                              onJumpToNode(b.nodeId);
                              onClose();
                            }}
                          >
                            {node?.title ?? b.nodeId}
                          </button>
                          <button type="button" onClick={() => onRemoveBookmark(b.nodeId)} aria-label="Bỏ đánh dấu">
                            <X size={12} />
                          </button>
                        </div>
                      );
                    })}
                </div>
              )}

              <h3 className="center-h3">Tất cả ghi chú cá nhân ({notes.length})</h3>
              {notes.filter((n) => {
                if (nbChapterFilter !== 'all' && n.chapterId !== nbChapterFilter) return false;
                const title = ALL_NODES_MAP.get(n.nodeId)?.title ?? n.nodeId;
                return !nbQuery.trim() || `${title} ${n.content}`.toLowerCase().includes(nbQuery.trim().toLowerCase());
              }).length === 0 ? (
                <p className="muted">Chưa có ghi chú cá nhân nào khớp bộ lọc. Mở bất kỳ node nào trên Mindmap để thêm ghi chú.</p>
              ) : (
                <div className="hl-library-list">
                  {notes
                    .filter((n) => {
                      if (nbChapterFilter !== 'all' && n.chapterId !== nbChapterFilter) return false;
                      const title = ALL_NODES_MAP.get(n.nodeId)?.title ?? n.nodeId;
                      return !nbQuery.trim() || `${title} ${n.content}`.toLowerCase().includes(nbQuery.trim().toLowerCase());
                    })
                    .map((n) => (
                      <div key={n.id} className="hl-lib-item">
                        <div className="hl-lib-top">
                          <span className="mini-ch-tag" style={{ backgroundColor: CHAPTER_MAP[n.chapterId]?.color }}>
                            {CHAPTER_MAP[n.chapterId]?.shortLabel}
                          </span>
                          <strong>{ALL_NODES_MAP.get(n.nodeId)?.title ?? n.nodeId}</strong>
                        </div>
                        <p>{n.content}</p>
                        <div className="hl-lib-actions">
                          <button
                            type="button"
                            className="dp-mini-btn primary"
                            onClick={() => {
                              onJumpToNode(n.nodeId);
                              onClose();
                            }}
                          >
                            <MapPin size={12} /> Mở node
                          </button>
                          <button type="button" className="dp-mini-btn danger" onClick={() => onDeleteNote(n.id)}>
                            <Trash2 size={12} /> Xóa
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: BACKUP / RESTORE */}
          {tab === 'backup' && (
            <div className="center-section">
              <div className="privacy-banner">
                <strong>Quyền riêng tư 100% Client-Side:</strong> Toàn bộ highlight, ghi chú, bookmark, tiến độ, kết quả Quiz và luyện code đều lưu trực tiếp trong IndexedDB / LocalStorage trên trình duyệt của bạn, KHÔNG gửi ra bất kỳ máy chủ bên ngoài nào. Để chuyển dữ liệu sang thiết bị khác, hãy dùng Export / Import JSON bên dưới.
              </div>

              <div className="backup-actions-grid">
                <button type="button" className="btn-primary" onClick={handleExportAll}>
                  <Download size={15} /> Export toàn bộ dữ liệu (JSON)
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => downloadJson(highlights, 'khdl-highlights.json')}
                >
                  <Download size={14} /> Export riêng Highlight
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => downloadJson(notes, 'khdl-notes.json')}
                >
                  <Download size={14} /> Export riêng Ghi chú
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => downloadJson([...progressMap.values()], 'khdl-progress.json')}
                >
                  <Download size={14} /> Export riêng Tiến độ
                </button>
              </div>

              <div className="import-box">
                <h4>Import dữ liệu sao lưu (.json)</h4>
                <div className="import-mode-row">
                  <label>
                    <input type="radio" checked={importMode === 'merge'} onChange={() => setImportMode('merge')} />
                    Hợp nhất với dữ liệu hiện có (giữ cũ + thêm mới)
                  </label>
                  <label>
                    <input type="radio" checked={importMode === 'overwrite'} onChange={() => setImportMode('overwrite')} />
                    Ghi đè toàn bộ bằng bản sao lưu
                  </label>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  style={{ display: 'none' }}
                  onChange={handleFileImport}
                />
                <button type="button" className="btn-secondary" onClick={() => fileInputRef.current?.click()}>
                  <Upload size={14} /> Chọn file JSON để Import
                </button>
              </div>

              {backupStatus && <div className="feedback-banner">{backupStatus}</div>}

              <div className="danger-zone">
                <h4>Đặt lại toàn bộ dữ liệu học tập</h4>
                <p className="muted">Xóa toàn bộ highlight, ghi chú, tiến độ và lịch sử luyện tập khỏi trình duyệt hiện tại.</p>
                <button
                  type="button"
                  className="dp-mini-btn danger"
                  onClick={async () => {
                    if (!window.confirm('Bạn có chắc muốn xóa TOÀN BỘ dữ liệu học tập cá nhân trên trình duyệt này không?')) {
                      return;
                    }
                    await onResetAllData();
                    setBackupStatus('Đã đặt lại toàn bộ dữ liệu học tập cá nhân.');
                  }}
                >
                  <RotateCcw size={13} /> Reset dữ liệu cá nhân
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
