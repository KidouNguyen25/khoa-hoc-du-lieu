import type { KnowledgeNode } from '@/types';
import { CHAPTERS, CHAPTER_MAP } from './metadata/chapters';
import { CH01_NODE } from './chapters/ch01';
import { CH02_NODE } from './chapters/ch02';
import { CH03_NODE } from './chapters/ch03';
import { CH04_NODE } from './chapters/ch04';
import { CH05_NODE } from './chapters/ch05';
import { CH06_NODE } from './chapters/ch06';
import { CH07_NODE } from './chapters/ch07';
import { CH08_NODE } from './chapters/ch08';
import { CH_EXAM_NODE } from './chapters/chExam';
import { enrichChapterNode } from './enrichTree';

const ENRICHED_CHAPTERS: KnowledgeNode[] = [
  enrichChapterNode(CH01_NODE),
  enrichChapterNode(CH02_NODE),
  enrichChapterNode(CH03_NODE),
  enrichChapterNode(CH04_NODE),
  enrichChapterNode(CH05_NODE),
  enrichChapterNode(CH06_NODE),
  enrichChapterNode(CH07_NODE),
  enrichChapterNode(CH08_NODE),
  enrichChapterNode(CH_EXAM_NODE),
];

export const ROOT_NODE: KnowledgeNode = {
  id: 'root',
  parentId: null,
  chapterId: 'root',
  weekIds: ['Tuần 1–13'],
  title: 'KHOA HỌC DỮ LIỆU',
  englishTerm: 'DATA SCIENCE',
  type: 'RootNode',
  icon: 'graduation-cap',
  summary:
    'Hệ sinh thái Mindmap học tập và ôn thi Khoa học dữ liệu trong Kinh tế & Kinh doanh: 8 chương giáo trình chuẩn, 72 chủ đề trọng yếu, bằng chứng từ 3 bộ đề thi, Smart Highlight, Code Typing Challenge và Mock Exam.',
  contentBlocks: [
    {
      id: 'root-b01',
      kind: 'paragraph',
      title: 'Cách học hiệu quả trên KHDL Mindmap',
      text: 'Chọn một chương trên thanh điều hướng hoặc phóng to trực tiếp trên Mindmap. Các node đóng khung VIỀN ĐỎ là kiến thức trọng tâm xuất hiện lặp lại trong 3 bộ đề thi. Bôi đen bất kỳ đoạn chữ nào để tự động highlight và lưu vào thư viện ôn thi cá nhân.',
    },
  ],
  priority: 'critical',
  priorityReasons: ['Node gốc kết nối toàn bộ 8 chương giáo trình và nhánh Phân tích đề thi'],
  examReferences: [],
  relatedNodeIds: [],
  prerequisiteIds: [],
  sourceReferences: ['Giáo trình KHDL (8 chương) + 3 bộ đề thi EXAM-01, EXAM-02, EXAM-03'],
  exerciseIds: [],
  flashcardIds: [],
  order: 0,
  contentVersion: 1,
  children: ENRICHED_CHAPTERS,
};

export const CHAPTER_NODES: KnowledgeNode[] = ROOT_NODE.children;

export const ALL_NODES_LIST: KnowledgeNode[] = [];
export const ALL_NODES_MAP = new Map<string, KnowledgeNode>();

function indexTree(node: KnowledgeNode) {
  ALL_NODES_LIST.push(node);
  ALL_NODES_MAP.set(node.id, node);
  for (const child of node.children) {
    indexTree(child);
  }
}
indexTree(ROOT_NODE);

const CHAPTER_ID_SET = new Set(CHAPTERS.map((c) => c.id));

/** Core Level-2 curriculum & exam topics used as primary denominator for study progress */
export const TOPIC_STUDY_NODES: KnowledgeNode[] = ALL_NODES_LIST.filter(
  (n) => n.parentId !== null && CHAPTER_ID_SET.has(n.parentId) && n.type !== 'SummaryNode'
);

export function getAncestorIds(nodeId: string): string[] {
  const path: string[] = [];
  let cur = ALL_NODES_MAP.get(nodeId);
  while (cur && cur.parentId) {
    path.unshift(cur.parentId);
    cur = ALL_NODES_MAP.get(cur.parentId);
  }
  return path;
}

export function getChapterNode(chapterId: string): KnowledgeNode | undefined {
  return CHAPTER_NODES.find((c) => c.id === chapterId);
}

export { CHAPTERS, CHAPTER_MAP };
