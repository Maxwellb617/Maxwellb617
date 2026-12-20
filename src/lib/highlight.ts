// Tiny Arduino highlighter. It colors comments, strings, keywords, and numbers.
// This is enough for Unit 1 reading and the practice editor.

const KEYWORDS = new Set([
  'void',
  'setup',
  'loop',
  'if',
  'else',
  'for',
  'while',
  'return',
  'int',
  'bool',
  'true',
  'false',
])

const LATER_WORDS = new Set([
  'pinMode',
  'digitalWrite',
  'delay',
  'HIGH',
  'LOW',
  'OUTPUT',
  'INPUT',
  'LED_BUILTIN',
  'Serial',
])

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

export function highlightArduino(source: string): string {
  let i = 0
  let html = ''

  while (i < source.length) {
    const two = source.slice(i, i + 2)

    if (two === '//') {
      const end = source.indexOf('\n', i)
      const stop = end === -1 ? source.length : end
      html += `<span class="tok-comment">${escapeHtml(source.slice(i, stop))}</span>`
      i = stop
      continue
    }

    if (two === '/*') {
      const end = source.indexOf('*/', i + 2)
      const stop = end === -1 ? source.length : end + 2
      html += `<span class="tok-comment">${escapeHtml(source.slice(i, stop))}</span>`
      i = stop
      continue
    }

    const ch = source[i]
    if (ch === '"' || ch === "'") {
      let j = i + 1
      while (j < source.length && source[j] !== ch) {
        if (source[j] === '\\') j += 1
        j += 1
      }
      j = Math.min(source.length, j + 1)
      html += `<span class="tok-string">${escapeHtml(source.slice(i, j))}</span>`
      i = j
      continue
    }

    if (/[A-Za-z_]/.test(ch)) {
      let j = i + 1
      while (j < source.length && /[A-Za-z0-9_]/.test(source[j])) j += 1
      const word = source.slice(i, j)
      if (KEYWORDS.has(word)) {
        html += `<span class="tok-key">${escapeHtml(word)}</span>`
      } else if (LATER_WORDS.has(word)) {
        html += `<span class="tok-later">${escapeHtml(word)}</span>`
      } else {
        html += escapeHtml(word)
      }
      i = j
      continue
    }

    if (/[0-9]/.test(ch)) {
      let j = i + 1
      while (j < source.length && /[0-9]/.test(source[j])) j += 1
      html += `<span class="tok-num">${escapeHtml(source.slice(i, j))}</span>`
      i = j
      continue
    }

    if ('{}();,'.includes(ch)) {
      html += `<span class="tok-punct">${escapeHtml(ch)}</span>`
      i += 1
      continue
    }

    html += escapeHtml(ch)
    i += 1
  }

  return html
}
