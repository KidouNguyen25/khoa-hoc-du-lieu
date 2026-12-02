import { useMemo } from 'react';
import katex from 'katex';

interface FormulaViewProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export function FormulaView({ latex, displayMode = true, className = '' }: FormulaViewProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return '';
    }
  }, [latex, displayMode]);

  if (!html) {
    return <code className={className}>{latex}</code>;
  }

  return (
    <span
      className={`formula-katex ${displayMode ? 'formula-display' : 'formula-inline'} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
