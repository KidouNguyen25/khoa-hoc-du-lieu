export type NodeType =
  | 'RootNode'
  | 'ChapterNode'
  | 'TopicNode'
  | 'ConceptNode'
  | 'DefinitionNode'
  | 'FormulaNode'
  | 'AlgorithmNode'
  | 'ProcessNode'
  | 'CodeNode'
  | 'ExampleNode'
  | 'ComparisonNode'
  | 'VisualizationNode'
  | 'WarningNode'
  | 'ExamNode'
  | 'PracticeNode'
  | 'ReferenceNode'
  | 'SummaryNode';

export type PriorityLevel = 'critical' | 'important' | 'foundation' | 'extension';

export type RelationType =
  | 'prerequisite'
  | 'related'
  | 'comparison'
  | 'application'
  | 'example'
  | 'examReference'
  | 'practiceReference';

export type IconName =
  | 'book-open'
  | 'brain'
  | 'file-text'
  | 'ruler'
  | 'calculator'
  | 'lightbulb'
  | 'alert-triangle'
  | 'database'
  | 'table'
  | 'filter'
  | 'sparkles'
  | 'bar-chart-3'
  | 'scatter-chart'
  | 'line-chart'
  | 'network'
  | 'git-branch'
  | 'layers'
  | 'cpu'
  | 'binary'
  | 'terminal'
  | 'target'
  | 'graduation-cap'
  | 'bookmark'
  | 'check-circle-2'
  | 'refresh-cw'
  | 'notebook-pen'
  | 'timer'
  | 'clipboard-check'
  | 'flame'
  | 'workflow'
  | 'code-2'
  | 'eye'
  | 'scale';

export type VisualizationId =
  | 'ds-7-steps'
  | 'ds-3-pillars'
  | 'python-indexing'
  | 'numpy-axes'
  | 'mean-vs-median'
  | 'pandas-merge'
  | 'wide-to-long'
  | 'boxplot-iqr'
  | 'y-axis-truncation'
  | 'train-val-test'
  | 'overfit-underfit'
  | 'confusion-roc';

export interface FormulaSpec {
  name: string;
  latex: string;
  variables: Array<{ symbol: string; meaning: string }>;
  conditions: string;
  interpretation: string;
  workedExample: {
    input: string;
    steps: string[];
    result: string;
  };
  commonMistakes: string[];
  equivalentForm?: string;
}

export interface AlgorithmSpec {
  name: string;
  goal: string;
  input: string;
  output: string;
  principle: string;
  conditions: string;
  steps: string[];
  pseudocode: string;
  code: string;
  walkthrough: string;
  complexity?: string;
  pros: string[];
  cons: string[];
  comparisonNote: string;
  examPatterns: string[];
}

export interface CodeBlockSpec {
  language: 'python' | 'sql' | 'json' | 'xml';
  goal: string;
  inputDescription: string;
  expectedOutput: string;
  code: string;
  lineExplanations: Array<{ line: string; explanation: string }>;
  keySyntax: string[];
  librariesAndFunctions: string[];
  commonMistakes: string[];
  exerciseId?: string;
}

export interface ContentBlock {
  id: string;
  kind:
    | 'paragraph'
    | 'heading'
    | 'definition'
    | 'formula'
    | 'code'
    | 'table'
    | 'svg'
    | 'list'
    | 'warning'
    | 'example'
    | 'algorithm'
    | 'comparison';
  title?: string;
  text?: string;
  items?: string[];
  headers?: string[];
  rows?: string[][];
  formula?: FormulaSpec;
  algorithm?: AlgorithmSpec;
  codeSpec?: CodeBlockSpec;
  visualizationId?: VisualizationId;
}

export interface CrossLink {
  targetId: string;
  type: RelationType;
  label?: string;
}

export interface KnowledgeNode {
  id: string;
  parentId: string | null;
  chapterId: string;
  weekIds: string[];
  title: string;
  englishTerm?: string;
  type: NodeType;
  icon: IconName;
  summary: string;
  contentBlocks: ContentBlock[];
  priority: PriorityLevel;
  priorityReasons: string[];
  examReferences: string[];
  relatedNodeIds: string[];
  prerequisiteIds: string[];
  crossLinks?: CrossLink[];
  sourceReferences: string[];
  exerciseIds: string[];
  flashcardIds: string[];
  order: number;
  children: KnowledgeNode[];
  contentVersion: number;
}

export interface ChapterMeta {
  id: string;
  number: number;
  shortLabel: string;
  title: string;
  subtitle: string;
  weeks: string[];
  studyDay: string;
  color: string;
  colorSoft: string;
  icon: IconName;
  lead: string;
  isExamBranch?: boolean;
}

export type QuestionType =
  | 'multiple-choice'
  | 'multiple-select'
  | 'true-false'
  | 'short-answer'
  | 'fill-blank'
  | 'formula-completion'
  | 'calculation'
  | 'code-output'
  | 'code-debug'
  | 'ordering';

export type CognitiveLevel = 'Nhớ' | 'Hiểu' | 'Áp dụng' | 'Phân tích' | 'Đánh giá' | 'Tổng hợp';

export type DifficultyLevel = 'Cơ bản' | 'Trung bình' | 'Khó' | 'Nâng cao';

export interface ExamQuestion {
  id: string;
  examId: 'EXAM-01' | 'EXAM-02' | 'EXAM-03' | 'CURRICULUM' | 'PRACTICE';
  questionNumber: string;
  chapterId: string;
  weekId: string;
  questionType: QuestionType;
  cognitiveLevel: CognitiveLevel;
  title: string;
  content: string;
  codeSnippet?: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation: string;
  whyOthersWrong?: string[];
  solutionSteps?: string[];
  difficulty: DifficultyLevel;
  difficultyReason: string;
  score: number;
  relatedNodeIds: string[];
  sourceReference: string;
  answerSource: 'official-key' | 'curriculum-verified' | 'lecturer-reference';
  isOriginalQuestion: boolean;
}

export interface FlashcardItem {
  id: string;
  chapterId: string;
  nodeId: string;
  category: 'Khái niệm' | 'Định nghĩa' | 'Thuật ngữ' | 'Công thức' | 'Thuật toán' | 'Code' | 'Lỗi thường gặp';
  front: string;
  back: string;
  formulaLatex?: string;
  codeSnippet?: string;
  priority: PriorityLevel;
  sourceReference: string;
}

export interface CodeTypingExercise {
  id: string;
  chapterId: string;
  nodeId: string;
  title: string;
  language: 'python' | 'sql';
  priority: PriorityLevel;
  goal: string;
  inputDescription: string;
  expectedOutput: string;
  referenceCode: string;
  explanationLines: Array<{ line: string; explanation: string }>;
  fillBlankTemplate: string;
  fillBlankAnswers: string[];
  buggyCode: string;
  bugHint: string;
  outputQuestion: string;
  outputAnswer: string;
  explainTargetLine: string;
  explainReference: string;
  freeCodingPrompt: string;
  staticCriteria: string[];
  examReferences: string[];
}

export interface ExamTrendRow {
  topic: string;
  chapterId: string;
  weeks: string;
  exam1Evidence: string;
  exam2Evidence: string;
  exam3Evidence: string;
  examCount: number;
  questionCount: number;
  priority: PriorityLevel;
  relatedNodeIds: string[];
}
