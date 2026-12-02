import type { KnowledgeNode, PersonalNote, TextHighlight } from '@/types';
import { ALL_NODES_LIST } from '@/data';
import { QUESTION_BANK } from '@/data/questions';

export function normalizeVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export interface SearchHit {
  nodeId: string;
  chapterId: string;
  title: string;
  snippet: string;
  matchType: 'title' | 'term' | 'formula' | 'code' | 'content' | 'exam' | 'note' | 'highlight';
  score: number;
}

function extractNodeSearchFields(node: KnowledgeNode) {
  const formulaTexts: string[] = [];
  const codeTexts: string[] = [];
  const bodyTexts: string[] = [node.summary];

  for (const b of node.contentBlocks) {
    if (b.title) bodyTexts.push(b.title);
    if (b.text) bodyTexts.push(b.text);
    if (b.items) bodyTexts.push(b.items.join(' '));
    if (b.rows) bodyTexts.push(b.rows.flat().join(' '));
    if (b.formula) {
      formulaTexts.push(b.formula.name, b.formula.latex, b.formula.interpretation);
    }
    if (b.algorithm) {
      formulaTexts.push(b.algorithm.name, b.algorithm.principle);
      codeTexts.push(b.algorithm.code);
    }
    if (b.codeSpec) {
      codeTexts.push(b.codeSpec.code, b.codeSpec.keySyntax.join(' '), b.codeSpec.librariesAndFunctions.join(' '));
    }
  }

  return {
    titleNorm: normalizeVietnamese(node.title),
    termNorm: normalizeVietnamese(node.englishTerm ?? ''),
    formulaNorm: normalizeVietnamese(formulaTexts.join(' ')),
    codeNorm: normalizeVietnamese(codeTexts.join(' ')),
    bodyNorm: normalizeVietnamese(bodyTexts.join(' ')),
  };
}

const NODE_SEARCH_INDEX = ALL_NODES_LIST.map((node) => ({
  node,
  fields: extractNodeSearchFields(node),
}));

export function searchKnowledge(
  rawQuery: string,
  notes: PersonalNote[] = [],
  highlights: TextHighlight[] = []
): SearchHit[] {
  const query = normalizeVietnamese(rawQuery);
  if (!query) return [];

  const tokens = query.split(/\s+/).filter(Boolean);
  const hitsMap = new Map<string, SearchHit>();

  const matchesAll = (text: string) => tokens.every((t) => text.includes(t));

  for (const { node, fields } of NODE_SEARCH_INDEX) {
    if (node.id === 'root') continue;

    let score = 0;
    let matchType: SearchHit['matchType'] = 'content';

    if (matchesAll(fields.titleNorm)) {
      score = 100;
      matchType = 'title';
    } else if (fields.termNorm && matchesAll(fields.termNorm)) {
      score = 92;
      matchType = 'term';
    } else if (fields.formulaNorm && matchesAll(fields.formulaNorm)) {
      score = 84;
      matchType = 'formula';
    } else if (fields.codeNorm && matchesAll(fields.codeNorm)) {
      score = 80;
      matchType = 'code';
    } else if (matchesAll(fields.bodyNorm)) {
      score = 68;
      matchType = 'content';
    }

    if (score > 0) {
      if (node.priority === 'critical') score += 8;
      hitsMap.set(node.id, {
        nodeId: node.id,
        chapterId: node.chapterId,
        title: node.title,
        snippet: node.summary,
        matchType,
        score,
      });
    }
  }

  // Search questions and map back to their primary Mindmap node
  for (const q of QUESTION_BANK) {
    const qNorm = normalizeVietnamese(`${q.id} ${q.title} ${q.content} ${q.explanation}`);
    if (matchesAll(qNorm) && q.relatedNodeIds[0]) {
      const targetId = q.relatedNodeIds[0];
      if (!hitsMap.has(targetId)) {
        hitsMap.set(targetId, {
          nodeId: targetId,
          chapterId: q.chapterId,
          title: `[${q.id}] ${q.title}`,
          snippet: q.content.slice(0, 120),
          matchType: 'exam',
          score: 74,
        });
      }
    }
  }

  // Search personal notes
  for (const note of notes) {
    if (matchesAll(normalizeVietnamese(note.content))) {
      const existing = hitsMap.get(note.nodeId);
      if (!existing || existing.score < 76) {
        hitsMap.set(note.nodeId, {
          nodeId: note.nodeId,
          chapterId: note.chapterId,
          title: existing?.title ?? `Ghi chú tại ${note.nodeId}`,
          snippet: `Ghi chú: ${note.content.slice(0, 100)}`,
          matchType: 'note',
          score: 76,
        });
      }
    }
  }

  // Search personal highlights
  for (const hl of highlights) {
    if (matchesAll(normalizeVietnamese(`${hl.selectedText} ${hl.note}`))) {
      const existing = hitsMap.get(hl.nodeId);
      if (!existing || existing.score < 75) {
        hitsMap.set(hl.nodeId, {
          nodeId: hl.nodeId,
          chapterId: hl.chapterId,
          title: existing?.title ?? `Highlight tại ${hl.nodeId}`,
          snippet: `Highlight: "${hl.selectedText.slice(0, 90)}"`,
          matchType: 'highlight',
          score: 75,
        });
      }
    }
  }

  return [...hitsMap.values()].sort((a, b) => b.score - a.score).slice(0, 25);
}
