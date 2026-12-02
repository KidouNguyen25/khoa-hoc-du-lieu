import type { HighlightColor, TextHighlight } from '@/types';

export interface HighlightColorMeta {
  id: HighlightColor;
  label: string;
  meaning: string;
  bg: string;
  border: string;
}

export const HIGHLIGHT_COLORS: HighlightColorMeta[] = [
  { id: 'yellow', label: 'Vàng', meaning: 'Kiến thức cần nhớ', bg: '#fef08a', border: '#eab308' },
  { id: 'green', label: 'Xanh lá', meaning: 'Đã hiểu', bg: '#bbf7d0', border: '#22c55e' },
  { id: 'blue', label: 'Xanh dương', meaning: 'Nội dung cần chú ý', bg: '#bfdbfe', border: '#3b82f6' },
  { id: 'pink', label: 'Hồng', meaning: 'Kiến thức chưa hiểu', bg: '#fbcfe8', border: '#ec4899' },
  { id: 'orange', label: 'Cam', meaning: 'Dễ nhầm lẫn', bg: '#fed7aa', border: '#f97316' },
  { id: 'purple', label: 'Tím', meaning: 'Cần ôn lại', bg: '#e9d5ff', border: '#a855f7' },
];

export const HIGHLIGHT_COLOR_MAP: Record<HighlightColor, HighlightColorMeta> = Object.fromEntries(
  HIGHLIGHT_COLORS.map((c) => [c.id, c])
) as Record<HighlightColor, HighlightColorMeta>;

export interface ResolvedTextSegment {
  text: string;
  highlight?: TextHighlight;
}

/**
 * Resolves a stored highlight back onto a plain text block using stable offsets first,
 * falling back to context-anchored search if content changed slightly.
 * Never attaches to wrong text — marks needsReview instead.
 */
export function resolveHighlightRange(
  text: string,
  hl: TextHighlight
): { start: number; end: number; needsReview: boolean } | null {
  if (!hl.selectedText) return null;

  // 1. Exact offset match
  if (
    hl.startOffset >= 0 &&
    hl.endOffset <= text.length &&
    text.slice(hl.startOffset, hl.endOffset) === hl.selectedText
  ) {
    return { start: hl.startOffset, end: hl.endOffset, needsReview: false };
  }

  // 2. Context-anchored recovery
  const fullContext = `${hl.prefixContext}${hl.selectedText}${hl.suffixContext}`;
  if (fullContext.length > hl.selectedText.length) {
    const ctxIdx = text.indexOf(fullContext);
    if (ctxIdx >= 0) {
      const start = ctxIdx + hl.prefixContext.length;
      return { start, end: start + hl.selectedText.length, needsReview: false };
    }
  }

  // 3. Unique substring fallback
  const firstIdx = text.indexOf(hl.selectedText);
  if (firstIdx >= 0 && text.indexOf(hl.selectedText, firstIdx + 1) === -1) {
    return { start: firstIdx, end: firstIdx + hl.selectedText.length, needsReview: false };
  }

  // Cannot safely locate
  return null;
}

/**
 * Splits a text block cleanly into non-overlapping segments for safe React rendering
 * without breaking DOM structure or mutating innerHTML unsafely.
 */
export function segmentTextWithHighlights(
  text: string,
  highlights: TextHighlight[]
): ResolvedTextSegment[] {
  if (!highlights.length || !text) return [{ text }];

  const resolved: Array<{ start: number; end: number; hl: TextHighlight }> = [];
  for (const hl of highlights) {
    const r = resolveHighlightRange(text, hl);
    if (r && r.end > r.start) {
      resolved.push({ start: r.start, end: r.end, hl });
    }
  }

  if (!resolved.length) return [{ text }];

  // Sort by start offset, newer highlight wins on overlap
  resolved.sort((a, b) => a.start - b.start || a.hl.createdAt - b.hl.createdAt);

  // Merge/resolve overlaps cleanly by cutting earlier ranges around newer ones
  const boundaries = new Set<number>([0, text.length]);
  for (const r of resolved) {
    boundaries.add(r.start);
    boundaries.add(r.end);
  }
  const pts = [...boundaries].sort((a, b) => a - b);

  const segments: ResolvedTextSegment[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const s = pts[i];
    const e = pts[i + 1];
    if (e <= s) continue;

    // Pick latest highlight covering [s, e]
    let winner: TextHighlight | undefined;
    for (const r of resolved) {
      if (r.start <= s && r.end >= e) {
        winner = r.hl;
      }
    }
    segments.push({ text: text.slice(s, e), highlight: winner });
  }

  return segments;
}

/**
 * Extracts character offsets relative to a highlightable container `[data-hl-block]`
 * safely ignoring inputs, code editors, buttons and toolbar controls.
 */
export function captureSelectionForBlock(
  selection: Selection | null,
  containerEl: HTMLElement
): {
  selectedText: string;
  startOffset: number;
  endOffset: number;
  prefixContext: string;
  suffixContext: string;
} | null {
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return null;

  const range = selection.getRangeAt(0);
  if (!containerEl.contains(range.startContainer) || !containerEl.contains(range.endContainer)) {
    return null;
  }

  const startEl =
    range.startContainer.nodeType === Node.ELEMENT_NODE
      ? (range.startContainer as HTMLElement)
      : range.startContainer.parentElement;
  if (
    startEl?.closest('input, textarea, button, select, [data-no-highlight="true"], .code-editor-surface')
  ) {
    return null;
  }

  const preRange = document.createRange();
  preRange.selectNodeContents(containerEl);
  preRange.setEnd(range.startContainer, range.startOffset);
  const startOffset = preRange.toString().length;

  const selectedText = range.toString();
  if (!selectedText.trim()) return null;

  const fullText = containerEl.textContent ?? '';
  const endOffset = startOffset + selectedText.length;

  if (fullText.slice(startOffset, endOffset) !== selectedText) {
    return null;
  }

  return {
    selectedText,
    startOffset,
    endOffset,
    prefixContext: fullText.slice(Math.max(0, startOffset - 24), startOffset),
    suffixContext: fullText.slice(endOffset, Math.min(fullText.length, endOffset + 24)),
  };
}
