import { describe, expect, it } from 'vitest';
import { ROOT_NODE, ALL_NODES_LIST } from '@/data';
import { computeMindmapLayout } from '@/features/mindmap-engine/layout';
import {
  resolveHighlightRange,
  segmentTextWithHighlights,
} from '@/features/highlight/highlightEngine';
import { compareTypedCode } from '@/features/code-typing/diffEngine';
import { normalizeVietnamese, searchKnowledge } from '@/features/search/searchEngine';
import { computeNextSRState } from '@/features/spaced-repetition/sm2';
import { validateExportBundle } from '@/storage/db';
import type { TextHighlight } from '@/types';

describe('Mindmap Layout Engine', () => {
  it('computes non-overlapping positions for overview mode with expanded chapter', () => {
    const res = computeMindmapLayout({
      root: ROOT_NODE,
      viewMode: 'overview',
      activeChapterId: 'root',
      selectedNodeId: 'ch01-t01',
      expandedIds: new Set(['root', 'ch01', 'ch08']),
      layoutDirection: 'two-sided',
      showCrossLinks: true,
      progressMap: new Map(),
      wrongNodeIds: new Set(),
    });

    expect(res.nodes.length).toBeGreaterThan(20);
    expect(res.edges.length).toBeGreaterThan(18);

    // Check pairwise bounding-box non-overlap for every pair of positioned nodes
    for (let i = 0; i < res.nodes.length; i++) {
      for (let j = i + 1; j < res.nodes.length; j++) {
        const a = res.nodes[i];
        const b = res.nodes[j];
        const overlapX = a.x < b.x + b.width && a.x + a.width > b.x;
        const overlapY = a.y < b.y + b.height && a.y + a.height > b.y;
        expect(overlapX && overlapY, `Overlap between ${a.node.id} and ${b.node.id}`).toBe(false);
      }
    }
  });

  it('computes non-overlapping deep multi-level positions when topics and algorithms are expanded', () => {
    const deep = computeMindmapLayout({
      root: ROOT_NODE,
      viewMode: 'chapter',
      activeChapterId: 'ch08',
      selectedNodeId: 'ch08-t03-algo',
      expandedIds: new Set(['ch08', 'ch08-t03', 'ch08-t03-algo', 'ch08-t11']),
      layoutDirection: 'two-sided',
      showCrossLinks: false,
      progressMap: new Map(),
      wrongNodeIds: new Set(),
    });

    // Verify Level 3 (Formula/Algo/Practice) and Level 4 (Steps/Impl) nodes are positioned
    expect(deep.nodes.some((n) => n.node.id === 'ch08-t03-formula')).toBe(true);
    expect(deep.nodes.some((n) => n.node.id === 'ch08-t03-algo-steps')).toBe(true);

    for (let i = 0; i < deep.nodes.length; i++) {
      for (let j = i + 1; j < deep.nodes.length; j++) {
        const a = deep.nodes[i];
        const b = deep.nodes[j];
        const overlapX = a.x < b.x + b.width && a.x + a.width > b.x;
        const overlapY = a.y < b.y + b.height && a.y + a.height > b.y;
        expect(overlapX && overlapY, `Deep overlap between ${a.node.id} and ${b.node.id}`).toBe(false);
      }
    }
  });

  it('filters correctly in exam-focus and formula modes preserving parent hierarchy', () => {
    const examFocus = computeMindmapLayout({
      root: ROOT_NODE,
      viewMode: 'exam-focus',
      activeChapterId: 'root',
      selectedNodeId: 'root',
      expandedIds: new Set(['root']),
      layoutDirection: 'left-to-right',
      showCrossLinks: false,
      progressMap: new Map(),
      wrongNodeIds: new Set(),
    });
    expect(examFocus.nodes.some((n) => n.node.priority === 'critical')).toBe(true);

    const formulaView = computeMindmapLayout({
      root: ROOT_NODE,
      viewMode: 'formula',
      activeChapterId: 'root',
      selectedNodeId: 'root',
      expandedIds: new Set(['root']),
      layoutDirection: 'two-sided',
      showCrossLinks: false,
      progressMap: new Map(),
      wrongNodeIds: new Set(),
    });
    expect(formulaView.nodes.some((n) => n.node.id === 'ch08-t11')).toBe(true);
  });
});

describe('Smart Highlight Engine', () => {
  const sampleText = 'Ba trụ cột KHDL gồm Toán & Thống kê, Khoa học máy tính và Kiến thức chuyên ngành.';

  const makeHl = (overrides: Partial<TextHighlight>): TextHighlight => ({
    id: 'hl-1',
    nodeId: 'ch01-t01',
    chapterId: 'ch01',
    blockId: 'b1',
    selectedText: 'Toán & Thống kê',
    startOffset: 20,
    endOffset: 35,
    prefixContext: 'Ba trụ cột KHDL gồm ',
    suffixContext: ', Khoa học máy tính',
    color: 'yellow',
    note: '',
    createdAt: 1000,
    updatedAt: 1000,
    ...overrides,
  });

  it('restores highlight by exact offset and falls back to context if text shifted', () => {
    const hl = makeHl({});
    const exact = resolveHighlightRange(sampleText, hl);
    expect(exact).toEqual({ start: 20, end: 35, needsReview: false });

    const shiftedText = `Ghi chú: ${sampleText}`;
    const recovered = resolveHighlightRange(shiftedText, hl);
    expect(recovered).toEqual({ start: 29, end: 44, needsReview: false });
  });

  it('handles overlapping highlights cleanly without losing text', () => {
    const hl1 = makeHl({ id: 'hl-1', selectedText: 'Toán & Thống kê', startOffset: 20, endOffset: 35, color: 'yellow', createdAt: 1 });
    const hl2 = makeHl({ id: 'hl-2', selectedText: 'Thống kê, Khoa', startOffset: 27, endOffset: 41, color: 'green', createdAt: 2 });

    const segments = segmentTextWithHighlights(sampleText, [hl1, hl2]);
    const reconstructed = segments.map((s) => s.text).join('');
    expect(reconstructed).toBe(sampleText);
    expect(segments.some((s) => s.highlight?.id === 'hl-1')).toBe(true);
    expect(segments.some((s) => s.highlight?.id === 'hl-2')).toBe(true);
  });
});

describe('Code Typing Diff Engine', () => {
  it('computes exact match, wrong chars, missing chars, and extra chars accurately', () => {
    const expected = 'print(a.sum(axis=0))';
    const perfect = compareTypedCode(expected, expected);
    expect(perfect.isExactMatch).toBe(true);
    expect(perfect.accuracy).toBe(100);
    expect(perfect.missingChars).toBe(0);

    const partial = compareTypedCode(expected, 'print(a.sum(axis=1');
    expect(partial.isExactMatch).toBe(false);
    expect(partial.wrongChars).toBe(1);
    expect(partial.missingChars).toBe(2);

    const extra = compareTypedCode('x = 1', 'x = 123');
    expect(extra.extraChars).toBe(2);
  });
});

describe('Vietnamese Search Engine', () => {
  it('matches accented and unaccented Vietnamese and English terms', () => {
    expect(normalizeVietnamese('Khoa học dữ liệu — Định nghĩa')).toBe('khoa hoc du lieu — dinh nghia');

    const hits1 = searchKnowledge('qua khop overfitting');
    expect(hits1.some((h) => h.nodeId === 'ch08-t09')).toBe(true);

    const hits2 = searchKnowledge('read_html');
    expect(hits2.some((h) => h.nodeId === 'ch04-t05')).toBe(true);
  });
});

describe('Spaced Repetition & Backup Validation', () => {
  it('adjusts SM-2 intervals based on rating', () => {
    const s1 = computeNextSRState(undefined, 'fc-ch01-01', 'good', 1_000_000);
    expect(s1.repetitions).toBe(1);
    expect(s1.intervalDays).toBe(1);

    const s2 = computeNextSRState(s1, 'fc-ch01-01', 'good', 1_000_000);
    expect(s2.intervalDays).toBe(3);

    const reset = computeNextSRState(s2, 'fc-ch01-01', 'again', 1_000_000);
    expect(reset.repetitions).toBe(0);
  });

  it('rejects malformed import files and accepts valid backup bundles', () => {
    expect(validateExportBundle({ app: 'other' }).valid).toBe(false);
    expect(
      validateExportBundle({
        app: 'khdl-mindmap',
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        highlights: [],
        notes: [],
        bookmarks: [],
        progress: [],
        quizAttempts: [],
        codeAttempts: [],
        flashcardStates: [],
      }).valid
    ).toBe(true);
  });

  it('covers all 8 curriculum chapters plus exam analysis branch', () => {
    expect(ROOT_NODE.children.length).toBe(9);
    expect(ALL_NODES_LIST.length).toBeGreaterThan(80);
  });
});
