import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronRight,
  Code2,
  FileQuestion,
  Target,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import type {
  HighlightColor,
  KnowledgeNode,
  MindmapViewMode,
  NodeProgressRecord,
  TextHighlight,
} from '@/types';
import { computeMindmapLayout, type PositionedNode } from '@/features/mindmap-engine/layout';
import { TOPIC_STUDY_NODES } from '@/data';
import { AppIcon } from '@/components/common/Icon';
import { HighlightableText } from '@/components/common/HighlightableText';

interface MindmapCanvasProps {
  root: KnowledgeNode;
  viewMode: MindmapViewMode;
  activeChapterId: string;
  selectedNodeId: string;
  expandedIds: Set<string>;
  layoutDirection: 'two-sided' | 'left-to-right';
  showCrossLinks: boolean;
  showMiniMap: boolean;
  progressMap: Map<string, NodeProgressRecord>;
  bookmarksSet: Set<string>;
  wrongNodeIds: Set<string>;
  highlights: TextHighlight[];
  autoHighlight: boolean;
  defaultHighlightColor: HighlightColor;
  cameraCommand: { type: 'fit' | 'center' | 'zoomIn' | 'zoomOut' | 'reset' | 'focusNode'; nodeId?: string; seq: number };
  onSelectNode: (nodeId: string, openDetail?: boolean) => void;
  onToggleExpand: (nodeId: string) => void;
  onCreateHighlight: (hl: Omit<TextHighlight, 'id' | 'createdAt' | 'updatedAt'>, rect: DOMRect) => void;
  onSelectHighlight: (hl: TextHighlight, rect: DOMRect) => void;
  onZoomChange?: (zoomPercent: number) => void;
}

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2.0;

export function MindmapCanvas({
  root,
  viewMode,
  activeChapterId,
  selectedNodeId,
  expandedIds,
  layoutDirection,
  showCrossLinks,
  showMiniMap,
  progressMap,
  bookmarksSet,
  wrongNodeIds,
  highlights,
  autoHighlight,
  defaultHighlightColor,
  cameraCommand,
  onSelectNode,
  onToggleExpand,
  onCreateHighlight,
  onSelectHighlight,
  onZoomChange,
}: MindmapCanvasProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 0.9 });
  const dragState = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    pinchDist: number | null;
    origScale: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    pinchDist: null,
    origScale: 1,
  });

  const layout = useMemo(
    () =>
      computeMindmapLayout({
        root,
        viewMode,
        activeChapterId,
        selectedNodeId,
        expandedIds,
        layoutDirection,
        showCrossLinks,
        progressMap,
        wrongNodeIds,
      }),
    [
      root,
      viewMode,
      activeChapterId,
      selectedNodeId,
      expandedIds,
      layoutDirection,
      showCrossLinks,
      progressMap,
      wrongNodeIds,
    ]
  );

  const fitToScreen = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const vw = el.clientWidth;
    const vh = el.clientHeight;
    if (vw <= 0 || vh <= 0) return;

    const { bounds } = layout;
    const scaleX = (vw - 48) / Math.max(bounds.width, 1);
    const scaleY = (vh - 48) / Math.max(bounds.height, 1);
    const scale = Math.max(MIN_ZOOM, Math.min(1.05, Math.min(scaleX, scaleY)));
    const cx = bounds.minX + bounds.width / 2;
    const cy = bounds.minY + bounds.height / 2;

    setTransform({
      scale,
      x: vw / 2 - cx * scale,
      y: vh / 2 - cy * scale,
    });
  }, [layout]);

  const focusOnNode = useCallback(
    (nodeId: string, desiredScale?: number) => {
      const el = viewportRef.current;
      if (!el) return;
      const target = layout.nodes.find((n) => n.node.id === nodeId);
      if (!target) return;
      const vw = el.clientWidth;
      const vh = el.clientHeight;
      setTransform((prev) => {
        const scale = desiredScale ?? Math.max(prev.scale, 0.88);
        const cx = target.x + target.width / 2;
        const cy = target.y + target.height / 2;
        return {
          scale,
          x: vw / 2 - cx * scale,
          y: vh / 2 - cy * scale,
        };
      });
    },
    [layout.nodes]
  );

  // Notify parent of zoom percentage
  useEffect(() => {
    onZoomChange?.(Math.round(transform.scale * 100));
  }, [transform.scale, onZoomChange]);

  // Fit on initial mount and whenever major view/chapter changes
  useEffect(() => {
    const timer = requestAnimationFrame(() => fitToScreen());
    return () => cancelAnimationFrame(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, activeChapterId, layoutDirection]);

  // Execute external camera commands from FloatingToolbar / Search
  useEffect(() => {
    if (cameraCommand.seq === 0) return;
    if (cameraCommand.type === 'fit') {
      fitToScreen();
    } else if (cameraCommand.type === 'center') {
      focusOnNode(layout.nodes[0]?.node.id ?? 'root', 0.92);
    } else if (cameraCommand.type === 'reset') {
      const el = viewportRef.current;
      if (!el) return;
      setTransform({ x: el.clientWidth / 2, y: el.clientHeight / 2, scale: 1 });
    } else if (cameraCommand.type === 'zoomIn') {
      setTransform((p) => {
        const el = viewportRef.current;
        const nextScale = Math.min(MAX_ZOOM, p.scale * 1.18);
        if (!el) return { ...p, scale: nextScale };
        const cx = el.clientWidth / 2;
        const cy = el.clientHeight / 2;
        const ratio = nextScale / p.scale;
        return { scale: nextScale, x: cx - (cx - p.x) * ratio, y: cy - (cy - p.y) * ratio };
      });
    } else if (cameraCommand.type === 'zoomOut') {
      setTransform((p) => {
        const el = viewportRef.current;
        const nextScale = Math.max(MIN_ZOOM, p.scale / 1.18);
        if (!el) return { ...p, scale: nextScale };
        const cx = el.clientWidth / 2;
        const cy = el.clientHeight / 2;
        const ratio = nextScale / p.scale;
        return { scale: nextScale, x: cx - (cx - p.x) * ratio, y: cy - (cy - p.y) * ratio };
      });
    } else if (cameraCommand.type === 'focusNode' && cameraCommand.nodeId) {
      focusOnNode(cameraCommand.nodeId, 0.96);
    }
  }, [cameraCommand, fitToScreen, focusOnNode, layout.nodes]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.1 : 0.91;

    setTransform((prev) => {
      const nextScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev.scale * factor));
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        x: mx - (mx - prev.x) * ratio,
        y: my - (my - prev.y) * ratio,
      };
    });
  };

  // Start canvas pan ONLY when dragging on empty canvas or node header (NOT highlightable text!)
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('.hl-text-block, button, input, textarea, [data-no-pan="true"]')) {
      return;
    }
    dragState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: transform.x,
      origY: transform.y,
      pinchDist: null,
      origScale: transform.scale,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    setTransform((prev) => ({
      ...prev,
      x: dragState.current.origX + dx,
      y: dragState.current.origY + dy,
    }));
  };

  const endDrag = () => {
    dragState.current.active = false;
    dragState.current.pinchDist = null;
  };

  // Touch pan & pinch-to-zoom
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (e.touches.length === 1 && target.closest('.hl-text-block, button, [data-no-pan="true"]')) {
      return;
    }
    if (e.touches.length === 1) {
      dragState.current = {
        active: true,
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
        origX: transform.x,
        origY: transform.y,
        pinchDist: null,
        origScale: transform.scale,
      };
    } else if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      dragState.current = {
        active: true,
        startX: (e.touches[0].clientX + e.touches[1].clientX) / 2,
        startY: (e.touches[0].clientY + e.touches[1].clientY) / 2,
        origX: transform.x,
        origY: transform.y,
        pinchDist: Math.hypot(dx, dy),
        origScale: transform.scale,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    if (e.touches.length === 1 && dragState.current.pinchDist === null) {
      const dx = e.touches[0].clientX - dragState.current.startX;
      const dy = e.touches[0].clientY - dragState.current.startY;
      setTransform((prev) => ({
        ...prev,
        x: dragState.current.origX + dx,
        y: dragState.current.origY + dy,
      }));
    } else if (e.touches.length === 2 && dragState.current.pinchDist) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const nextScale = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, dragState.current.origScale * (dist / dragState.current.pinchDist))
      );
      setTransform((prev) => ({ ...prev, scale: nextScale }));
    }
  };

  const renderNodeCard = (p: PositionedNode) => {
    const { node, depth, color, isHighlightedPath } = p;
    const isSelected = node.id === selectedNodeId;
    const isRoot = depth === 0;
    const isChapter = node.type === 'ChapterNode' || node.type === 'ExamNode';
    const isCriticalFrame = node.priority === 'critical' && !isRoot && node.type !== 'ChapterNode';
    const hasChildren = node.children.length > 0;
    const isExpanded = depth === 0 || expandedIds.has(node.id);
    const progress = progressMap.get(node.id);
    const status = progress?.status ?? 0;
    const isBookmarked = bookmarksSet.has(node.id);
    const chapterTopics = isChapter ? node.children.filter((c) => c.type !== 'SummaryNode') : [];
    const criticalChildCount = chapterTopics.filter((c) => c.priority === 'critical').length;
    const chapterDoneCount = chapterTopics.filter((c) => (progressMap.get(c.id)?.status ?? 0) >= 3).length;
    const chapterPct = chapterTopics.length ? Math.round((chapterDoneCount / chapterTopics.length) * 100) : 0;
    const overallDone = node.id === 'root'
      ? TOPIC_STUDY_NODES.filter((t) => (progressMap.get(t.id)?.status ?? 0) >= 3).length
      : 0;
    const overallPct = node.id === 'root' && TOPIC_STUDY_NODES.length
      ? Math.round((overallDone / TOPIC_STUDY_NODES.length) * 100)
      : 0;

    return (
      <div
        key={node.id}
        role="treeitem"
        aria-selected={isSelected}
        aria-expanded={hasChildren ? isExpanded : undefined}
        tabIndex={0}
        data-node-card={node.id}
        className={[
          'mm-node',
          `mm-depth-${Math.min(depth, 3)}`,
          isRoot ? 'mm-root' : '',
          isChapter ? 'mm-chapter' : '',
          isCriticalFrame ? 'mm-critical' : '',
          isSelected ? 'mm-selected' : '',
          isHighlightedPath ? 'mm-path' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={{
          left: p.x,
          top: p.y,
          width: p.width,
          minHeight: p.height,
          ['--node-color' as string]: color,
        }}
        onClick={(e) => {
          e.stopPropagation();
          const sel = window.getSelection();
          if (sel && !sel.isCollapsed) return;
          onSelectNode(node.id, depth >= 1);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectNode(node.id, true);
          } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && hasChildren) {
            e.preventDefault();
            onToggleExpand(node.id);
          }
        }}
      >
        <div className="mm-node-head" style={{ backgroundColor: isRoot ? color : undefined }}>
          <span className="mm-node-icon" style={{ color: isRoot ? '#fff' : color }}>
            <AppIcon name={node.icon} size={isRoot ? 18 : 15} />
          </span>
          <span className="mm-node-title">
            <HighlightableText
              nodeId={node.id}
              chapterId={node.chapterId}
              blockId={`${node.id}-title`}
              text={node.title}
              highlights={highlights}
              autoHighlight={autoHighlight}
              defaultColor={defaultHighlightColor}
              onCreateHighlight={onCreateHighlight}
              onSelectHighlight={onSelectHighlight}
            />
          </span>
          {isCriticalFrame && (
            <span className="mm-critical-dot" title="Kiến thức trọng tâm (xuất hiện lặp lại trong 3 đề thi)">
              <Target size={13} />
            </span>
          )}
          {isBookmarked && (
            <span className="mm-bookmark-dot" title="Đã đánh dấu">
              <Bookmark size={12} />
            </span>
          )}
        </div>

        <div className="mm-node-body">
          <p className="mm-node-summary">
            <HighlightableText
              nodeId={node.id}
              chapterId={node.chapterId}
              blockId={`${node.id}-summary`}
              text={node.summary}
              highlights={highlights}
              autoHighlight={autoHighlight}
              defaultColor={defaultHighlightColor}
              onCreateHighlight={onCreateHighlight}
              onSelectHighlight={onSelectHighlight}
            />
          </p>

          <div className="mm-node-meta">
            {node.weekIds[0] && <span className="mm-pill">{node.weekIds.join(', ')}</span>}
            {node.id === 'root' && (
              <>
                <span className="mm-pill">8 chương</span>
                <span className="mm-pill mm-pill-done" title="Tiến độ học tập tổng thể">
                  Tiến độ {overallPct}%
                </span>
              </>
            )}
            {isChapter && chapterTopics.length > 0 && (
              <span className="mm-pill">{chapterTopics.length} chủ đề</span>
            )}
            {node.type === 'ChapterNode' && criticalChildCount > 0 && (
              <span className="mm-pill mm-pill-red" title="Số mục trọng tâm">
                <Target size={11} /> {criticalChildCount} trọng tâm
              </span>
            )}
            {isChapter && chapterTopics.length > 0 && (
              <span className="mm-pill mm-pill-done" title="Tiến độ chương">
                {chapterPct}%
              </span>
            )}
            {node.examReferences.length > 0 && (
              <span className="mm-pill mm-pill-exam" title="Câu hỏi đề thi liên quan">
                <FileQuestion size={11} /> {node.examReferences.length} đề
              </span>
            )}
            {node.exerciseIds.length > 0 && (
              <span className="mm-pill mm-pill-code" title="Bài luyện gõ code">
                <Code2 size={11} /> Code
              </span>
            )}
            {status === 5 && (
              <span className="mm-pill mm-pill-done" title="Thành thạo">
                <CheckCircle2 size={11} />
              </span>
            )}
            {status === 4 && (
              <span className="mm-pill mm-pill-review" title="Cần ôn lại">
                <RefreshCw size={11} />
              </span>
            )}
          </div>
        </div>

        {hasChildren && depth >= 1 && (
          <button
            type="button"
            className={`mm-expand-btn ${p.side === 'left' ? 'left' : 'right'}`}
            style={{ borderColor: color, color }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(node.id);
            }}
            aria-label={isExpanded ? `Thu gọn ${node.title}` : `Mở rộng ${node.title}`}
            title={isExpanded ? 'Thu gọn nhánh' : `Mở rộng (${node.children.length} mục con)`}
          >
            {isExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
            <span className="mm-expand-count">{node.children.length}</span>
          </button>
        )}
      </div>
    );
  };

  // Mini-map calculation
  const miniW = 176;
  const miniH = 112;
  const miniScale = Math.min(
    (miniW - 16) / Math.max(layout.bounds.width, 1),
    (miniH - 16) / Math.max(layout.bounds.height, 1)
  );

  return (
    <div
      ref={viewportRef}
      className="mm-viewport"
      role="tree"
      aria-label="Sơ đồ tư duy Khoa học dữ liệu"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={endDrag}
      onMouseLeave={endDrag}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={endDrag}
    >
      <div
        className="mm-world"
        style={{
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
        }}
      >
        <svg
          className="mm-edges-svg"
          style={{
            left: layout.bounds.minX,
            top: layout.bounds.minY,
            width: layout.bounds.width,
            height: layout.bounds.height,
          }}
          viewBox={`${layout.bounds.minX} ${layout.bounds.minY} ${layout.bounds.width} ${layout.bounds.height}`}
        >
          {layout.edges.map((edge) => (
            <path
              key={edge.id}
              d={edge.d}
              fill="none"
              stroke={edge.isCrossLink ? '#94a3b8' : edge.color}
              strokeWidth={edge.isCrossLink ? 1.5 : edge.isHighlighted ? 3.4 : 2.3}
              strokeDasharray={edge.isCrossLink ? '6 5' : undefined}
              strokeOpacity={edge.isCrossLink ? 0.65 : edge.isHighlighted ? 1 : 0.72}
              strokeLinecap="round"
            />
          ))}
        </svg>

        {layout.nodes.map(renderNodeCard)}
      </div>

      {showMiniMap && (
        <div className="mm-minimap" data-no-pan="true" aria-label="Bản đồ thu nhỏ">
          <svg width={miniW} height={miniH} viewBox={`0 0 ${miniW} ${miniH}`}>
            {layout.nodes.map((n) => {
              const mx = 8 + (n.x - layout.bounds.minX) * miniScale;
              const my = 8 + (n.y - layout.bounds.minY) * miniScale;
              const mw = Math.max(4, n.width * miniScale);
              const mh = Math.max(3, n.height * miniScale);
              return (
                <rect
                  key={n.node.id}
                  x={mx}
                  y={my}
                  width={mw}
                  height={mh}
                  rx="1.5"
                  fill={n.node.id === selectedNodeId ? '#dc2626' : n.color}
                  fillOpacity={n.node.priority === 'critical' ? 0.95 : 0.55}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    onSelectNode(n.node.id, false);
                    focusOnNode(n.node.id, 0.95);
                  }}
                />
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}
