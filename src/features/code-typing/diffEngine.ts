export type CharState = 'correct' | 'wrong' | 'pending' | 'extra';

export interface DiffChar {
  char: string;
  expected?: string;
  state: CharState;
}

export interface TypingComparisonResult {
  chars: DiffChar[];
  correctChars: number;
  wrongChars: number;
  missingChars: number;
  extraChars: number;
  totalExpected: number;
  accuracy: number;
  completionPercent: number;
  isExactMatch: boolean;
}

export function normalizeLineEndings(s: string): string {
  return s.replace(/\r\n/g, '\n');
}

export function compareTypedCode(expectedRaw: string, typedRaw: string): TypingComparisonResult {
  const expected = normalizeLineEndings(expectedRaw);
  const typed = normalizeLineEndings(typedRaw);

  const chars: DiffChar[] = [];
  let correctChars = 0;
  let wrongChars = 0;
  let extraChars = 0;

  const minLen = Math.min(expected.length, typed.length);

  for (let i = 0; i < expected.length; i++) {
    if (i < typed.length) {
      if (typed[i] === expected[i]) {
        correctChars += 1;
        chars.push({ char: expected[i], expected: expected[i], state: 'correct' });
      } else {
        wrongChars += 1;
        chars.push({ char: typed[i], expected: expected[i], state: 'wrong' });
      }
    } else {
      chars.push({ char: expected[i], expected: expected[i], state: 'pending' });
    }
  }

  if (typed.length > expected.length) {
    for (let i = expected.length; i < typed.length; i++) {
      extraChars += 1;
      chars.push({ char: typed[i], state: 'extra' });
    }
  }

  const missingChars = Math.max(0, expected.length - typed.length);
  const attempted = Math.max(typed.length, minLen);
  const accuracy = attempted === 0 ? 100 : Math.round((correctChars / attempted) * 100);
  const completionPercent =
    expected.length === 0 ? 100 : Math.min(100, Math.round((correctChars / expected.length) * 100));

  return {
    chars,
    correctChars,
    wrongChars,
    missingChars,
    extraChars,
    totalExpected: expected.length,
    accuracy,
    completionPercent,
    isExactMatch: typed === expected,
  };
}
