import { ROOT_NODE, ALL_NODES_MAP, CHAPTERS } from '../../src/data/index';
import { QUESTION_BANK } from '../../src/data/questions';
import { FLASHCARDS } from '../../src/data/flashcards';
import { CODE_EXERCISES } from '../../src/data/exercises';
import { EXAM_TREND_MATRIX } from '../../src/data/exams';
import type { KnowledgeNode, PriorityLevel } from '../../src/types';

const VALID_PRIORITIES = new Set<PriorityLevel>(['critical', 'important', 'foundation', 'extension']);

function validate(): void {
  const errors: string[] = [];
  const seenNodeIds = new Set<string>();
  const seenBlockIds = new Set<string>();
  const chapterIds = new Set(CHAPTERS.map((c) => c.id));
  const exerciseIds = new Set(CODE_EXERCISES.map((e) => e.id));
  const flashcardIds = new Set(FLASHCARDS.map((f) => f.id));
  const questionIds = new Set(QUESTION_BANK.map((q) => q.id));

  let totalNodes = 0;
  let criticalNodes = 0;
  let formulaCount = 0;
  let algorithmCount = 0;
  let codeBlockCount = 0;

  function walk(node: KnowledgeNode, expectedParentId: string | null) {
    totalNodes += 1;

    if (!node.id || !node.id.trim()) {
      errors.push('Found node with empty id');
    } else if (seenNodeIds.has(node.id)) {
      errors.push(`Duplicate node id: ${node.id}`);
    } else {
      seenNodeIds.add(node.id);
    }

    if (node.parentId !== expectedParentId) {
      errors.push(`Node ${node.id} has parentId=${String(node.parentId)}, expected ${String(expectedParentId)}`);
    }

    if (node.id !== 'root' && !chapterIds.has(node.chapterId)) {
      errors.push(`Node ${node.id} references unknown chapterId=${node.chapterId}`);
    }

    if (!VALID_PRIORITIES.has(node.priority)) {
      errors.push(`Node ${node.id} has invalid priority=${String(node.priority)}`);
    }

    if (node.priority === 'critical') {
      criticalNodes += 1;
      if (!node.priorityReasons || node.priorityReasons.length === 0) {
        errors.push(`Critical node ${node.id} is missing priorityReasons`);
      }
    }

    if (!node.title || !node.summary) {
      errors.push(`Node ${node.id} is missing title or summary`);
    }

    for (const block of node.contentBlocks) {
      if (!block.id || seenBlockIds.has(block.id)) {
        errors.push(`Duplicate or empty contentBlock id: ${block.id} in node ${node.id}`);
      } else {
        seenBlockIds.add(block.id);
      }
      if (block.kind === 'formula') {
        formulaCount += 1;
        if (!block.formula?.latex) {
          errors.push(`Formula block ${block.id} in ${node.id} is missing LaTeX`);
        }
      }
      if (block.kind === 'algorithm') {
        algorithmCount += 1;
        if (!block.algorithm?.steps?.length) {
          errors.push(`Algorithm block ${block.id} in ${node.id} is missing steps`);
        }
      }
      if (block.kind === 'code') {
        codeBlockCount += 1;
        if (!block.codeSpec?.code) {
          errors.push(`Code block ${block.id} in ${node.id} is missing code`);
        }
      }
    }

    for (const child of node.children) {
      walk(child, node.id);
    }
  }

  walk(ROOT_NODE, null);

  // Verify cross-references after collecting all node IDs
  for (const node of ALL_NODES_MAP.values()) {
    for (const relId of node.relatedNodeIds) {
      if (!seenNodeIds.has(relId)) {
        errors.push(`Node ${node.id} has broken relatedNodeId: ${relId}`);
      }
    }
    for (const preId of node.prerequisiteIds) {
      if (!seenNodeIds.has(preId)) {
        errors.push(`Node ${node.id} has broken prerequisiteId: ${preId}`);
      }
    }
    for (const exId of node.exerciseIds) {
      if (!exerciseIds.has(exId)) {
        errors.push(`Node ${node.id} references missing exerciseId: ${exId}`);
      }
    }
    for (const fcId of node.flashcardIds) {
      if (!flashcardIds.has(fcId)) {
        errors.push(`Node ${node.id} references missing flashcardId: ${fcId}`);
      }
    }
    for (const qId of node.examReferences) {
      if (!questionIds.has(qId)) {
        errors.push(`Node ${node.id} references missing questionId: ${qId}`);
      }
    }
  }

  // Validate questions
  const seenQIds = new Set<string>();
  for (const q of QUESTION_BANK) {
    if (seenQIds.has(q.id)) errors.push(`Duplicate question id: ${q.id}`);
    seenQIds.add(q.id);
    if (!q.relatedNodeIds.length) {
      errors.push(`Question ${q.id} has no relatedNodeIds`);
    }
    for (const nid of q.relatedNodeIds) {
      if (!seenNodeIds.has(nid)) {
        errors.push(`Question ${q.id} points to missing node ${nid}`);
      }
    }
  }

  // Validate flashcards
  const seenFcIds = new Set<string>();
  for (const fc of FLASHCARDS) {
    if (seenFcIds.has(fc.id)) errors.push(`Duplicate flashcard id: ${fc.id}`);
    seenFcIds.add(fc.id);
    if (!seenNodeIds.has(fc.nodeId)) {
      errors.push(`Flashcard ${fc.id} points to missing node ${fc.nodeId}`);
    }
  }

  // Validate exercises
  const seenExIds = new Set<string>();
  for (const ex of CODE_EXERCISES) {
    if (seenExIds.has(ex.id)) errors.push(`Duplicate exercise id: ${ex.id}`);
    seenExIds.add(ex.id);
    if (!seenNodeIds.has(ex.nodeId)) {
      errors.push(`Exercise ${ex.id} points to missing node ${ex.nodeId}`);
    }
  }

  // Validate exam trend matrix
  for (const row of EXAM_TREND_MATRIX) {
    for (const nid of row.relatedNodeIds) {
      if (!seenNodeIds.has(nid)) {
        errors.push(`ExamTrendRow "${row.topic}" points to missing node ${nid}`);
      }
    }
  }

  if (errors.length > 0) {
    console.error(`Knowledge validation FAILED with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `Knowledge validation PASSED: ${CHAPTERS.length} chapters, ${totalNodes} nodes (${criticalNodes} critical), ${formulaCount} formulas, ${algorithmCount} algorithms, ${codeBlockCount} code blocks, ${QUESTION_BANK.length} questions, ${FLASHCARDS.length} flashcards, ${CODE_EXERCISES.length} code exercises.`
  );
}

validate();
