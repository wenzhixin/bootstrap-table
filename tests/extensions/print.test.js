/**
 * Tests for the print extension column title escaping.
 *
 * Covers the escape behavior required after storing raw titles for #8484:
 * the printed table header must escape column titles when
 * `escape` + `escapeTitle` are enabled, including titles updated
 * through `updateColumnTitle`.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadPrint () {
  if (!globalThis.$) {
    const { default: jq } = await import('jquery')

    globalThis.$ = jq
    globalThis.jQuery = jq
  }
  await import('../../src/bootstrap-table.js')
  await import('../../src/extensions/print/bootstrap-table-print.js')

  const $ = globalThis.jQuery || globalThis.$

  expect($?.BootstrapTable).toBeTruthy()

  return { $ }
}

describe('print column title escaping (#8484)', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  function fakePrintWindow (writtenPages) {
    return {
      focus: () => {},
      addEventListener: () => {},
      print: () => {},
      document: {
        write: html => writtenPages.push(html),
        close: () => {},
        documentElement: document.createElement('html')
      }
    }
  }

  it('escapes updated titles in the printed table header', async () => {
    const { $ } = await loadPrint()

    document.body.innerHTML = '<table id="print-test"></table>'
    const $table = $('#print-test').bootstrapTable({
      showPrint: true,
      escape: true,
      escapeTitle: true,
      columns: [{ field: 'a', title: 'A' }],
      data: [{ a: 'x' }]
    })

    const writtenPages = []
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(fakePrintWindow(writtenPages))

    try {
      const instance = $table.data('bootstrap.table')

      instance.updateColumnTitle({ field: 'a', title: 'P <b>&</b> P' })
      instance.doPrint(instance.options.data.slice(0))

      expect(writtenPages).toHaveLength(1)
      expect(writtenPages[0]).toContain('P &lt;b&gt;&amp;&lt;/b&gt; P')
      expect(writtenPages[0]).not.toContain('P <b>&</b> P')
    } finally {
      openSpy.mockRestore()
      if ($table.data('bootstrap.table')) {
        $table.bootstrapTable('destroy')
      }
    }
  })

  it('keeps HTML titles in the printed header when escapeTitle is disabled', async () => {
    const { $ } = await loadPrint()

    document.body.innerHTML = '<table id="print-test"></table>'
    const $table = $('#print-test').bootstrapTable({
      showPrint: true,
      escape: true,
      escapeTitle: false,
      columns: [{ field: 'a', title: '<b>A</b>' }],
      data: [{ a: 'x' }]
    })

    const writtenPages = []
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(fakePrintWindow(writtenPages))

    try {
      const instance = $table.data('bootstrap.table')

      instance.doPrint(instance.options.data.slice(0))

      expect(writtenPages).toHaveLength(1)
      expect(writtenPages[0]).toContain('><b>A</b></th>')
      expect(writtenPages[0]).not.toContain('&lt;b&gt;A&lt;/b&gt;')
    } finally {
      openSpy.mockRestore()
      if ($table.data('bootstrap.table')) {
        $table.bootstrapTable('destroy')
      }
    }
  })
})

describe('print sort column', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  async function printedValues (options, field = 'a') {
    const { $ } = await loadPrint()

    document.body.innerHTML = '<table id="print-test"></table>'
    const $table = $('#print-test').bootstrapTable({
      showPrint: true,
      printSortColumn: field,
      columns: [{ field, title: 'A' }],
      ...options
    })
    let html = ''

    vi.spyOn(window, 'open').mockReturnValue({
      focus: () => {},
      addEventListener: () => {},
      print: () => {},
      document: {
        write: page => {
          html = page
        },
        close: () => {},
        documentElement: document.createElement('html')
      }
    })

    try {
      const instance = $table.data('bootstrap.table')

      instance.doPrint(instance.getData())

      return [...html.matchAll(/<td[^>]*>(.*?)<\/td>/g)].map(match => match[1])
    } finally {
      $table.bootstrapTable('destroy')
    }
  }

  it('sorts numbers by value', async () => {
    const data = [{ a: 10 }, { a: 9 }, { a: 100 }]

    expect(await printedValues({ data })).toEqual(['9', '10', '100'])
    expect(await printedValues({ data, printSortOrder: 'desc' })).toEqual(['100', '10', '9'])
  })

  it('sorts rows with empty values', async () => {
    const data = [{ a: 'b' }, { a: null }, { a: 'a' }]

    expect(await printedValues({ data })).toEqual(['-', 'a', 'b'])
    expect(await printedValues({ data, sortEmptyLast: true })).toEqual(['a', 'b', '-'])
  })

  it('sorts by a nested field', async () => {
    const data = [{ a: { b: 'y' } }, { a: { b: 'x' } }]

    expect(await printedValues({ data }, 'a.b')).toEqual(['x', 'y'])
  })
})
