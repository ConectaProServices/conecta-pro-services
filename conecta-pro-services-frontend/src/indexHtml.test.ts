import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('F01 HTML document', () => {
  it('declares Brazilian Portuguese as the document language (CA05)', () => {
    const html = readFileSync('index.html', 'utf8')

    expect(html).toMatch(/<html lang="pt-BR">/)
  })
})
