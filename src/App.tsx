import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ClipboardCheck,
  Code2,
  Compass,
  Expand,
  GitBranch,
  GraduationCap,
  Highlighter,
  Layers,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Printer,
  Redo2,
  RotateCcw,
  Scan,
  Search,
  Settings,
  Shrink,
  Sun,
  Target,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  BookmarkItem,
  CodeAttemptRecord,
  ExportBundle,
  FlashcardSRState,
  HighlightColor,
  MasteryStatus,
  MindmapViewMode,
  NodeProgressRecord,
  PersonalNote,
  QuizAttemptRecord,
  TextHighlight,
  UserPreferences,
} from '@/types';
import {
  ALL_NODES_LIST,
  ALL_NODES_MAP,
  CHAPTER_MAP,
  CHAPTER_NODES,
  CHAPTERS,
  getAncestorIds,
  ROOT_NODE,
  TOPIC_STUDY_NODES,
} from '@/data';
import {
  clearAllLearningData,
  deleteBookmarkDb,
  deleteHighlightDb,
  deleteNoteDb,
  importLearningBundle,
  loadAllLearningData,
  loadPreferences,
  putBookmark,
  putCodeAttempt,
  putFlashcardState,
  putHighlight,
  putNote,
  putProgress,
  putQuizAttempt,
  savePreferences,
} from '@/storage/db';
import { searchKnowledge } from '@/features/search/searchEngine';
import { computeNextSRState, type ReviewRating } from '@/features/spaced-repetition/sm2';
import { HIGHLIGHT_COLORS } from '@/features/highlight/highlightEngine';
import { ChapterSheet } from '@/components/mindmap/ChapterSheet';
import { MindmapCanvas } from '@/components/mindmap/MindmapCanvas';
import { DetailPanel } from '@/components/mindmap/DetailPanel';
import { HighlightPalette } from '@/components/highlight/HighlightPalette';
import { AppIcon } from '@/components/common/Icon';

const CodeTypingModal = lazy(() =>
  import('@/components/editor/CodeTypingModal').then((m) => ({ default: m.CodeTypingModal }))
);
const QuizExamModal = lazy(() =>
  import('@/components/quiz/QuizExamModal').then((m) => ({ default: m.QuizExamModal }))
);
const FlashcardsModal = lazy(() =>
  import('@/components/flashcards/FlashcardsModal').then((m) => ({ default: m.FlashcardsModal }))
);
const ExamCenterModal = lazy(() =>
  import('@/components/exam-center/ExamCenterModal').then((m) => ({ default: m.ExamCenterModal }))
);

type HighlightAction =
  | { kind: 'create'; item: TextHighlight }
  | { kind: 'delete'; item: TextHighlight }
  | { kind: 'update'; before: TextHighlight; after: TextHighlight };

const VIEW_MODES: Array<{ id: MindmapViewMode; label: string }> = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'chapter', label: 'Theo chương' },
  { id: 'exam-focus', label: 'Trọng tâm thi' },
  { id: 'focus', label: 'Focus nhánh' },
  { id: 'formula', label: 'Công thức' },
  { id: 'code', label: 'Code' },
  { id: 'review', label: 'Cần ôn lại' },
];

export default function App() {
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const [activeChapterId, setActiveChapterId] = useState<string>(() => {
    const hash = window.location.hash;
    const chMatch = hash.match(/^#\/chapter\/([a-z0-9-]+)$/i);
    if (chMatch && CHAPTER_MAP[chMatch[1]]) return chMatch[1];
    return loadPreferences().lastChapterId || 'root';
  });
  const [selectedNodeId, setSelectedNodeId] = useState<string>(() => {
    const hash = window.location.hash;
    const nodeMatch = hash.match(/^#\/node\/([a-z0-9-]+)$/i);
    if (nodeMatch && ALL_NODES_MAP.has(nodeMatch[1])) return nodeMatch[1];
    return 'root';
  });
  const [detailOpen, setDetailOpen] = useState<boolean>(() => /^#\/node\//.test(window.location.hash));
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => window.innerWidth >= 1024);
  const [chapterCanvas, setChapterCanvas] = useState(false);
  const [showMiniMap, setShowMiniMap] = useState<boolean>(true);
  const [zoomPercent, setZoomPercent] = useState<number>(90);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  // Expanded branch state (start with ch01 expanded in overview for immediate richness)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(['root', 'ch01']));

  // Camera commands
  const [cameraCommand, setCameraCommand] = useState<{
    type: 'fit' | 'center' | 'zoomIn' | 'zoomOut' | 'reset' | 'focusNode';
    nodeId?: string;
    seq: number;
  }>({ type: 'fit', seq: 0 });

  // Search state (debounced)
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  // Persisted client-side learning data
  const [highlights, setHighlights] = useState<TextHighlight[]>([]);
  const [notes, setNotes] = useState<PersonalNote[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [progressMap, setProgressMap] = useState<Map<string, NodeProgressRecord>>(new Map());
  const [quizAttempts, setQuizAttempts] = useState<QuizAttemptRecord[]>([]);
  const [codeAttempts, setCodeAttempts] = useState<CodeAttemptRecord[]>([]);
  const [flashcardStates, setFlashcardStates] = useState<Map<string, FlashcardSRState>>(new Map());

  // Highlight palette + Undo/Redo stacks
  const [activePalette, setActivePalette] = useState<{ highlight: TextHighlight; rect: DOMRect } | null>(null);
  const [undoStack, setUndoStack] = useState<HighlightAction[]>([]);
  const [redoStack, setRedoStack] = useState<HighlightAction[]>([]);

  // Feature Modals
  const [codeModalState, setCodeModalState] = useState<{ open: boolean; exerciseId?: string }>({ open: false });
  const [quizModalState, setQuizModalState] = useState<{
    open: boolean;
    questionId?: string;
    source?: 'ALL' | 'EXAM-01' | 'EXAM-02' | 'EXAM-03';
  }>({ open: false });
  const [flashcardsOpen, setFlashcardsOpen] = useState(false);
  const [examCenterState, setExamCenterState] = useState<{
    open: boolean;
    tab?: 'exam-matrix' | 'stats-review' | 'highlights' | 'notes-bookmarks' | 'backup';
  }>({ open: false });

  const appShellRef = useRef<HTMLDivElement | null>(null);

  // Apply theme, font scale & reduced motion to document root
  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme;
    document.documentElement.style.setProperty('--font-scale', String(prefs.fontSizeScale));
    document.documentElement.dataset.reducedMotion = prefs.reducedMotion ? 'true' : 'false';
    const saved = savePreferences(prefs);
    if (!saved.ok && saved.error) setStorageError(saved.error);
  }, [prefs]);

  // Load IndexedDB learning data once
  useEffect(() => {
    loadAllLearningData()
      .then((snap) => {
        setHighlights(snap.highlights);
        setNotes(snap.notes);
        setBookmarks(snap.bookmarks);
        setProgressMap(new Map(snap.progress.map((p) => [p.nodeId, p])));
        setQuizAttempts(snap.quizAttempts);
        setCodeAttempts(snap.codeAttempts);
        setFlashcardStates(new Map(snap.flashcardStates.map((s) => [s.cardId, s])));
      })
      .catch((err) => {
        setStorageError(
          err instanceof Error ? err.message : 'Không thể khởi tạo bộ nhớ IndexedDB trên trình duyệt.'
        );
      });
  }, []);

  // Debounce search query
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchInput), 140);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Sync hash deep links (#/node/..., #/chapter/...)
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      const nodeMatch = hash.match(/^#\/node\/([a-z0-9-]+)$/i);
      if (nodeMatch && ALL_NODES_MAP.has(nodeMatch[1])) {
        navigateToNode(nodeMatch[1], true);
        return;
      }
      const chMatch = hash.match(/^#\/chapter\/([a-z0-9-]+)$/i);
      if (chMatch && CHAPTER_MAP[chMatch[1]]) {
        selectChapter(chMatch[1]);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const searchHits = useMemo(
    () => searchKnowledge(debouncedQuery, notes, highlights),
    [debouncedQuery, notes, highlights]
  );

  const bookmarksSet = useMemo(() => new Set(bookmarks.map((b) => b.nodeId)), [bookmarks]);

  const wrongNodeIds = useMemo(() => {
    const set = new Set<string>();
    for (const a of quizAttempts) {
      if (!a.isCorrect) a.nodeIds.forEach((id) => set.add(id));
    }
    return set;
  }, [quizAttempts]);

  const selectedNode = useMemo(
    () => ALL_NODES_MAP.get(selectedNodeId) ?? ROOT_NODE,
    [selectedNodeId]
  );

  const overallProgress = useMemo(() => {
    const done = TOPIC_STUDY_NODES.filter((n) => (progressMap.get(n.id)?.status ?? 0) >= 3).length;
    return {
      done,
      total: TOPIC_STUDY_NODES.length,
      percent: TOPIC_STUDY_NODES.length ? Math.round((done / TOPIC_STUDY_NODES.length) * 100) : 0,
    };
  }, [progressMap]);

  const issueCamera = useCallback(
    (type: 'fit' | 'center' | 'zoomIn' | 'zoomOut' | 'reset' | 'focusNode', nodeId?: string) => {
      setCameraCommand((prev) => ({ type, nodeId, seq: prev.seq + 1 }));
    },
    []
  );

  const updatePrefs = useCallback((patch: Partial<UserPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const markVisitedAsRead = useCallback(
    (nodeId: string, chapterId: string) => {
      if (nodeId === 'root') return;
      setProgressMap((prev) => {
        const cur = prev.get(nodeId);
        // Never mark mastered just by opening — only upgrade 0 -> 1 (Đã đọc)
        const nextStatus: MasteryStatus = cur ? cur.status : 1;
        const record: NodeProgressRecord = {
          nodeId,
          chapterId,
          status: nextStatus,
          readCount: (cur?.readCount ?? 0) + 1,
          lastVisitedAt: Date.now(),
          updatedAt: Date.now(),
        };
        putProgress(record).catch(() => setStorageError('Không thể lưu tiến độ vào IndexedDB.'));
        const next = new Map(prev);
        next.set(nodeId, record);
        return next;
      });
    },
    []
  );

  const navigateToNode = useCallback(
    (nodeId: string, openDetail = true) => {
      const target = ALL_NODES_MAP.get(nodeId);
      if (!target) return;

      const ancestors = getAncestorIds(nodeId);
      setExpandedIds((prev) => {
        const next = new Set(prev);
        ancestors.forEach((a) => next.add(a));
        next.add(nodeId);
        return next;
      });

      if (target.chapterId !== 'root') {
        setActiveChapterId(target.chapterId);
        if (prefs.viewMode === 'chapter') {
          updatePrefs({ lastChapterId: target.chapterId });
        }
      }

      setSelectedNodeId(nodeId);
      setDetailOpen(openDetail);
      markVisitedAsRead(nodeId, target.chapterId);
      window.history.replaceState(null, '', `#/node/${nodeId}`);
      requestAnimationFrame(() => issueCamera('focusNode', nodeId));
    },
    [issueCamera, markVisitedAsRead, prefs.viewMode, updatePrefs]
  );

  const selectChapter = useCallback(
    (chapterId: string) => {
      setActiveChapterId(chapterId);
      setChapterCanvas(false);
      if (chapterId !== 'root') setSidebarOpen(false);
      setSelectedNodeId(chapterId);
      setDetailOpen(false);
      setExpandedIds((prev) => {
        const next = new Set(prev);
        next.add('root');
        next.add(chapterId);
        return next;
      });
      if (chapterId === 'root') {
        updatePrefs({ viewMode: 'overview', lastChapterId: 'root' });
        window.history.replaceState(null, '', '#/');
      } else {
        updatePrefs({ viewMode: 'chapter', lastChapterId: chapterId });
        window.history.replaceState(null, '', `#/chapter/${chapterId}`);
      }
      requestAnimationFrame(() => issueCamera('fit'));
    },
    [issueCamera, updatePrefs]
  );

  const handleToggleExpand = useCallback((nodeId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }, []);

  const handleExpandAll = () => {
    setExpandedIds(new Set(ALL_NODES_LIST.map((n) => n.id)));
    requestAnimationFrame(() => issueCamera('fit'));
  };

  const handleCollapseAll = () => {
    setExpandedIds(new Set(['root']));
    requestAnimationFrame(() => issueCamera('fit'));
  };

  // Highlight CRUD + Undo/Redo
  const handleCreateHighlight = useCallback(
    (payload: Omit<TextHighlight, 'id' | 'createdAt' | 'updatedAt'>, rect: DOMRect) => {
      const now = Date.now();
      const created: TextHighlight = {
        ...payload,
        id: `hl-${now}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: now,
        updatedAt: now,
      };
      setHighlights((prev) => [...prev, created]);
      setUndoStack((prev) => [...prev.slice(-30), { kind: 'create', item: created }]);
      setRedoStack([]);
      setActivePalette({ highlight: created, rect });
      putHighlight(created).catch(() => setStorageError('Lưu highlight thất bại (kiểm tra dung lượng lưu trữ).'));
    },
    []
  );

  const handleChangeHighlightColor = useCallback(
    (id: string, color: HighlightColor) => {
      setHighlights((prev) =>
        prev.map((h) => {
          if (h.id !== id) return h;
          const after = { ...h, color, updatedAt: Date.now() };
          setUndoStack((u) => [...u.slice(-30), { kind: 'update', before: h, after }]);
          setRedoStack([]);
          putHighlight(after).catch(() => setStorageError('Không thể cập nhật màu highlight.'));
          setActivePalette((cur) => (cur && cur.highlight.id === id ? { ...cur, highlight: after } : cur));
          return after;
        })
      );
      updatePrefs({ defaultHighlightColor: color });
    },
    [updatePrefs]
  );

  const handleSaveHighlightNote = useCallback((id: string, note: string) => {
    setHighlights((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const after = { ...h, note, updatedAt: Date.now() };
        setUndoStack((u) => [...u.slice(-30), { kind: 'update', before: h, after }]);
        setRedoStack([]);
        putHighlight(after).catch(() => setStorageError('Không thể lưu ghi chú highlight.'));
        return after;
      })
    );
  }, []);

  const handleDeleteHighlight = useCallback((id: string) => {
    setHighlights((prev) => {
      const target = prev.find((h) => h.id === id);
      if (target) {
        setUndoStack((u) => [...u.slice(-30), { kind: 'delete', item: target }]);
        setRedoStack([]);
      }
      return prev.filter((h) => h.id !== id);
    });
    setActivePalette((cur) => (cur?.highlight.id === id ? null : cur));
    deleteHighlightDb(id).catch(() => setStorageError('Không thể xóa highlight trong IndexedDB.'));
  }, []);

  const handleUndoHighlight = useCallback(() => {
    setUndoStack((stack) => {
      if (!stack.length) return stack;
      const action = stack[stack.length - 1];
      setRedoStack((r) => [...r, action]);
      if (action.kind === 'create') {
        setHighlights((prev) => prev.filter((h) => h.id !== action.item.id));
        deleteHighlightDb(action.item.id).catch(() => {});
      } else if (action.kind === 'delete') {
        setHighlights((prev) => [...prev, action.item]);
        putHighlight(action.item).catch(() => {});
      } else {
        setHighlights((prev) => prev.map((h) => (h.id === action.before.id ? action.before : h)));
        putHighlight(action.before).catch(() => {});
      }
      return stack.slice(0, -1);
    });
  }, []);

  const handleRedoHighlight = useCallback(() => {
    setRedoStack((stack) => {
      if (!stack.length) return stack;
      const action = stack[stack.length - 1];
      setUndoStack((u) => [...u, action]);
      if (action.kind === 'create') {
        setHighlights((prev) => [...prev, action.item]);
        putHighlight(action.item).catch(() => {});
      } else if (action.kind === 'delete') {
        setHighlights((prev) => prev.filter((h) => h.id !== action.item.id));
        deleteHighlightDb(action.item.id).catch(() => {});
      } else {
        setHighlights((prev) => prev.map((h) => (h.id === action.after.id ? action.after : h)));
        putHighlight(action.after).catch(() => {});
      }
      return stack.slice(0, -1);
    });
  }, []);

  // Mastery, Notes, Bookmarks, Attempts handlers
  const handleChangeStatus = useCallback((nodeId: string, chapterId: string, status: MasteryStatus) => {
    setProgressMap((prev) => {
      const cur = prev.get(nodeId);
      const record: NodeProgressRecord = {
        nodeId,
        chapterId,
        status,
        readCount: cur?.readCount ?? 1,
        lastVisitedAt: cur?.lastVisitedAt ?? Date.now(),
        updatedAt: Date.now(),
      };
      putProgress(record).catch(() => setStorageError('Không thể lưu trạng thái thành thạo.'));
      const next = new Map(prev);
      next.set(nodeId, record);
      return next;
    });
  }, []);

  const handleToggleBookmark = useCallback((nodeId: string, chapterId: string) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.nodeId === nodeId);
      if (exists) {
        deleteBookmarkDb(nodeId).catch(() => {});
        return prev.filter((b) => b.nodeId !== nodeId);
      }
      const item: BookmarkItem = { nodeId, chapterId, createdAt: Date.now() };
      putBookmark(item).catch(() => {});
      return [...prev, item];
    });
  }, []);

  const handleAddNote = useCallback((nodeId: string, chapterId: string, content: string) => {
    const now = Date.now();
    const note: PersonalNote = {
      id: `note-${now}-${Math.random().toString(36).slice(2, 6)}`,
      nodeId,
      chapterId,
      content,
      pinned: false,
      createdAt: now,
      updatedAt: now,
    };
    setNotes((prev) => [...prev, note]);
    putNote(note).catch(() => setStorageError('Không thể lưu ghi chú cá nhân.'));
  }, []);

  const handleUpdateNote = useCallback((note: PersonalNote, content: string) => {
    const updated = { ...note, content, updatedAt: Date.now() };
    setNotes((prev) => prev.map((n) => (n.id === note.id ? updated : n)));
    putNote(updated).catch(() => setStorageError('Không thể cập nhật ghi chú.'));
  }, []);

  const handleTogglePinNote = useCallback((note: PersonalNote) => {
    const updated = { ...note, pinned: !note.pinned, updatedAt: Date.now() };
    setNotes((prev) => prev.map((n) => (n.id === note.id ? updated : n)));
    putNote(updated).catch(() => {});
  }, []);

  const handleDeleteNote = useCallback((noteId: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    deleteNoteDb(noteId).catch(() => {});
  }, []);

  const handleRecordQuizAttempt = useCallback((att: Omit<QuizAttemptRecord, 'id' | 'timestamp'>) => {
    const record: QuizAttemptRecord = {
      ...att,
      id: `qa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    };
    setQuizAttempts((prev) => [...prev, record]);
    putQuizAttempt(record).catch(() => {});
  }, []);

  const handleRecordCodeAttempt = useCallback((att: Omit<CodeAttemptRecord, 'id' | 'timestamp'>) => {
    const record: CodeAttemptRecord = {
      ...att,
      id: `ca-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    };
    setCodeAttempts((prev) => [...prev, record]);
    putCodeAttempt(record).catch(() => {});
  }, []);

  const handleRateFlashcard = useCallback((cardId: string, rating: ReviewRating) => {
    setFlashcardStates((prev) => {
      const nextState = computeNextSRState(prev.get(cardId), cardId, rating);
      putFlashcardState(nextState).catch(() => {});
      const next = new Map(prev);
      next.set(cardId, nextState);
      return next;
    });
  }, []);

  const handleImportBundle = useCallback(async (bundle: ExportBundle, mode: 'overwrite' | 'merge') => {
    await importLearningBundle(bundle, mode);
    const snap = await loadAllLearningData();
    setHighlights(snap.highlights);
    setNotes(snap.notes);
    setBookmarks(snap.bookmarks);
    setProgressMap(new Map(snap.progress.map((p) => [p.nodeId, p])));
    setQuizAttempts(snap.quizAttempts);
    setCodeAttempts(snap.codeAttempts);
    setFlashcardStates(new Map(snap.flashcardStates.map((s) => [s.cardId, s])));
    setPrefs(loadPreferences());
  }, []);

  const handleResetAllData = useCallback(async () => {
    await clearAllLearningData();
    setHighlights([]);
    setNotes([]);
    setBookmarks([]);
    setProgressMap(new Map());
    setQuizAttempts([]);
    setCodeAttempts([]);
    setFlashcardStates(new Map());
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      appShellRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('input, textarea, select')) return;
      if (e.key === '+' || e.key === '=') issueCamera('zoomIn');
      else if (e.key === '-') issueCamera('zoomOut');
      else if (e.key === '0') issueCamera('fit');
      else if (e.key === 'Escape') {
        setActivePalette(null);
        setSettingsOpen(false);
        setSearchFocused(false);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        handleUndoHighlight();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && e.shiftKey) {
        handleRedoHighlight();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRedoHighlight, handleUndoHighlight, issueCamera]);

  const activeChapterMeta = CHAPTER_MAP[activeChapterId];
  const sheetChapter = prefs.viewMode === 'chapter' && !chapterCanvas ? CHAPTER_NODES.find(n => n.id === activeChapterId) : undefined;

  return (
    <div
      ref={appShellRef}
      className="app-shell"
      onClick={() => {
        if (activePalette) setActivePalette(null);
        if (settingsOpen) setSettingsOpen(false);
      }}
    >
      {storageError && (
        <div className="storage-alert" role="alert">
          <span>Cảnh báo lưu trữ: {storageError}</span>
          <button type="button" onClick={() => setStorageError(null)} aria-label="Đóng cảnh báo">
            <X size={14} />
          </button>
        </div>
      )}

      {/* COMPACT HEADER */}
      <header className="top-header" data-no-highlight="true">
        <div className="header-left">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label={sidebarOpen ? 'Thu gọn thanh chương' : 'Mở thanh chương'}
            title="Thanh điều hướng chương"
          >
            {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
          </button>

          <button
            type="button"
            className="brand-btn"
            onClick={() => selectChapter('root')}
            title="Quay về Mindmap tổng quan toàn môn"
          >
            <span className="brand-mark">
              <GraduationCap size={17} />
            </span>
            <span className="brand-text">
              <strong>KHDL Mindmap</strong>
              <small>{activeChapterMeta ? `${activeChapterMeta.shortLabel}: ${activeChapterMeta.title}` : '8 Chương · Data Science'}</small>
            </span>
          </button>
        </div>

        {/* SEARCH BAR */}
        <div className="search-wrap" onClick={(e) => e.stopPropagation()}>
          <Search size={15} className="search-ico" />
          <input
            type="search"
            value={searchInput}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setSearchFocused(true);
            }}
            placeholder="Tìm chương, công thức, Pandas, KNN, câu thi (có/không dấu)..."
            aria-label="Tìm kiếm kiến thức Khoa học dữ liệu"
          />
          {searchInput && (
            <button
              type="button"
              className="search-clear"
              onClick={() => {
                setSearchInput('');
                setDebouncedQuery('');
              }}
              aria-label="Xóa tìm kiếm"
            >
              <X size={13} />
            </button>
          )}

          {searchFocused && debouncedQuery.trim() && (
            <div className="search-dropdown" role="listbox" aria-label="Kết quả tìm kiếm">
              {searchHits.length === 0 ? (
                <div className="search-empty">Không tìm thấy nội dung khớp &quot;{debouncedQuery}&quot;.</div>
              ) : (
                searchHits.map((hit) => (
                  <button
                    key={`${hit.nodeId}-${hit.matchType}`}
                    type="button"
                    className="search-hit"
                    onClick={() => {
                      updatePrefs({ viewMode: 'overview' });
                      navigateToNode(hit.nodeId, true);
                      setSearchFocused(false);
                    }}
                  >
                    <div className="search-hit-top">
                      <span
                        className="mini-ch-tag"
                        style={{ backgroundColor: CHAPTER_MAP[hit.chapterId]?.color ?? '#1e3a8a' }}
                      >
                        {CHAPTER_MAP[hit.chapterId]?.shortLabel ?? 'KHDL'}
                      </span>
                      <strong>{hit.title}</strong>
                      <span className="search-hit-kind">{hit.matchType}</span>
                    </div>
                    <p>{hit.snippet}</p>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* LEARNING TOOLS & ACTIONS */}
        <div className="header-right">
          <button
            type="button"
            className="nav-action-btn"
            onClick={() => setCodeModalState({ open: true })}
            title="Luyện gõ lại code (Code Typing Challenge)"
          >
            <Code2 size={15} /> <span>Code Typing</span>
          </button>
          <button
            type="button"
            className="nav-action-btn"
            onClick={() => setQuizModalState({ open: true, source: 'ALL' })}
            title="Ngân hàng câu hỏi & Thi thử 60 phút"
          >
            <ClipboardCheck size={15} /> <span>Quiz &amp; Đề</span>
          </button>
          <button
            type="button"
            className="nav-action-btn"
            onClick={() => setFlashcardsOpen(true)}
            title="Flashcard Active Recall & Spaced Repetition"
          >
            <Layers size={15} /> <span>Flashcard</span>
          </button>
          <button
            type="button"
            className="nav-action-btn accent"
            onClick={() => setExamCenterState({ open: true, tab: 'exam-matrix' })}
            title="Ma trận 3 đề thi, Thư viện Highlight & Sao lưu"
          >
            <Target size={15} /> <span>Exam Center</span>
          </button>

          <button
            type="button"
            className="progress-chip"
            onClick={() => setExamCenterState({ open: true, tab: 'stats-review' })}
            title="Tiến độ học tập & Smart Review"
          >
            <span>{overallProgress.percent}%</span>
          </button>

          <button
            type="button"
            className={`icon-btn ${prefs.autoHighlight ? 'hl-on' : ''}`}
            onClick={() => updatePrefs({ autoHighlight: !prefs.autoHighlight })}
            title={
              prefs.autoHighlight
                ? 'Auto Highlight ĐANG BẬT (bôi đen chữ để tự tô) — nhấn để tắt khi muốn copy thường'
                : 'Auto Highlight đang tắt — nhấn để bật lại'
            }
            aria-label="Bật hoặc tắt Auto Highlight"
          >
            <Highlighter size={17} />
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={() => updatePrefs({ theme: prefs.theme === 'light' ? 'dark' : 'light' })}
            title={prefs.theme === 'light' ? 'Chuyển sang Dark Mode' : 'Chuyển sang Light Mode'}
            aria-label="Đổi chế độ sáng tối"
          >
            {prefs.theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>

          <div className="settings-anchor" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSettingsOpen((v) => !v)}
              title="Cài đặt hiển thị & Trợ năng"
              aria-label="Cài đặt"
            >
              <Settings size={17} />
            </button>
            {settingsOpen && (
              <div className="settings-popover">
                <h4>Cài đặt học tập &amp; Trợ năng</h4>
                <div className="set-row">
                  <span>Màu highlight mặc định</span>
                  <div className="set-swatches">
                    {HIGHLIGHT_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        className={`hl-swatch ${prefs.defaultHighlightColor === c.id ? 'active' : ''}`}
                        style={{ backgroundColor: c.bg, borderColor: c.border }}
                        title={`${c.label}: ${c.meaning}`}
                        onClick={() => updatePrefs({ defaultHighlightColor: c.id })}
                      />
                    ))}
                  </div>
                </div>
                <div className="set-row">
                  <span>Hướng bố cục Mindmap</span>
                  <div className="segmented-toggle small">
                    <button
                      type="button"
                      className={prefs.layoutDirection === 'two-sided' ? 'active' : ''}
                      onClick={() => updatePrefs({ layoutDirection: 'two-sided' })}
                    >
                      Hai phía
                    </button>
                    <button
                      type="button"
                      className={prefs.layoutDirection === 'left-to-right' ? 'active' : ''}
                      onClick={() => updatePrefs({ layoutDirection: 'left-to-right' })}
                    >
                      Trái → Phải
                    </button>
                  </div>
                </div>
                <div className="set-row">
                  <span>Cỡ chữ ({Math.round(prefs.fontSizeScale * 100)}%)</span>
                  <div className="segmented-toggle small">
                    <button
                      type="button"
                      onClick={() => updatePrefs({ fontSizeScale: Math.max(0.85, Math.round((prefs.fontSizeScale - 0.1) * 100) / 100) })}
                    >
                      A-
                    </button>
                    <button type="button" onClick={() => updatePrefs({ fontSizeScale: 1 })}>100%</button>
                    <button
                      type="button"
                      onClick={() => updatePrefs({ fontSizeScale: Math.min(1.25, Math.round((prefs.fontSizeScale + 0.1) * 100) / 100) })}
                    >
                      A+
                    </button>
                  </div>
                </div>
                <label className="set-check">
                  <input
                    type="checkbox"
                    checked={prefs.reducedMotion}
                    onChange={(e) => updatePrefs({ reducedMotion: e.target.checked })}
                  />
                  Giảm hiệu ứng chuyển động (Reduced Motion)
                </label>
                <div className="set-footer-links">
                  <button
                    type="button"
                    className="dp-mini-btn"
                    onClick={() => {
                      setSettingsOpen(false);
                      setExamCenterState({ open: true, tab: 'highlights' });
                    }}
                  >
                    Thư viện Highlight ({highlights.length})
                  </button>
                  <button
                    type="button"
                    className="dp-mini-btn"
                    onClick={() => {
                      setSettingsOpen(false);
                      setExamCenterState({ open: true, tab: 'backup' });
                    }}
                  >
                    Backup / Restore
                  </button>
                  <button
                    type="button"
                    className="dp-mini-btn"
                    onClick={() => {
                      setSettingsOpen(false);
                      window.print();
                    }}
                  >
                    <Printer size={12} /> In / PDF
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* VIEW MODE STRIP */}
      <div className="view-mode-bar" data-no-highlight="true">
        <div className="view-mode-pills" role="tablist" aria-label="Chế độ xem Mindmap">
          {VIEW_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={prefs.viewMode === m.id}
              className={`vm-pill ${prefs.viewMode === m.id ? 'active' : ''} ${m.id === 'exam-focus' ? 'red' : ''}`}
              onClick={() => {
                if (m.id === 'chapter' && activeChapterId === 'root') {
                  setActiveChapterId('ch01');
                }
                updatePrefs({ viewMode: m.id });
              }}
            >
              {m.id === 'exam-focus' && <Target size={12} />}
              {m.label}
            </button>
          ))}
        </div>

        {prefs.viewMode === 'chapter' && <button type="button" className="vm-pill sheet-switch" onClick={() => setChapterCanvas(v => !v)}>{chapterCanvas ? 'Mindmap dọc' : 'Sơ đồ kéo thả'}</button>}
        <div className="legend-hint">
          <span className="legend-red-box" /> Viền đỏ = Trọng tâm 3/3 đề
          <span className="sep">·</span>
          <span>
            {prefs.autoHighlight
              ? 'Bôi đen chữ = Tự highlight · Nhấn vùng tô để đổi màu / ghi chú'
              : 'Auto Highlight đang tắt (bôi đen để sao chép bình thường)'}
          </span>
          {(undoStack.length > 0 || redoStack.length > 0) && (
            <span className="hl-undo-group">
              <button
                type="button"
                className="dp-mini-btn"
                disabled={!undoStack.length}
                onClick={handleUndoHighlight}
                title="Hoàn tác highlight (Ctrl+Z)"
              >
                <Undo2 size={12} />
              </button>
              <button
                type="button"
                className="dp-mini-btn"
                disabled={!redoStack.length}
                onClick={handleRedoHighlight}
                title="Làm lại highlight (Ctrl+Shift+Z)"
              >
                <Redo2 size={12} />
              </button>
            </span>
          )}
        </div>
      </div>

      {/* MAIN WORKSPACE: SIDEBAR + MINDMAP CANVAS + DETAIL PANEL */}
      <div className="workspace-body">
        {sidebarOpen && (
          <nav className="chapter-sidebar" aria-label="Điều hướng theo chương" data-no-highlight="true">
            <div className="sidebar-head">
              <strong>Mục lục 8 Chương</strong>
              <button
                type="button"
                className="dp-mini-btn"
                onClick={() => selectChapter('root')}
              >
                Toàn cảnh
              </button>
            </div>
            <div className="chapter-nav-list">
              {CHAPTERS.map((ch) => {
                const chNode = CHAPTER_NODES.find((n) => n.id === ch.id);
                const topics = (chNode?.children ?? []).filter((c) => c.type !== 'SummaryNode');
                const critCount = topics.filter((c) => c.priority === 'critical').length;
                const doneCount = topics.filter((c) => (progressMap.get(c.id)?.status ?? 0) >= 3).length;
                const pct = topics.length ? Math.round((doneCount / topics.length) * 100) : 0;
                const isActive = activeChapterId === ch.id && prefs.viewMode === 'chapter';

                return (
                  <button
                    key={ch.id}
                    type="button"
                    className={`chapter-nav-item ${isActive ? 'active' : ''}`}
                    style={{ ['--ch-color' as string]: ch.color }}
                    onClick={() => selectChapter(ch.id)}
                  >
                    <div className="ch-nav-top">
                      <span className="ch-dot" style={{ backgroundColor: ch.color }}>
                        <AppIcon name={ch.icon} size={13} color="#fff" />
                      </span>
                      <div className="ch-nav-titles">
                        <strong>{ch.shortLabel}: {ch.title}</strong>
                        <small>{ch.weeks.join('–')} · {topics.length} mục · {critCount} trọng tâm</small>
                      </div>
                    </div>
                    <div className="ch-nav-progress">
                      <div className="ch-nav-bar" style={{ width: `${pct}%`, backgroundColor: ch.color }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        <main className="canvas-stage">
          {sheetChapter && activeChapterMeta ? <ChapterSheet
            chapter={sheetChapter}
            meta={activeChapterMeta}
            highlights={highlights}
            autoHighlight={prefs.autoHighlight}
            defaultColor={prefs.defaultHighlightColor}
            onCreateHighlight={handleCreateHighlight}
            onSelectHighlight={(hl, rect) => setActivePalette({ highlight: hl, rect })}
            onChapter={selectChapter}
            onOpen={(id) => navigateToNode(id, true)}
            onCode={(id) => setCodeModalState({ open: true, exerciseId: id })}
            onQuiz={(id) => setQuizModalState({ open: true, questionId: id, source: 'ALL' })}
          /> : <>
          <MindmapCanvas
            root={ROOT_NODE}
            viewMode={prefs.viewMode}
            activeChapterId={activeChapterId}
            selectedNodeId={selectedNodeId}
            expandedIds={expandedIds}
            layoutDirection={prefs.layoutDirection}
            showCrossLinks={prefs.showCrossLinks}
            showMiniMap={showMiniMap}
            progressMap={progressMap}
            bookmarksSet={bookmarksSet}
            wrongNodeIds={wrongNodeIds}
            highlights={highlights}
            autoHighlight={prefs.autoHighlight}
            defaultHighlightColor={prefs.defaultHighlightColor}
            cameraCommand={cameraCommand}
            onSelectNode={(nodeId, openDetail) => {
              const target = ALL_NODES_MAP.get(nodeId);
              setSelectedNodeId(nodeId);
              if (target) markVisitedAsRead(nodeId, target.chapterId);
              if (openDetail) setDetailOpen(true);
            }}
            onToggleExpand={handleToggleExpand}
            onCreateHighlight={handleCreateHighlight}
            onSelectHighlight={(hl, rect) => setActivePalette({ highlight: hl, rect })}
            onZoomChange={setZoomPercent}
          />

          {/* FLOATING TOOLBAR */}
          <div className="floating-toolbar" data-no-highlight="true" role="toolbar" aria-label="Công cụ điều khiển Mindmap">
            <button type="button" onClick={() => issueCamera('zoomOut')} title="Thu nhỏ (-)">
              <ZoomOut size={15} />
            </button>
            <span className="zoom-readout">{zoomPercent}%</span>
            <button type="button" onClick={() => issueCamera('zoomIn')} title="Phóng to (+)">
              <ZoomIn size={15} />
            </button>
            <button type="button" onClick={() => issueCamera('fit')} title="Vừa màn hình (0)">
              <Scan size={15} />
            </button>
            <button type="button" onClick={() => issueCamera('center')} title="Căn giữa sơ đồ">
              <Compass size={15} />
            </button>
            <button type="button" onClick={() => issueCamera('reset')} title="Đặt lại tỷ lệ 100%">
              <RotateCcw size={14} />
            </button>
            <span className="tb-sep" />
            <button type="button" onClick={handleExpandAll} title="Mở rộng toàn bộ nhánh">
              <Expand size={15} />
            </button>
            <button type="button" onClick={handleCollapseAll} title="Thu gọn toàn bộ nhánh">
              <Shrink size={15} />
            </button>
            <button
              type="button"
              className={prefs.viewMode === 'exam-focus' ? 'active red' : ''}
              onClick={() =>
                updatePrefs({ viewMode: prefs.viewMode === 'exam-focus' ? 'overview' : 'exam-focus' })
              }
              title="Lọc chỉ hiển thị kiến thức trọng tâm"
            >
              <Target size={15} />
            </button>
            <button
              type="button"
              className={prefs.showCrossLinks ? 'active' : ''}
              onClick={() => updatePrefs({ showCrossLinks: !prefs.showCrossLinks })}
              title="Bật/tắt đường liên kết chéo (Tiên quyết & Liên quan)"
            >
              <GitBranch size={15} />
            </button>
            <button
              type="button"
              className={showMiniMap ? 'active' : ''}
              onClick={() => setShowMiniMap((v) => !v)}
              title="Bật/tắt Mini Map"
            >
              <MapIcon size={15} />
            </button>
            <button type="button" onClick={toggleFullscreen} title="Toàn màn hình">
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={14} />}
            </button>
            {!detailOpen && selectedNodeId !== 'root' && (
              <button
                type="button"
                className="tb-open-detail"
                onClick={() => setDetailOpen(true)}
                title="Mở nội dung chi tiết của node đang chọn"
              >
                <ChevronLeft size={14} /> Chi tiết
              </button>
            )}
          </div>
          </>}
        </main>

        {/* EXPANDABLE DETAIL PANEL */}
        {detailOpen && (
          <DetailPanel
            node={selectedNode}
            status={progressMap.get(selectedNode.id)?.status ?? 0}
            isBookmarked={bookmarksSet.has(selectedNode.id)}
            notes={notes}
            highlights={highlights}
            autoHighlight={prefs.autoHighlight}
            defaultHighlightColor={prefs.defaultHighlightColor}
            onClose={() => setDetailOpen(false)}
            onNavigateNode={(id) => navigateToNode(id, true)}
            onChangeStatus={handleChangeStatus}
            onToggleBookmark={handleToggleBookmark}
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onTogglePinNote={handleTogglePinNote}
            onDeleteNote={handleDeleteNote}
            onCreateHighlight={handleCreateHighlight}
            onSelectHighlight={(hl, rect) => setActivePalette({ highlight: hl, rect })}
            onOpenCodeExercise={(exId) => setCodeModalState({ open: true, exerciseId: exId })}
            onOpenQuizQuestion={(qId) => setQuizModalState({ open: true, questionId: qId, source: 'ALL' })}
            onFocusBranch={(nid) => {
              setSelectedNodeId(nid);
              setExpandedIds((prev) => new Set([...prev, ...getAncestorIds(nid), nid]));
              updatePrefs({ viewMode: 'focus' });
            }}
          />
        )}
      </div>

      {/* FLOATING HIGHLIGHT COLOR PALETTE */}
      {activePalette && (
        <HighlightPalette
          highlight={activePalette.highlight}
          anchorRect={activePalette.rect}
          onChangeColor={handleChangeHighlightColor}
          onSaveNote={handleSaveHighlightNote}
          onDelete={handleDeleteHighlight}
          onClose={() => setActivePalette(null)}
        />
      )}

      {/* FEATURE MODALS (Lazy-loaded for fast initial Mindmap boot) */}
      <Suspense fallback={null}>
        {codeModalState.open && (
          <CodeTypingModal
            initialExerciseId={codeModalState.exerciseId}
            codeAttempts={codeAttempts}
            onRecordAttempt={handleRecordCodeAttempt}
            onJumpToNode={(nid) => navigateToNode(nid, true)}
            onClose={() => setCodeModalState({ open: false })}
          />
        )}

        {quizModalState.open && (
          <QuizExamModal
            initialQuestionId={quizModalState.questionId}
            initialSource={quizModalState.source}
            quizAttempts={quizAttempts}
            onRecordAttempt={handleRecordQuizAttempt}
            onJumpToNode={(nid) => navigateToNode(nid, true)}
            onClose={() => setQuizModalState({ open: false })}
          />
        )}

        {flashcardsOpen && (
          <FlashcardsModal
            srStates={flashcardStates}
            onRateCard={handleRateFlashcard}
            onJumpToNode={(nid) => navigateToNode(nid, true)}
            onClose={() => setFlashcardsOpen(false)}
          />
        )}

        {examCenterState.open && (
          <ExamCenterModal
            initialTab={examCenterState.tab}
            preferences={prefs}
            highlights={highlights}
            notes={notes}
            bookmarks={bookmarks}
            progressMap={progressMap}
            quizAttempts={quizAttempts}
            codeAttempts={codeAttempts}
            flashcardStates={flashcardStates}
            onJumpToNode={(nid) => navigateToNode(nid, true)}
            onStartExamPractice={(examId) => {
              setExamCenterState({ open: false });
              setQuizModalState({ open: true, source: examId });
            }}
            onDeleteHighlight={handleDeleteHighlight}
            onDeleteNote={handleDeleteNote}
            onRemoveBookmark={(nid) => handleToggleBookmark(nid, '')}
            onImportBundle={handleImportBundle}
            onResetAllData={handleResetAllData}
            onClose={() => setExamCenterState({ open: false })}
          />
        )}
      </Suspense>
    </div>
  );
}