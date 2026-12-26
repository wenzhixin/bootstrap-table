// cspell:ignore səhifəyə
import { beforeAll, describe, expect, it } from 'vitest'

describe('az-Latn-AZ locale', () => {
  let locale

  beforeAll(async () => {
    globalThis.$ = { fn: { bootstrapTable: { locales: {}, defaults: {} } } }
    await import('../../src/locale/bootstrap-table-az-Latn-AZ.js')
    locale = globalThis.$.fn.bootstrapTable.locales.az
  })

  it('picks the ordinal suffix that matches how the page number is read', () => {
    const expected = {
      1: 'ci', 2: 'ci', 3: 'cü', 4: 'cü', 5: 'ci', 6: 'cı', 7: 'ci', 8: 'ci', 9: 'cu',
      10: 'cu', 20: 'ci', 30: 'cu', 40: 'cı', 50: 'ci', 60: 'cı', 70: 'ci', 80: 'ci', 90: 'cı',
      13: 'cü', 46: 'cı', 100: 'cü', 200: 'cü', 1000: 'ci', 2000: 'ci', 1000000: 'cu',
      1e9: 'cı', 1001000000: 'cu', 1e12: 'cu', 1001000000000: 'cı', 1e15: 'cu'
    }

    for (const [page, suffix] of Object.entries(expected)) {
      expect(locale.formatSRPaginationPageText(Number(page))).toBe(`${page}-${suffix} səhifəyə`)
    }
  })
})
