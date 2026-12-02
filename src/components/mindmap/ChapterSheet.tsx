import type { CSSProperties } from 'react';
import { ArrowUpRight, Printer, Target, Code2, FileQuestion } from 'lucide-react';
import type { KnowledgeNode, ChapterMeta, HighlightColor, TextHighlight } from '@/types';
import { CHAPTERS } from '@/data';
import { AppIcon } from '@/components/common/Icon';
import { HighlightableText } from '@/components/common/HighlightableText';
import { FormulaView } from '@/components/common/FormulaView';
import { VisualDiagram } from '@/components/common/VisualDiagram';

interface Props {
  chapter: KnowledgeNode;
  meta: ChapterMeta;
  highlights: TextHighlight[];
  autoHighlight: boolean;
  defaultColor: HighlightColor;
  onCreateHighlight: (hl: Omit<TextHighlight, 'id' | 'createdAt' | 'updatedAt'>, rect: DOMRect) => void;
  onSelectHighlight: (hl: TextHighlight, rect: DOMRect) => void;
  onChapter: (id: string) => void;
  onOpen: (id: string) => void;
  onCode: (id: string) => void;
  onQuiz: (id: string) => void;
}

export function ChapterSheet({ chapter, meta, onChapter, onOpen, onCode, onQuiz, ...highlightProps }: Props) {
  const topics = chapter.children;
  const critical = topics.filter((node) => node.priority === 'critical');
  const hl = (node: KnowledgeNode, id: string, text: string) => (
    <HighlightableText {...highlightProps} nodeId={node.id} chapterId={node.chapterId} blockId={id} text={text} />
  );
  const branch = (node: KnowledgeNode) => (
    <article key={node.id} data-node-card={node.id} style={{ order: topics.indexOf(node) }} className={'sheet-branch' + (node.priority === 'critical' ? ' sheet-critical' : '')}>
      <header className="sheet-branch-head">
        <AppIcon name={node.icon} size={18} />
        <h2>{hl(node, node.id + '-title', node.title)}</h2>
        {node.priority === 'critical' && <Target size={16} aria-label="Trọng tâm" />}
        <button type="button" className="sheet-detail" title="Mở chi tiết" aria-label={'Chi tiết ' + node.title} onClick={() => onOpen(node.id)}><ArrowUpRight size={16}/></button>
      </header>
      <div className="sheet-kids">
        <p className="sheet-summary">{hl(node, node.id + '-summary', node.summary)}</p>
        {node.contentBlocks.map((block) => (
          <section key={block.id} className="sheet-item">
            {block.title && <h3>{block.title}</h3>}
            {block.text && <p>{hl(node, 'sheet-' + block.id + '-text', block.text)}</p>}
            {block.items && <ul>{block.items.map((item, i) => <li key={i}>{hl(node, 'sheet-' + block.id + '-item-' + i, item)}</li>)}</ul>}
            {block.formula && <div className="sheet-formula"><FormulaView latex={block.formula.latex}/><p>{hl(node, 'sheet-' + block.id + '-formula', block.formula.interpretation)}</p></div>}
            {block.algorithm && <><p>{hl(node, 'sheet-' + block.id + '-principle', block.algorithm.principle)}</p><ol>{block.algorithm.steps.map((step, i) => <li key={i}>{hl(node, 'sheet-' + block.id + '-step-' + i, step)}</li>)}</ol></>}
            {block.codeSpec && <pre><code>{block.codeSpec.code}</code></pre>}
            {block.headers && block.rows && <div className="sheet-table-scroll"><table><thead><tr>{block.headers.map((head, i) => <th key={i}>{head}</th>)}</tr></thead><tbody>{block.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{hl(node, 'sheet-' + block.id + '-cell-' + i + '-' + j, cell)}</td>)}</tr>)}</tbody></table></div>}
            {block.visualizationId && <VisualDiagram id={block.visualizationId}/>}
          </section>
        ))}
        {(node.exerciseIds.length > 0 || node.examReferences.length > 0) && <div className="sheet-actions">
          {node.exerciseIds[0] && <button type="button" onClick={() => onCode(node.exerciseIds[0])}><Code2 size={13}/> Luyện code</button>}
          {node.examReferences[0] && <button type="button" onClick={() => onQuiz(node.examReferences[0])}><FileQuestion size={13}/> Câu hỏi liên quan ({node.examReferences.length})</button>}
        </div>}
        {node.children.length > 0 && <details className="sheet-subtree"><summary>Nhánh chi tiết ({node.children.length})</summary>{node.children.map(child => <button type="button" key={child.id} onClick={() => onOpen(child.id)}><AppIcon name={child.icon} size={14}/>{child.title}<ArrowUpRight size={12}/></button>)}</details>}
      </div>
    </article>
  );
  return (
    <div className="chapter-sheet" style={{ '--sheet-color': meta.color } as CSSProperties}>
      <nav className="sheet-tabs" aria-label="Chọn chương ôn tập" data-no-highlight="true">
        {CHAPTERS.map(ch => <button key={ch.id} type="button" style={{ '--tab-color': ch.color } as CSSProperties} aria-current={ch.id === chapter.id ? 'page' : undefined} onClick={() => onChapter(ch.id)} title={ch.title}><AppIcon name={ch.icon} size={14}/>{ch.shortLabel}</button>)}
        <button type="button" className="sheet-print" onClick={() => window.print()}><Printer size={15}/> In / PDF</button>
      </nav>
      <div className="sheet-scroll" key={chapter.id}>
        <div className="sheet-paper">
          <div className="sheet-root" data-node-card={chapter.id}><AppIcon name={meta.icon} size={30}/><small>{meta.isExamBranch ? 'TỔNG ÔN' : 'CHƯƠNG ' + meta.number}</small><h1>{meta.title}</h1><span>{meta.weeks.join(' · ')}</span></div>
          <p className="sheet-lead">{meta.lead}</p>
          {critical.length > 0 && <aside className="sheet-focus"><strong><Target size={16}/> Trọng tâm ôn thi ({critical.length})</strong><div>{critical.map(n => <button type="button" key={n.id} onClick={() => onOpen(n.id)}>{n.title}</button>)}</div></aside>}
          <div className="sheet-tree">
            <div className="sheet-column">{topics.filter((_, i) => i % 2 === 0).map(branch)}</div>
            <div className="sheet-column">{topics.filter((_, i) => i % 2 === 1).map(branch)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}