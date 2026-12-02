import { useState } from 'react';
import { Trash2, StickyNote, X, Check } from 'lucide-react';
import type { HighlightColor, TextHighlight } from '@/types';
import { HIGHLIGHT_COLORS } from '@/features/highlight/highlightEngine';

interface HighlightPaletteProps {
  highlight: TextHighlight;
  anchorRect: DOMRect;
  onChangeColor: (id: string, color: HighlightColor) => void;
  onSaveNote: (id: string, note: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export function HighlightPalette({
  highlight,
  anchorRect,
  onChangeColor,
  onSaveNote,
  onDelete,
  onClose,
}: HighlightPaletteProps) {
  const [editingNote, setEditingNote] = useState(Boolean(highlight.note));
  const [noteText, setNoteText] = useState(highlight.note);

  const left = Math.max(12, Math.min(window.innerWidth - 310, anchorRect.left));
  const top = Math.max(12, anchorRect.top > 120 ? anchorRect.top - (editingNote ? 104 : 52) : anchorRect.bottom + 8);

  return (
    <div
      className="hl-palette"
      data-no-highlight="true"
      style={{ left, top }}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      role="dialog"
      aria-label="Chỉnh sửa highlight"
    >
      <div className="hl-palette-row">
        {HIGHLIGHT_COLORS.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`hl-swatch ${highlight.color === c.id ? 'active' : ''}`}
            style={{ backgroundColor: c.bg, borderColor: c.border }}
            title={`${c.label}: ${c.meaning}`}
            onClick={() => onChangeColor(highlight.id, c.id)}
            aria-label={`Đổi sang màu ${c.label}`}
          />
        ))}
        <span className="hl-palette-divider" />
        <button
          type="button"
          className="hl-pal-btn"
          title="Thêm/sửa ghi chú cho highlight"
          onClick={() => setEditingNote((v) => !v)}
          aria-label="Ghi chú"
        >
          <StickyNote size={14} />
        </button>
        <button
          type="button"
          className="hl-pal-btn danger"
          title="Xóa highlight"
          onClick={() => onDelete(highlight.id)}
          aria-label="Xóa highlight"
        >
          <Trash2 size={14} />
        </button>
        <button
          type="button"
          className="hl-pal-btn"
          title="Đóng"
          onClick={onClose}
          aria-label="Đóng bảng màu"
        >
          <X size={14} />
        </button>
      </div>
      {editingNote && (
        <div className="hl-note-row">
          <input
            type="text"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Ghi chú cho đoạn highlight này..."
            className="hl-note-input"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onSaveNote(highlight.id, noteText.trim());
                onClose();
              }
            }}
          />
          <button
            type="button"
            className="hl-note-save"
            onClick={() => {
              onSaveNote(highlight.id, noteText.trim());
              onClose();
            }}
            aria-label="Lưu ghi chú"
          >
            <Check size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
