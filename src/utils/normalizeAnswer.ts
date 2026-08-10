/**
 * Normalizes a sentence or phrase for tolerant comparison:
 * - Trims leading/trailing whitespace
 * - Converts multiple internal spaces to a single space
 * - Lowercases the string
 * - Trims standard trailing punctuation (e.g. '.', '?', '!', ',')
 */
export function normalizeText(text: string): string {
  if (!text) return "";
  
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ') // Collapse multiple spaces to single space
    .replace(/[.?!,;:]+$/g, '') // Remove trailing punctuation
    .trim();
}

export type EvaluationResult = {
  isCorrect: boolean;
  matchedAnswer?: string;
  normalizedInput: string;
};

/**
 * Checks if student answer matches any of the allowed valid answers.
 */
export function checkAnswer(
  studentInput: string,
  validAnswers: string[]
): EvaluationResult {
  const normInput = normalizeText(studentInput);
  
  for (const rawAnswer of validAnswers) {
    const normAnswer = normalizeText(rawAnswer);
    if (normInput === normAnswer) {
      return {
        isCorrect: true,
        matchedAnswer: rawAnswer,
        normalizedInput: normInput,
      };
    }
  }

  return {
    isCorrect: false,
    normalizedInput: normInput,
  };
}

/**
 * Checks multiple blanks for fill-in-the-blank worksheet items.
 * Accepts an array of student input strings and an array of expected answer strings.
 */
export function checkMultipleBlanks(
  studentInputs: string[],
  expectedAnswers: string[]
): {
  isOverallCorrect: boolean;
  blankResults: Array<{ isCorrect: boolean; expected: string; input: string }>;
  correctCount: number;
} {
  let correctCount = 0;
  const blankResults = expectedAnswers.map((expected, idx) => {
    const input = studentInputs[idx] || "";
    const isCorrect = normalizeText(input) === normalizeText(expected);
    if (isCorrect) correctCount++;
    return {
      isCorrect,
      expected,
      input,
    };
  });

  return {
    isOverallCorrect: correctCount === expectedAnswers.length,
    blankResults,
    correctCount,
  };
}
