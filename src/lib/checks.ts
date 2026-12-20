import type { CheckResult, CheckRules } from '../types.ts'

// Rule-based checks for Unit 1 sketches. This is not a full compiler.
// It looks for the pieces the lesson asked for and explains problems in plain language.

function stripCommentsAndStrings(code: string): string {
  let out = ''
  let i = 0
  while (i < code.length) {
    const two = code.slice(i, i + 2)
    if (two === '//') {
      const end = code.indexOf('\n', i)
      i = end === -1 ? code.length : end
      continue
    }
    if (two === '/*') {
      const end = code.indexOf('*/', i + 2)
      i = end === -1 ? code.length : end + 2
      continue
    }
    const ch = code[i]
    if (ch === '"' || ch === "'") {
      i += 1
      while (i < code.length && code[i] !== ch) {
        if (code[i] === '\\') i += 1
        i += 1
      }
      i += 1
      out += '""'
      continue
    }
    out += ch
    i += 1
  }
  return out
}

function commentHasText(comment: string): boolean {
  return /[A-Za-z0-9]/.test(comment.replace(/^\/[/*]/, '').replace(/\*\/$/, ''))
}

function countComments(code: string): number {
  const lineComments = (code.match(/\/\/[^\n]*/g) ?? []).filter(commentHasText)
  const blockComments = (code.match(/\/\*[\s\S]*?\*\//g) ?? []).filter(commentHasText)
  return lineComments.length + blockComments.length
}

function hasUsefulComment(slice: string): boolean {
  return countComments(slice) > 0
}

function functionBody(code: string, name: 'setup' | 'loop'): string | null {
  const stripped = stripCommentsAndStrings(code)
  const match = stripped.match(new RegExp(`void\\s+${name}\\s*\\(\\s*\\)\\s*\\{`))
  if (!match || match.index === undefined) return null
  const start = match.index + match[0].length
  let depth = 1
  for (let i = start; i < stripped.length; i += 1) {
    if (stripped[i] === '{') depth += 1
    if (stripped[i] === '}') {
      depth -= 1
      if (depth === 0) return stripped.slice(start, i)
    }
  }
  return null
}

function originalFunctionSlice(code: string, name: 'setup' | 'loop'): string | null {
  const re = new RegExp(`void\\s+${name}\\s*\\(\\s*\\)\\s*\\{`)
  const match = code.match(re)
  if (!match || match.index === undefined) return null
  return code.slice(match.index)
}

export function checkSketch(code: string, rules: CheckRules): CheckResult {
  const messages: CheckResult['messages'] = []
  const trimmed = code.trim()

  if (!trimmed) {
    return {
      passed: false,
      messages: [{ ok: false, text: 'The editor is empty. Start with setup() and loop().' }],
    }
  }

  const stripped = stripCommentsAndStrings(code)
  let open = 0
  let close = 0
  for (const ch of stripped) {
    if (ch === '{') open += 1
    if (ch === '}') close += 1
  }

  if (open === close && open > 0) {
    messages.push({ ok: true, text: 'Braces are balanced. Each { has a matching }.' })
  } else if (open > close) {
    messages.push({
      ok: false,
      text: `A closing brace } is missing. You opened ${open} block(s) and closed ${close}.`,
    })
  } else {
    messages.push({
      ok: false,
      text: `There is an extra }. You opened ${open} block(s) and closed ${close}.`,
    })
  }

  const hasSetup = /void\s+setup\s*\(\s*\)/.test(stripped)
  const hasLoop = /void\s+loop\s*\(\s*\)/.test(stripped)

  if (rules.requireSetup) {
    messages.push(
      hasSetup
        ? { ok: true, text: 'Found setup(). That function runs once when the board starts.' }
        : { ok: false, text: 'Add setup(). Write it as void setup() { ... }.' },
    )
  }

  if (rules.requireLoop) {
    messages.push(
      hasLoop
        ? { ok: true, text: 'Found loop(). That function repeats while the board has power.' }
        : { ok: false, text: 'Add loop(). Write it as void loop() { ... }.' },
    )
  }

  const setupBody = functionBody(code, 'setup')
  const loopBody = functionBody(code, 'loop')
  if (hasSetup && setupBody === null) {
    messages.push({ ok: false, text: 'setup() is missing its opening or closing brace.' })
  }
  if (hasLoop && loopBody === null) {
    messages.push({ ok: false, text: 'loop() is missing its opening or closing brace.' })
  }

  // Semicolons: comments, braces, and function headers do not need them.
  // If a line looks like an instruction, it should end with ;
  const lines = stripped.split('\n')
  const missingSemi: number[] = []
  lines.forEach((line, index) => {
    const text = line.trim()
    if (!text) return
    if (text.startsWith('#')) return
    if (text === '{' || text === '}' || text === '};') return
    if (/^void\s+(setup|loop)\s*\(\s*\)\s*\{?$/.test(text)) return
    if (text.endsWith('{') || text.endsWith('}')) return
    if (!text.endsWith(';')) missingSemi.push(index + 1)
  })

  if (missingSemi.length === 0) {
    messages.push({
      ok: true,
      text: 'Instruction lines end with a semicolon. Comments and braces do not need one.',
    })
  } else {
    messages.push({
      ok: false,
      text: `Line ${missingSemi.join(', ')} looks like an instruction and needs a semicolon at the end.`,
    })
  }

  const comments = countComments(code)
  if (rules.requireComment) {
    messages.push(
      comments >= rules.minComments
        ? { ok: true, text: `Found ${comments} comment(s). Comments help Future You read the sketch.` }
        : {
            ok: false,
            text: `Add at least ${rules.minComments} comment(s). A comment starts with //.`,
          },
    )
  }

  if (rules.requireSetupComment) {
    const slice = originalFunctionSlice(code, 'setup') ?? ''
    const ok = hasUsefulComment(slice.split(/void\s+loop/)[0] ?? slice)
    messages.push(
      ok
        ? { ok: true, text: 'setup() has a comment explaining what it does.' }
        : { ok: false, text: 'Put a comment inside setup(), such as // runs once.' },
    )
  }

  if (rules.requireLoopComment) {
    const slice = originalFunctionSlice(code, 'loop') ?? ''
    const ok = hasUsefulComment(slice)
    messages.push(
      ok
        ? { ok: true, text: 'loop() has a comment explaining what it does.' }
        : { ok: false, text: 'Put a comment inside loop(), such as // repeats forever.' },
    )
  }

  const passed = messages.every((message) => message.ok)
  if (passed) {
    messages.push({
      ok: true,
      text: 'Ready to test on your board. Paste this sketch into the Arduino IDE and confirm it compiles. Unit 1 has no LED wiring yet.',
    })
  }

  return { passed, messages }
}
