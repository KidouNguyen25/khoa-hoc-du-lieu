import type {
  CodeAttemptRecord,
  FlashcardSRState,
  KnowledgeNode,
  NodeProgressRecord,
  QuizAttemptRecord,
} from '@/types';
import { ALL_NODES_LIST } from '@/data';
import { FLASHCARDS } from '@/data/flashcards';

export interface SmartReviewItem {
  node: KnowledgeNode;
  score: number;
  reasons: string[];
}

export function buildSmartReviewList(
  progressMap: Map<string, NodeProgressRecord>,
  quizAttempts: QuizAttemptRecord[],
  codeAttempts: CodeAttemptRecord[],
  flashcardStates: Map<string, FlashcardSRState>,
  now = Date.now()
): SmartReviewItem[] {
  const wrongByNode = new Map<string, number>();
  for (const att of quizAttempts) {
    if (!att.isCorrect) {
      for (const nid of att.nodeIds) {
        wrongByNode.set(nid, (wrongByNode.get(nid) ?? 0) + 1);
      }
    }
  }

  const lowCodeByNode = new Map<string, number>();
  for (const att of codeAttempts) {
    if (!att.passed || att.accuracy < 90) {
      lowCodeByNode.set(att.nodeId, (lowCodeByNode.get(att.nodeId) ?? 0) + 1);
    }
  }

  const dueCardsByNode = new Map<string, number>();
  for (const fc of FLASHCARDS) {
    const st = flashcardStates.get(fc.id);
    if (!st || st.nextReviewAt <= now) {
      dueCardsByNode.set(fc.nodeId, (dueCardsByNode.get(fc.nodeId) ?? 0) + 1);
    }
  }

  const results: SmartReviewItem[] = [];

  for (const node of ALL_NODES_LIST) {
    if (node.id === 'root' || node.type === 'ChapterNode' || node.type === 'SummaryNode') continue;

    let score = 0;
    const reasons: string[] = [];

    const prog = progressMap.get(node.id);
    const status = prog?.status ?? 0;

    if (node.priority === 'critical') {
      score += 35;
      reasons.push('Kiến thức trọng tâm (khung đỏ)');
    } else if (node.priority === 'important') {
      score += 18;
    }

    if (status === 4) {
      score += 40;
      reasons.push('Đang đánh dấu "Cần ôn lại"');
    } else if (status === 0) {
      score += 22;
      reasons.push('Chưa học');
    } else if (status === 1 || status === 2) {
      score += 12;
      reasons.push('Đang học dở');
    } else if (status === 5) {
      score -= 35;
    }

    const wrongCount = wrongByNode.get(node.id) ?? 0;
    if (wrongCount > 0) {
      score += Math.min(45, wrongCount * 20);
      reasons.push(`Từng trả lời sai ${wrongCount} câu Quiz`);
    }

    const codeWeak = lowCodeByNode.get(node.id) ?? 0;
    if (codeWeak > 0) {
      score += Math.min(30, codeWeak * 15);
      reasons.push('Bài luyện gõ code chưa đạt chuẩn');
    }

    const dueFc = dueCardsByNode.get(node.id) ?? 0;
    if (dueFc > 0 && status < 5) {
      score += 12;
      reasons.push(`${dueFc} Flashcard đến hạn ôn`);
    }

    if (score >= 25 && reasons.length > 0) {
      results.push({ node, score, reasons });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 12);
}
