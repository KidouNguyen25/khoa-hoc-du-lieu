import type { ContentBlock, KnowledgeNode } from '@/types';

function cloneBlocksWithPrefix(blocks: ContentBlock[], prefix: string): ContentBlock[] {
  return blocks.map((b, idx) => ({
    ...b,
    id: `${prefix}-b0${idx + 1}`,
  }));
}

function buildAlgorithmSubNodes(algoNodeId: string, topic: KnowledgeNode, algBlock: ContentBlock): KnowledgeNode[] {
  const alg = algBlock.algorithm;
  if (!alg) return [];

  const stepsId = `${algoNodeId}-steps`;
  const codeId = `${algoNodeId}-impl`;

  return [
    {
      id: stepsId,
      parentId: algoNodeId,
      chapterId: topic.chapterId,
      weekIds: topic.weekIds,
      title: `Nguyên lý & Các bước: ${alg.name}`,
      type: 'ProcessNode',
      icon: 'workflow',
      summary: `${alg.principle} (${alg.steps.length} bước thực hiện chuẩn)`,
      contentBlocks: [
        {
          id: `${stepsId}-b01`,
          kind: 'definition',
          title: 'Nguyên lý & Điều kiện áp dụng',
          text: `${alg.principle} Điều kiện: ${alg.conditions}`,
        },
        {
          id: `${stepsId}-b02`,
          kind: 'list',
          title: 'Các bước thực hiện tuần tự',
          items: alg.steps,
        },
      ],
      priority: 'foundation',
      priorityReasons: [],
      examReferences: [],
      relatedNodeIds: topic.relatedNodeIds.slice(0, 2),
      prerequisiteIds: [],
      sourceReferences: topic.sourceReferences,
      exerciseIds: [],
      flashcardIds: [],
      order: 1,
      contentVersion: 1,
      children: [],
    },
    {
      id: codeId,
      parentId: algoNodeId,
      chapterId: topic.chapterId,
      weekIds: topic.weekIds,
      title: `Code & Ví dụ chạy mẫu: ${alg.name}`,
      type: 'CodeNode',
      icon: 'terminal',
      summary: alg.walkthrough,
      contentBlocks: [
        {
          id: `${codeId}-b01`,
          kind: 'code',
          title: `Triển khai Python — ${alg.name}`,
          codeSpec: {
            language: 'python',
            goal: alg.goal,
            inputDescription: alg.input,
            expectedOutput: alg.output,
            code: alg.code,
            lineExplanations: [
              { line: 'fit / predict', explanation: alg.walkthrough },
            ],
            keySyntax: ['.fit()', '.predict()'],
            librariesAndFunctions: ['scikit-learn'],
            commonMistakes: alg.cons,
            exerciseId: topic.exerciseIds[0],
          },
        },
        {
          id: `${codeId}-b02`,
          kind: 'list',
          title: 'Dạng câu hỏi thi thường gặp',
          items: alg.examPatterns,
        },
      ],
      priority: 'foundation',
      priorityReasons: [],
      examReferences: topic.examReferences.slice(0, 2),
      relatedNodeIds: [],
      prerequisiteIds: [stepsId],
      sourceReferences: topic.sourceReferences,
      exerciseIds: topic.exerciseIds,
      flashcardIds: [],
      order: 2,
      contentVersion: 1,
      children: [],
    },
  ];
}

function enrichTopicNode(topic: KnowledgeNode): KnowledgeNode {
  if (topic.type === 'SummaryNode' || topic.children.length > 0) {
    return topic;
  }

  const subNodes: KnowledgeNode[] = [];
  let order = 1;

  const defBlocks = topic.contentBlocks.filter((b) => b.kind === 'definition');
  const formulaBlocks = topic.contentBlocks.filter((b) => b.kind === 'formula');
  const algoBlocks = topic.contentBlocks.filter((b) => b.kind === 'algorithm');
  const codeBlocks = topic.contentBlocks.filter((b) => b.kind === 'code');
  const tableBlocks = topic.contentBlocks.filter((b) => b.kind === 'table' || b.kind === 'comparison');
  const warnBlocks = topic.contentBlocks.filter((b) => b.kind === 'warning');

  if (defBlocks.length > 0) {
    const id = `${topic.id}-def`;
    const first = defBlocks[0];
    subNodes.push({
      id,
      parentId: topic.id,
      chapterId: topic.chapterId,
      weekIds: topic.weekIds,
      title: first.title ?? 'Khái niệm & Bản chất cốt lõi',
      type: 'DefinitionNode',
      icon: 'file-text',
      summary: first.text ?? topic.summary,
      contentBlocks: cloneBlocksWithPrefix(defBlocks, id),
      priority: 'foundation',
      priorityReasons: [],
      examReferences: [],
      relatedNodeIds: [],
      prerequisiteIds: [],
      sourceReferences: topic.sourceReferences,
      exerciseIds: [],
      flashcardIds: [],
      order: order++,
      contentVersion: 1,
      children: [],
    });
  }

  if (formulaBlocks.length > 0) {
    const id = `${topic.id}-formula`;
    const firstF = formulaBlocks[0].formula;
    subNodes.push({
      id,
      parentId: topic.id,
      chapterId: topic.chapterId,
      weekIds: topic.weekIds,
      title: `Công thức: ${firstF?.name ?? topic.title}`,
      type: 'FormulaNode',
      icon: 'calculator',
      summary: firstF
        ? `${firstF.interpretation} · Ví dụ: ${firstF.workedExample.result}`
        : topic.summary,
      contentBlocks: cloneBlocksWithPrefix(formulaBlocks, id),
      priority: 'important',
      priorityReasons: ['Công thức tính toán áp dụng trực tiếp trong bài tập và đề thi'],
      examReferences: topic.examReferences.slice(0, 2),
      relatedNodeIds: [],
      prerequisiteIds: [],
      sourceReferences: topic.sourceReferences,
      exerciseIds: [],
      flashcardIds: topic.flashcardIds.slice(0, 1),
      order: order++,
      contentVersion: 1,
      children: [],
    });
  }

  if (algoBlocks.length > 0) {
    const id = `${topic.id}-algo`;
    const firstAlg = algoBlocks[0].algorithm;
    subNodes.push({
      id,
      parentId: topic.id,
      chapterId: topic.chapterId,
      weekIds: topic.weekIds,
      title: `Thuật toán: ${firstAlg?.name ?? topic.title}`,
      type: 'AlgorithmNode',
      icon: 'cpu',
      summary: firstAlg ? `${firstAlg.goal} — ${firstAlg.walkthrough}` : topic.summary,
      contentBlocks: cloneBlocksWithPrefix(algoBlocks, id),
      priority: 'important',
      priorityReasons: ['Thuật toán cốt lõi trong chương trình Khoa học dữ liệu'],
      examReferences: topic.examReferences.slice(0, 2),
      relatedNodeIds: [],
      prerequisiteIds: [],
      sourceReferences: topic.sourceReferences,
      exerciseIds: topic.exerciseIds,
      flashcardIds: [],
      order: order++,
      contentVersion: 1,
      children: buildAlgorithmSubNodes(id, topic, algoBlocks[0]),
    });
  }

  if (tableBlocks.length > 0) {
    const id = `${topic.id}-cmp`;
    const firstTbl = tableBlocks[0];
    subNodes.push({
      id,
      parentId: topic.id,
      chapterId: topic.chapterId,
      weekIds: topic.weekIds,
      title: firstTbl.title ?? 'Bảng so sánh & Phân biệt',
      type: 'ComparisonNode',
      icon: 'table',
      summary: `Đối chiếu trực quan ${firstTbl.rows?.length ?? 2} nhóm tiêu chí (${(firstTbl.headers ?? []).join(' · ')}).`,
      contentBlocks: cloneBlocksWithPrefix(tableBlocks, id),
      priority: 'foundation',
      priorityReasons: [],
      examReferences: [],
      relatedNodeIds: [],
      prerequisiteIds: [],
      sourceReferences: topic.sourceReferences,
      exerciseIds: [],
      flashcardIds: [],
      order: order++,
      contentVersion: 1,
      children: [],
    });
  }

  if (codeBlocks.length > 0) {
    const id = `${topic.id}-code`;
    const firstCode = codeBlocks[0];
    subNodes.push({
      id,
      parentId: topic.id,
      chapterId: topic.chapterId,
      weekIds: topic.weekIds,
      title: firstCode.title ?? 'Code mẫu & Luyện gõ',
      type: 'CodeNode',
      icon: 'terminal',
      summary: firstCode.codeSpec
        ? `${firstCode.codeSpec.goal} → Kết quả: ${firstCode.codeSpec.expectedOutput}`
        : topic.summary,
      contentBlocks: cloneBlocksWithPrefix(codeBlocks, id),
      priority: topic.exerciseIds.length > 0 ? 'important' : 'foundation',
      priorityReasons: topic.exerciseIds.length > 0 ? ['Mẫu cú pháp Python/Pandas/Sklearn cần luyện gõ'] : [],
      examReferences: [],
      relatedNodeIds: [],
      prerequisiteIds: [],
      sourceReferences: topic.sourceReferences,
      exerciseIds: topic.exerciseIds,
      flashcardIds: [],
      order: order++,
      contentVersion: 1,
      children: [],
    });
  }

  if (warnBlocks.length > 0) {
    const id = `${topic.id}-warn`;
    const firstWarn = warnBlocks[0];
    subNodes.push({
      id,
      parentId: topic.id,
      chapterId: topic.chapterId,
      weekIds: topic.weekIds,
      title: firstWarn.title ?? 'Lỗi thường gặp & Bẫy đề thi',
      type: 'WarningNode',
      icon: 'alert-triangle',
      summary: firstWarn.text ?? 'Điểm dễ nhầm lẫn thường bị khai thác trong câu hỏi trắc nghiệm.',
      contentBlocks: cloneBlocksWithPrefix(warnBlocks, id),
      priority: 'important',
      priorityReasons: ['Cảnh báo nhầm lẫn thường xuất hiện trong câu hỏi bẫy'],
      examReferences: topic.examReferences.slice(0, 1),
      relatedNodeIds: [],
      prerequisiteIds: [],
      sourceReferences: topic.sourceReferences,
      exerciseIds: [],
      flashcardIds: [],
      order: order++,
      contentVersion: 1,
      children: [],
    });
  }

  if (topic.examReferences.length > 0) {
    const id = `${topic.id}-exam`;
    const origRefs = topic.examReferences.filter((q) => q.startsWith('EXAM-'));
    const currRefs = topic.examReferences.filter((q) => q.startsWith('CURR-'));
    subNodes.push({
      id,
      parentId: topic.id,
      chapterId: topic.chapterId,
      weekIds: topic.weekIds,
      title: `Câu hỏi thi & Ôn tập (${topic.examReferences.length} câu)`,
      type: 'PracticeNode',
      icon: 'clipboard-check',
      summary:
        origRefs.length > 0
          ? `Gồm ${origRefs.length} câu đề thi gốc (${origRefs.join(', ')}) và ${currRefs.length} câu tự kiểm tra giáo trình.`
          : `Gồm ${currRefs.length} câu hỏi tự kiểm tra bám sát giáo trình.`,
      contentBlocks: [
        {
          id: `${id}-b01`,
          kind: 'paragraph',
          title: 'Hướng dẫn luyện câu hỏi thực chiến',
          text: 'Nhấn trực tiếp vào từng mã câu hỏi bên dưới để mở ngay chế độ Luyện tập có giải thích chi tiết từng phương án đúng/sai.',
        },
      ],
      priority: 'foundation',
      priorityReasons: [],
      examReferences: [...topic.examReferences],
      relatedNodeIds: [],
      prerequisiteIds: [],
      sourceReferences: topic.sourceReferences,
      exerciseIds: topic.exerciseIds,
      flashcardIds: topic.flashcardIds,
      order: order++,
      contentVersion: 1,
      children: [],
    });
  }

  return {
    ...topic,
    children: subNodes,
  };
}

export function enrichChapterNode(chapter: KnowledgeNode): KnowledgeNode {
  return {
    ...chapter,
    children: chapter.children.map(enrichTopicNode),
  };
}
