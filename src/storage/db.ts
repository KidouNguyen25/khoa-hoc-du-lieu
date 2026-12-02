import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  BookmarkItem,
  CodeAttemptRecord,
  ExportBundle,
  FlashcardSRState,
  NodeProgressRecord,
  PersonalNote,
  QuizAttemptRecord,
  TextHighlight,
  UserPreferences,
} from '@/types';

const DB_NAME = 'khdl_mindmap_db';
export const DB_SCHEMA_VERSION = 1;
const PREFS_KEY = 'khdl_mindmap_prefs_v1';

interface KhdlDbSchema extends DBSchema {
  highlights: { key: string; value: TextHighlight; indexes: { by_node: string; by_chapter: string } };
  notes: { key: string; value: PersonalNote; indexes: { by_node: string } };
  bookmarks: { key: string; value: BookmarkItem };
  progress: { key: string; value: NodeProgressRecord; indexes: { by_chapter: string } };
  quizAttempts: { key: string; value: QuizAttemptRecord; indexes: { by_question: string } };
  codeAttempts: { key: string; value: CodeAttemptRecord; indexes: { by_exercise: string } };
  flashcardStates: { key: string; value: FlashcardSRState };
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'light',
  autoHighlight: true,
  defaultHighlightColor: 'yellow',
  fontSizeScale: 1,
  reducedMotion: false,
  showCrossLinks: false,
  lastChapterId: 'root',
  viewMode: 'overview',
  layoutDirection: 'two-sided',
};

let dbPromise: Promise<IDBPDatabase<KhdlDbSchema>> | null = null;

function isIndexedDbAvailable(): boolean {
  return typeof indexedDB !== 'undefined';
}

export function getDb(): Promise<IDBPDatabase<KhdlDbSchema>> {
  if (!isIndexedDbAvailable()) {
    return Promise.reject(new Error('IndexedDB không khả dụng trên trình duyệt này.'));
  }
  if (!dbPromise) {
    dbPromise = openDB<KhdlDbSchema>(DB_NAME, DB_SCHEMA_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('highlights')) {
          const store = db.createObjectStore('highlights', { keyPath: 'id' });
          store.createIndex('by_node', 'nodeId');
          store.createIndex('by_chapter', 'chapterId');
        }
        if (!db.objectStoreNames.contains('notes')) {
          const store = db.createObjectStore('notes', { keyPath: 'id' });
          store.createIndex('by_node', 'nodeId');
        }
        if (!db.objectStoreNames.contains('bookmarks')) {
          db.createObjectStore('bookmarks', { keyPath: 'nodeId' });
        }
        if (!db.objectStoreNames.contains('progress')) {
          const store = db.createObjectStore('progress', { keyPath: 'nodeId' });
          store.createIndex('by_chapter', 'chapterId');
        }
        if (!db.objectStoreNames.contains('quizAttempts')) {
          const store = db.createObjectStore('quizAttempts', { keyPath: 'id' });
          store.createIndex('by_question', 'questionId');
        }
        if (!db.objectStoreNames.contains('codeAttempts')) {
          const store = db.createObjectStore('codeAttempts', { keyPath: 'id' });
          store.createIndex('by_exercise', 'exerciseId');
        }
        if (!db.objectStoreNames.contains('flashcardStates')) {
          db.createObjectStore('flashcardStates', { keyPath: 'cardId' });
        }
      },
    });
  }
  return dbPromise;
}

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return { ...DEFAULT_PREFERENCES, ...parsed };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(prefs: UserPreferences): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Không thể lưu cài đặt vào LocalStorage.' };
  }
}

export interface LearningStoreSnapshot {
  highlights: TextHighlight[];
  notes: PersonalNote[];
  bookmarks: BookmarkItem[];
  progress: NodeProgressRecord[];
  quizAttempts: QuizAttemptRecord[];
  codeAttempts: CodeAttemptRecord[];
  flashcardStates: FlashcardSRState[];
}

export async function loadAllLearningData(): Promise<LearningStoreSnapshot> {
  if (!isIndexedDbAvailable()) {
    return {
      highlights: [],
      notes: [],
      bookmarks: [],
      progress: [],
      quizAttempts: [],
      codeAttempts: [],
      flashcardStates: [],
    };
  }
  const db = await getDb();
  const [highlights, notes, bookmarks, progress, quizAttempts, codeAttempts, flashcardStates] =
    await Promise.all([
      db.getAll('highlights'),
      db.getAll('notes'),
      db.getAll('bookmarks'),
      db.getAll('progress'),
      db.getAll('quizAttempts'),
      db.getAll('codeAttempts'),
      db.getAll('flashcardStates'),
    ]);
  return { highlights, notes, bookmarks, progress, quizAttempts, codeAttempts, flashcardStates };
}

export async function putHighlight(item: TextHighlight): Promise<void> {
  const db = await getDb();
  await db.put('highlights', item);
}

export async function deleteHighlightDb(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('highlights', id);
}

export async function putNote(item: PersonalNote): Promise<void> {
  const db = await getDb();
  await db.put('notes', item);
}

export async function deleteNoteDb(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('notes', id);
}

export async function putBookmark(item: BookmarkItem): Promise<void> {
  const db = await getDb();
  await db.put('bookmarks', item);
}

export async function deleteBookmarkDb(nodeId: string): Promise<void> {
  const db = await getDb();
  await db.delete('bookmarks', nodeId);
}

export async function putProgress(item: NodeProgressRecord): Promise<void> {
  const db = await getDb();
  await db.put('progress', item);
}

export async function putQuizAttempt(item: QuizAttemptRecord): Promise<void> {
  const db = await getDb();
  await db.put('quizAttempts', item);
}

export async function putCodeAttempt(item: CodeAttemptRecord): Promise<void> {
  const db = await getDb();
  await db.put('codeAttempts', item);
}

export async function putFlashcardState(item: FlashcardSRState): Promise<void> {
  const db = await getDb();
  await db.put('flashcardStates', item);
}

export async function clearAllLearningData(): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  const db = await getDb();
  const stores = [
    'highlights',
    'notes',
    'bookmarks',
    'progress',
    'quizAttempts',
    'codeAttempts',
    'flashcardStates',
  ] as const;
  await Promise.all(stores.map((s) => db.clear(s)));
}

export function validateExportBundle(input: unknown): { valid: boolean; error?: string; bundle?: ExportBundle } {
  if (!input || typeof input !== 'object') {
    return { valid: false, error: 'Tệp sao lưu không phải đối tượng JSON hợp lệ.' };
  }
  const obj = input as Record<string, unknown>;
  if (obj.app !== 'khdl-mindmap' || typeof obj.schemaVersion !== 'number') {
    return { valid: false, error: 'Tệp không đúng định dạng sao lưu của KHDL Mindmap.' };
  }
  const arrayKeys = [
    'highlights',
    'notes',
    'bookmarks',
    'progress',
    'quizAttempts',
    'codeAttempts',
    'flashcardStates',
  ];
  for (const key of arrayKeys) {
    if (!Array.isArray(obj[key])) {
      return { valid: false, error: `Thiếu hoặc sai định dạng danh sách "${key}".` };
    }
  }
  return { valid: true, bundle: obj as unknown as ExportBundle };
}

export async function importLearningBundle(
  bundle: ExportBundle,
  mode: 'overwrite' | 'merge'
): Promise<void> {
  const db = await getDb();
  if (mode === 'overwrite') {
    await clearAllLearningData();
  }
  const tx = db.transaction(
    ['highlights', 'notes', 'bookmarks', 'progress', 'quizAttempts', 'codeAttempts', 'flashcardStates'],
    'readwrite'
  );
  await Promise.all([
    ...bundle.highlights.map((x) => tx.objectStore('highlights').put(x)),
    ...bundle.notes.map((x) => tx.objectStore('notes').put(x)),
    ...bundle.bookmarks.map((x) => tx.objectStore('bookmarks').put(x)),
    ...bundle.progress.map((x) => tx.objectStore('progress').put(x)),
    ...bundle.quizAttempts.map((x) => tx.objectStore('quizAttempts').put(x)),
    ...bundle.codeAttempts.map((x) => tx.objectStore('codeAttempts').put(x)),
    ...bundle.flashcardStates.map((x) => tx.objectStore('flashcardStates').put(x)),
    tx.done,
  ]);
  if (bundle.preferences) {
    savePreferences({ ...DEFAULT_PREFERENCES, ...bundle.preferences });
  }
}
