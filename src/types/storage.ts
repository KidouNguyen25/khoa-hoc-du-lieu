export type MasteryStatus = 0 | 1 | 2 | 3 | 4 | 5;
// 0: Chưa học, 1: Đã đọc, 2: Đang học, 3: Đã hiểu, 4: Cần ôn lại, 5: Thành thạo

export type HighlightColor = 'yellow' | 'green' | 'blue' | 'pink' | 'orange' | 'purple';

export type MindmapViewMode =
  | 'overview'
  | 'chapter'
  | 'focus'
  | 'exam-focus'
  | 'formula'
  | 'code'
  | 'review';

export type CodeMasteryStatus =
  | 'not-started'
  | 'read'
  | 'practicing'
  | 'typed-success'
  | 'needs-review'
  | 'mastered';

export interface TextHighlight {
  id: string;
  nodeId: string;
  chapterId: string;
  blockId: string;
  selectedText: string;
  startOffset: number;
  endOffset: number;
  prefixContext: string;
  suffixContext: string;
  color: HighlightColor;
  note: string;
  needsReview?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface PersonalNote {
  id: string;
  nodeId: string;
  chapterId: string;
  content: string;
  pinned: boolean;
  linkedHighlightId?: string;
  createdAt: number;
  updatedAt: number;
}

export interface BookmarkItem {
  nodeId: string;
  chapterId: string;
  createdAt: number;
}

export interface NodeProgressRecord {
  nodeId: string;
  chapterId: string;
  status: MasteryStatus;
  readCount: number;
  lastVisitedAt: number;
  updatedAt: number;
}

export interface QuizAttemptRecord {
  id: string;
  questionId: string;
  nodeIds: string[];
  chapterId: string;
  selectedAnswer: string | string[];
  isCorrect: boolean;
  mode: 'practice' | 'mock-exam';
  timestamp: number;
}

export interface CodeAttemptRecord {
  id: string;
  exerciseId: string;
  nodeId: string;
  chapterId: string;
  mode: 'copy' | 'memory' | 'fill-blank' | 'debug' | 'output' | 'explain' | 'free';
  accuracy: number;
  correctChars: number;
  wrongChars: number;
  errors: number;
  durationMs: number;
  passed: boolean;
  timestamp: number;
}

export interface FlashcardSRState {
  cardId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: number;
  lastRating?: 'again' | 'hard' | 'good' | 'easy';
  updatedAt: number;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  autoHighlight: boolean;
  defaultHighlightColor: HighlightColor;
  fontSizeScale: number;
  reducedMotion: boolean;
  showCrossLinks: boolean;
  lastChapterId: string;
  viewMode: MindmapViewMode;
  layoutDirection: 'two-sided' | 'left-to-right';
}

export interface ExportBundle {
  schemaVersion: number;
  app: 'khdl-mindmap';
  exportedAt: string;
  preferences: UserPreferences;
  highlights: TextHighlight[];
  notes: PersonalNote[];
  bookmarks: BookmarkItem[];
  progress: NodeProgressRecord[];
  quizAttempts: QuizAttemptRecord[];
  codeAttempts: CodeAttemptRecord[];
  flashcardStates: FlashcardSRState[];
}
