export type AnswerTone = 'correct' | 'near' | 'wrong'

export interface AnswerGrade {
  tone: AnswerTone
  message: string
  // The submitted text, and the slice that is off. Empty when there is no single spot.
  shown?: string
  markStart?: number
  markEnd?: number
  // A clear fix to show after the nudge, such as "set up" becoming "setup".
  correction?: string
}

const CODE_TOKENS = ['setup', 'loop', 'led', 'comment', 'pinmode', 'digitalwrite', 'blink', 'output', 'serial']

function codeTokens(text: string): string[] {
  const lower = text.toLowerCase()
  return CODE_TOKENS.filter((token) => lower.includes(token))
}

function editDistance(a: string, b: string): number {
  const rows = a.length + 1
  const cols = b.length + 1
  const grid = Array.from({ length: rows }, () => Array<number>(cols).fill(0))
  for (let i = 0; i < rows; i += 1) grid[i][0] = i
  for (let j = 0; j < cols; j += 1) grid[0][j] = j
  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      grid[i][j] = Math.min(grid[i - 1][j] + 1, grid[i][j - 1] + 1, grid[i - 1][j - 1] + cost)
    }
  }
  return grid[a.length][b.length]
}

function spaceIndex(value: string): number {
  return value.search(/\s/)
}

// Grade one typed blank. Near misses are close spellings, extra spaces, or capital letters.
export function gradeBlank(raw: string, answer: string): AnswerGrade {
  const value = raw.trim()
  if (value === answer) {
    return { tone: 'correct', message: 'Yes! That traces cleanly.' }
  }

  const collapsed = value.replace(/\s+/g, '')
  if (collapsed === answer && /\s/.test(value)) {
    const start = spaceIndex(value)
    return {
      tone: 'near',
      message: "Almost! Code names can't have spaces.",
      shown: value,
      markStart: start,
      markEnd: start + 1,
      correction: answer,
    }
  }

  if (value.toLowerCase() === answer.toLowerCase()) {
    let start = 0
    while (start < value.length && start < answer.length && value[start] === answer[start]) start += 1
    return {
      tone: 'near',
      message: 'Almost! Arduino names are picky about capital letters.',
      shown: value,
      markStart: start,
      markEnd: Math.min(value.length, start + 1),
      correction: answer,
    }
  }

  if (answer.length >= 2 && editDistance(value.toLowerCase(), answer.toLowerCase()) === 1) {
    let start = 0
    const limit = Math.min(value.length, answer.length)
    while (start < limit && value[start].toLowerCase() === answer[start].toLowerCase()) start += 1
    return {
      tone: 'near',
      message: 'Almost! One character is off.',
      shown: value,
      markStart: Math.min(start, Math.max(0, value.length - 1)),
      markEnd: Math.min(value.length, Math.max(start + 1, 1)),
      correction: answer,
    }
  }

  return {
    tone: 'wrong',
    message: 'Not this one yet. Have another look and try again.',
    shown: value,
    markStart: 0,
    markEnd: Math.max(value.length, 1),
  }
}

export function gradeBlanks(values: string[], answers: string[]): AnswerGrade {
  const grades = values.map((value, index) => gradeBlank(value, answers[index] ?? ''))
  const firstMiss = grades.find((grade) => grade.tone !== 'correct')
  return firstMiss ?? { tone: 'correct', message: 'Yes! That traces cleanly.' }
}

export function gradeChoice(pickedLabel: string, correctLabel: string): AnswerGrade {
  if (pickedLabel === correctLabel) {
    return { tone: 'correct', message: 'Yes! That traces cleanly.' }
  }
  const correctTokens = new Set(codeTokens(correctLabel))
  const shared = codeTokens(pickedLabel).some((token) => correctTokens.has(token))
  if (shared) {
    return {
      tone: 'near',
      message: 'Almost! That choice is close, but one detail is off.',
      shown: pickedLabel,
      markStart: 0,
      markEnd: pickedLabel.length,
    }
  }
  return {
    tone: 'wrong',
    message: 'Not quite. Try another choice.',
    shown: pickedLabel,
    markStart: 0,
    markEnd: pickedLabel.length,
  }
}

export function gradeSpotBug(picked: number, bugLineIndex: number, line: string): AnswerGrade {
  if (picked === bugLineIndex) {
    return { tone: 'correct', message: 'Yes! That traces cleanly.' }
  }
  if (Math.abs(picked - bugLineIndex) === 1) {
    return {
      tone: 'near',
      message: 'Almost! The bug is right next to that line.',
      shown: line || ' ',
      markStart: 0,
      markEnd: Math.max((line || ' ').length, 1),
    }
  }
  return {
    tone: 'wrong',
    message: 'Not quite. Look for the line that does not belong.',
    shown: line || ' ',
    markStart: 0,
    markEnd: Math.max((line || ' ').length, 1),
  }
}

export function gradeOrder(lines: string[], expected: string[]): AnswerGrade {
  if (lines.join('\n') === expected.join('\n')) {
    return { tone: 'correct', message: 'Yes! That traces cleanly.' }
  }
  const misplaced = lines.filter((line, index) => line !== expected[index]).length
  const first = lines.findIndex((line, index) => line !== expected[index])
  const shown = lines[first] ?? ''
  if (misplaced <= 2) {
    return {
      tone: 'near',
      message: 'Almost! One line is just a step away.',
      shown,
      markStart: 0,
      markEnd: Math.max(shown.length, 1),
    }
  }
  return {
    tone: 'wrong',
    message: 'Not quite. Check the order and try again.',
    shown,
    markStart: 0,
    markEnd: Math.max(shown.length, 1),
  }
}

export function gradeMatches(
  pairs: { id: string; behavior: string }[],
  map: Record<string, string>,
): AnswerGrade {
  const wrong = pairs.filter((pair) => map[pair.id] !== pair.behavior)
  if (wrong.length === 0) {
    return { tone: 'correct', message: 'Yes! That traces cleanly.' }
  }
  const shown = map[wrong[0].id] ?? ''
  if (wrong.length === 1) {
    return {
      tone: 'near',
      message: 'Almost! One match is off.',
      shown,
      markStart: 0,
      markEnd: Math.max(shown.length, 1),
    }
  }
  return {
    tone: 'wrong',
    message: 'Not quite. Read each line again and try the matches once more.',
    shown,
    markStart: 0,
    markEnd: Math.max(shown.length, 1),
  }
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function nudgeHaptic() {
  if (prefersReducedMotion()) return
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(12)
  }
}
