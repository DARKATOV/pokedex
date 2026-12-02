import { describe, expect, it } from 'vitest'

import { cleanFlavorText, formatHeight, formatName, formatNumber, formatWeight, normalizeQuery } from './format.ts'

describe('normalizeQuery', () => {
  it.each([
    ['  Pikachu ', 'pikachu'],
    ['#025', '25'],
    ['0007', '7'],
    ['Mr. Mime', 'mr-mime'],
    ['Flabébé', 'flabebe'],
    ["Farfetch'd", 'farfetchd'],
    ['Nidoran♀', 'nidoran-f'],
    ['tapu   koko', 'tapu-koko'],
    ['   ', ''],
  ])('%j → %j', (input, expected) => {
    expect(normalizeQuery(input)).toBe(expected)
  })
})

describe('formatting', () => {
  it('pads numbers to four digits', () => {
    expect(formatNumber(25)).toBe('#0025')
    expect(formatNumber(1025)).toBe('#1025')
  })

  it('turns slugs into names', () => {
    expect(formatName('mr-mime')).toBe('Mr Mime')
    expect(formatName('pikachu')).toBe('Pikachu')
  })

  it('uses metric units with a decimal comma', () => {
    expect(formatHeight(0.4)).toBe('0,4 m')
    expect(formatWeight(6)).toBe('6 kg')
    expect(formatWeight(460)).toBe('460 kg')
  })

  it('cleans flavour text line breaks', () => {
    expect(cleanFlavorText('When several of\nthese POKéMON\fgather, their')).toBe('When several of these POKéMON gather, their')
  })
})
