import { useCallback, useRef } from 'react';
import type { HighlightColor, TextHighlight } from '@/types';
import {
  captureSelectionForBlock,
  HIGHLIGHT_COLOR_MAP,
  segmentTextWithHighlights,
} from '@/features/highlight/highlightEngine';

interface HighlightableTextProps {
  nodeId: string;
  chapterId: string;
  blockId: string;
  text: string;
  highlights: TextHighlight[];
  autoHighlight: boolean;
  defaultColor: HighlightColor;
  onCreateHighlight: (hl: Omit<TextHighlight, 'id' | 'createdAt' | 'updatedAt'>, anchorRect: DOMRect) => void;
  onSelectHighlight: (hl: TextHighlight, anchorRect: DOMRect) => void;
  className?: string;
}

export function HighlightableText({
  nodeId,
  chapterId,
  blockId,
  text,
  highlights,
  autoHighlight,
  defaultColor,
  onCreateHighlight,
  onSelectHighlight,
  className = '',
}: HighlightableTextProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const blockHighlights = highlights.filter((h) => h.nodeId === nodeId && h.blockId === blockId);
  const segments = segmentTextWithHighlights(text, blockHighlights);

  const handleSelectionEnd = useCallback(() => {
    if (!autoHighlight || !containerRef.current) return;
    const sel = window.getSelection();
    const captured = captureSelectionForBlock(sel, containerRef.current);
    if (!captured) return;

    const range = sel?.getRangeAt(0);
    const rect = range ? range.getBoundingClientRect() : containerRef.current.getBoundingClientRect();
    sel?.removeAllRanges();

    onCreateHighlight(
      {
        nodeId,
        chapterId,
        blockId,
        selectedText: captured.selectedText,
        startOffset: captured.startOffset,
        endOffset: captured.endOffset,
        prefixContext: captured.prefixContext,
        suffixContext: captured.suffixContext,
        color: defaultColor,
        note: '',
      },
      rect
    );
  }, [autoHighlight, blockId, chapterId, defaultColor, nodeId, onCreateHighlight]);

  return (
    <span
      ref={containerRef}
      data-hl-block={blockId}
      data-node-id={nodeId}
      className={`hl-text-block ${className}`}
      onMouseUp={handleSelectionEnd}
      onTouchEnd={() => setTimeout(handleSelectionEnd, 220)}
    >
      {segments.map((seg, idx) => {
        if (!seg.highlight) {
          return <span key={idx}>{seg.text}</span>;
        }
        const hl = seg.highlight;
        const meta = HIGHLIGHT_COLOR_MAP[hl.color];
        return (
          <mark
            key={`${hl.id}-${idx}`}
            className="hl-mark"
            style={{
              backgroundColor: meta.bg,
              borderBottom: `2px solid ${meta.border}`,
            }}
            title={hl.note ? `Ghi chú: ${hl.note}` : `${meta.label} — ${meta.meaning} (nhấn để chỉnh sửa)`}
            onClick={(e) => {
              e.stopPropagation();
              const sel = window.getSelection();
              if (sel && !sel.isCollapsed) return;
              onSelectHighlight(hl, e.currentTarget.getBoundingClientRect());
            }}
          >
            {seg.text}
          </mark>
        );
      })}
    </span>
  );
}
