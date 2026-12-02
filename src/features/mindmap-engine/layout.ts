import type { KnowledgeNode, MindmapViewMode, NodeProgressRecord } from '@/types';
import { CHAPTER_MAP, getAncestorIds } from '@/data';

export interface PositionedNode {
  node: KnowledgeNode;
  x: number; // left coordinate
  y: number; // top coordinate
  width: number;
  height: number;
  depth: number;
  side: 'center' | 'left' | 'right';
  color: string;
  isHighlightedPath: boolean;
}

export interface MindmapEdge {
  id: string;
  fromId: string;
  toId: string;
  d: string;
  color: string;
  isHighlighted: boolean;
  isCrossLink?: boolean;
  label?: string;
}

export interface MindmapLayoutResult {
  nodes: PositionedNode[];
  edges: MindmapEdge[];
  bounds: { minX: number; minY: number; maxX: number; maxY: number; width: number; height: number };
}

export interface LayoutOptions {
  root: KnowledgeNode;
  viewMode: MindmapViewMode;
  activeChapterId: string;
  selectedNodeId: string;
  expandedIds: Set<string>;
  layoutDirection: 'two-sided' | 'left-to-right';
  showCrossLinks: boolean;
  progressMap: Map<string, NodeProgressRecord>;
  wrongNodeIds: Set<string>;
}

const NODE_WIDTH_BY_DEPTH: Record<number, number> = {
  0: 258,
  1: 252,
  2: 268,
  3: 242,
  4: 228,
};

function estimateNodeHeight(node: KnowledgeNode, depth: number): number {
  if (depth === 0) return 124;
  if (depth === 1) return 108;
  const titleLines = Math.ceil(node.title.length / 31);
  const summaryLines = Math.min(3, Math.ceil(node.summary.length / 40));
  const extraBadges = node.examReferences.length > 0 || node.exerciseIds.length > 0 ? 24 : 0;
  return Math.max(88, 42 + titleLines * 19 + summaryLines * 16 + extraBadges);
}

function getNodeColor(node: KnowledgeNode): string {
  if (node.id === 'root') return '#1e3a8a';
  return CHAPTER_MAP[node.chapterId]?.color ?? '#2563eb';
}

function nodeMatchesViewFilter(
  node: KnowledgeNode,
  viewMode: MindmapViewMode,
  progressMap: Map<string, NodeProgressRecord>,
  wrongNodeIds: Set<string>
): boolean {
  if (viewMode === 'overview' || viewMode === 'chapter' || viewMode === 'focus') return true;
  if (viewMode === 'exam-focus') return node.priority === 'critical';
  if (viewMode === 'formula') {
    return (
      node.type === 'FormulaNode' ||
      node.contentBlocks.some((b) => b.kind === 'formula')
    );
  }
  if (viewMode === 'code') {
    return (
      node.type === 'CodeNode' ||
      node.exerciseIds.length > 0 ||
      node.contentBlocks.some((b) => b.kind === 'code')
    );
  }
  if (viewMode === 'review') {
    if (node.id === 'root' || node.type === 'ChapterNode' || node.type === 'SummaryNode') return false;
    // Focus review mode on core curriculum topics not yet understood or answered wrong
    const isCoreTopic = Boolean(node.parentId && CHAPTER_MAP[node.parentId]);
    if (!isCoreTopic) return false;
    const prog = progressMap.get(node.id);
    const status = prog?.status ?? 0;
    return status < 3 || status === 4 || wrongNodeIds.has(node.id);
  }
  return true;
}

function filterTree(
  node: KnowledgeNode,
  viewMode: MindmapViewMode,
  progressMap: Map<string, NodeProgressRecord>,
  wrongNodeIds: Set<string>,
  focusKeepIds: Set<string> | null
): KnowledgeNode | null {
  if (focusKeepIds && !focusKeepIds.has(node.id)) {
    return null;
  }

  const keptChildren: KnowledgeNode[] = [];
  for (const child of node.children) {
    const filtered = filterTree(child, viewMode, progressMap, wrongNodeIds, focusKeepIds);
    if (filtered) keptChildren.push(filtered);
  }

  const selfMatch = nodeMatchesViewFilter(node, viewMode, progressMap, wrongNodeIds);
  if (node.id === 'root' || selfMatch || keptChildren.length > 0) {
    return { ...node, children: keptChildren };
  }
  return null;
}

function getDisplayRoot(options: LayoutOptions): KnowledgeNode {
  const { root, viewMode, activeChapterId, selectedNodeId, progressMap, wrongNodeIds } = options;

  let baseRoot = root;
  if (viewMode === 'chapter' && activeChapterId !== 'root') {
    const found = root.children.find((c) => c.id === activeChapterId);
    if (found) baseRoot = found;
  }

  let focusKeepIds: Set<string> | null = null;
  if (viewMode === 'focus' && selectedNodeId !== 'root') {
    focusKeepIds = new Set<string>([selectedNodeId, ...getAncestorIds(selectedNodeId)]);
    // Keep immediate children of selected node and its related nodes
    const collectSubtree = (n: KnowledgeNode, targetFound: boolean) => {
      const isTarget = targetFound || n.id === selectedNodeId;
      if (isTarget) {
        focusKeepIds!.add(n.id);
        for (const r of n.relatedNodeIds) {
          focusKeepIds!.add(r);
          for (const anc of getAncestorIds(r)) focusKeepIds!.add(anc);
        }
      }
      for (const c of n.children) collectSubtree(c, isTarget);
    };
    collectSubtree(baseRoot, false);
  }

  const filtered = filterTree(baseRoot, viewMode, progressMap, wrongNodeIds, focusKeepIds);
  return filtered ?? baseRoot;
}

interface MeasureTree {
  node: KnowledgeNode;
  width: number;
  height: number;
  subtreeHeight: number;
  depth: number;
  children: MeasureTree[];
}

const H_GAP = 78;
const V_GAP = 20;

function measureBranch(
  node: KnowledgeNode,
  depth: number,
  expandedIds: Set<string>,
  autoExpandFiltered: boolean
): MeasureTree {
  const width = NODE_WIDTH_BY_DEPTH[Math.min(depth, 4)] ?? 228;
  const height = estimateNodeHeight(node, depth);
  const isExpanded = depth === 0 || autoExpandFiltered || expandedIds.has(node.id);
  const visibleChildren = isExpanded
    ? node.children.map((c) => measureBranch(c, depth + 1, expandedIds, autoExpandFiltered))
    : [];

  const childrenTotalH =
    visibleChildren.length > 0
      ? visibleChildren.reduce((acc, c) => acc + c.subtreeHeight, 0) + (visibleChildren.length - 1) * V_GAP
      : 0;

  return {
    node,
    width,
    height,
    subtreeHeight: Math.max(height, childrenTotalH),
    depth,
    children: visibleChildren,
  };
}

export function computeMindmapLayout(options: LayoutOptions): MindmapLayoutResult {
  const displayRoot = getDisplayRoot(options);
  const autoExpandFiltered =
    options.viewMode === 'exam-focus' ||
    options.viewMode === 'formula' ||
    options.viewMode === 'code' ||
    options.viewMode === 'review';

  const highlightedSet = new Set<string>([
    options.selectedNodeId,
    ...getAncestorIds(options.selectedNodeId),
  ]);

  const rootWidth = NODE_WIDTH_BY_DEPTH[0];
  const rootHeight = estimateNodeHeight(displayRoot, 0);

  const measuredChildren = displayRoot.children.map((c) =>
    measureBranch(c, 1, options.expandedIds, autoExpandFiltered)
  );

  const leftBranches: MeasureTree[] = [];
  const rightBranches: MeasureTree[] = [];

  if (options.layoutDirection === 'two-sided' && measuredChildren.length > 1) {
    // Balance total subtree height evenly between right and left sides (like the reference mindmap!)
    let leftH = 0;
    let rightH = 0;
    for (const branch of measuredChildren) {
      if (rightH <= leftH) {
        rightBranches.push(branch);
        rightH += branch.subtreeHeight + V_GAP;
      } else {
        leftBranches.push(branch);
        leftH += branch.subtreeHeight + V_GAP;
      }
    }
  } else {
    rightBranches.push(...measuredChildren);
  }

  const positioned: PositionedNode[] = [];
  const posMap = new Map<string, PositionedNode>();
  const edges: MindmapEdge[] = [];

  const rootPos: PositionedNode = {
    node: displayRoot,
    x: -rootWidth / 2,
    y: -rootHeight / 2,
    width: rootWidth,
    height: rootHeight,
    depth: 0,
    side: 'center',
    color: getNodeColor(displayRoot),
    isHighlightedPath: highlightedSet.has(displayRoot.id),
  };
  positioned.push(rootPos);
  posMap.set(displayRoot.id, rootPos);

  function placeSubtree(
    tree: MeasureTree,
    parentPos: PositionedNode,
    side: 'left' | 'right',
    topY: number
  ) {
    const x =
      side === 'right'
        ? parentPos.x + parentPos.width + H_GAP
        : parentPos.x - H_GAP - tree.width;
    const y = topY + (tree.subtreeHeight - tree.height) / 2;
    const color = getNodeColor(tree.node);

    const pNode: PositionedNode = {
      node: tree.node,
      x,
      y,
      width: tree.width,
      height: tree.height,
      depth: tree.depth,
      side,
      color,
      isHighlightedPath: highlightedSet.has(tree.node.id),
    };
    positioned.push(pNode);
    posMap.set(tree.node.id, pNode);

    // Smooth cubic Bézier curve matching the reference Mindmap SVG links
    const sx = side === 'right' ? parentPos.x + parentPos.width : parentPos.x;
    const sy = parentPos.y + parentPos.height / 2;
    const tx = side === 'right' ? pNode.x : pNode.x + pNode.width;
    const ty = pNode.y + pNode.height / 2;
    const mx = (sx + tx) / 2;

    edges.push({
      id: `${parentPos.node.id}->${pNode.node.id}`,
      fromId: parentPos.node.id,
      toId: pNode.node.id,
      d: `M ${sx} ${sy} C ${mx} ${sy}, ${mx} ${ty}, ${tx} ${ty}`,
      color,
      isHighlighted: highlightedSet.has(parentPos.node.id) && highlightedSet.has(pNode.node.id),
    });

    if (tree.children.length > 0) {
      const totalChildrenH =
        tree.children.reduce((acc, c) => acc + c.subtreeHeight, 0) +
        (tree.children.length - 1) * V_GAP;
      let cursorY = topY + (tree.subtreeHeight - totalChildrenH) / 2;
      for (const child of tree.children) {
        placeSubtree(child, pNode, side, cursorY);
        cursorY += child.subtreeHeight + V_GAP;
      }
    }
  }

  const placeSide = (branches: MeasureTree[], side: 'left' | 'right') => {
    if (!branches.length) return;
    const totalH =
      branches.reduce((acc, b) => acc + b.subtreeHeight, 0) +
      (branches.length - 1) * (V_GAP + 8);
    let cursorY = -totalH / 2;
    for (const branch of branches) {
      placeSubtree(branch, rootPos, side, cursorY);
      cursorY += branch.subtreeHeight + V_GAP + 8;
    }
  };

  placeSide(rightBranches, 'right');
  placeSide(leftBranches, 'left');

  // Optional Cross-links (prerequisite / related) when toggled on
  if (options.showCrossLinks) {
    const addedPairs = new Set<string>();
    for (const pNode of positioned) {
      const links = [
        ...pNode.node.prerequisiteIds.map((t) => ({ targetId: t, label: 'Tiên quyết' })),
        ...pNode.node.relatedNodeIds.map((t) => ({ targetId: t, label: 'Liên quan' })),
      ];
      for (const lnk of links) {
        const target = posMap.get(lnk.targetId);
        if (!target || target.node.id === pNode.node.id) continue;
        const key = [pNode.node.id, target.node.id].sort().join('::');
        if (addedPairs.has(key)) continue;
        addedPairs.add(key);

        const sx = pNode.x + pNode.width / 2;
        const sy = pNode.y + pNode.height / 2;
        const tx = target.x + target.width / 2;
        const ty = target.y + target.height / 2;
        const cx = (sx + tx) / 2;
        const cy = Math.min(sy, ty) - 48;

        edges.push({
          id: `cross-${key}`,
          fromId: pNode.node.id,
          toId: target.node.id,
          d: `M ${sx} ${sy} Q ${cx} ${cy} ${tx} ${ty}`,
          color: '#94a3b8',
          isHighlighted: pNode.node.id === options.selectedNodeId || target.node.id === options.selectedNodeId,
          isCrossLink: true,
          label: lnk.label,
        });
      }
    }
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const n of positioned) {
    minX = Math.min(minX, n.x);
    minY = Math.min(minY, n.y);
    maxX = Math.max(maxX, n.x + n.width);
    maxY = Math.max(maxY, n.y + n.height);
  }

  const pad = 120;
  return {
    nodes: positioned,
    edges,
    bounds: {
      minX: minX - pad,
      minY: minY - pad,
      maxX: maxX + pad,
      maxY: maxY + pad,
      width: maxX - minX + pad * 2,
      height: maxY - minY + pad * 2,
    },
  };
}
