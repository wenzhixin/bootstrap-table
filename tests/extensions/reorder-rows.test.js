/**
 * Tests for the reorder-rows extension sorting.
 *
 * Loading the extension must not change tables that do not use
 * `reorderableRows`: they have to stay sorted after `load`, a search
 * or a filter (#6320).
 */
import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadReorderRows () {
  if (!globalThis.$) {
    const { default: jq } = await import('jquery')

    globalThis.$ = jq
    globalThis.jQuery = jq
  }
  await import('../../src/bootstrap-table.js')
  await import('../../src/extensions/reorder-rows/bootstrap-table-reorder-rows.js')

  const $ = globalThis.jQuery || globalThis.$

  // the TableDnD plugin is loaded separately by the page
  $.fn.tableDnD = vi.fn()

  expect($?.BootstrapTable).toBeTruthy()

  return { $ }
}

const getRows = () => [{ id: 3 }, { id: 1 }, { id: 12 }, { id: 2 }]

function createTable ($, options = {}) {
  document.body.innerHTML = '<table id="reorder-rows-test"></table>'

  return $('#reorder-rows-test').bootstrapTable({
    search: true,
    sortName: 'id',
    columns: [{ field: 'id', title: 'ID', sortable: true }],
    data: getRows(),
    ...options
  })
}

function getIds ($, $table) {
  return $table.find('tbody tr').toArray().map(tr => Number($(tr).text()))
}

describe('reorder-rows sorting (#6320)', () => {
  afterEach(() => {
    const $table = globalThis.$('#reorder-rows-test')

    if ($table.data('bootstrap.table')) {
      $table.bootstrapTable('destroy')
    }
    document.body.innerHTML = ''
  })

  it('keeps the initial sort when data is loaded', async () => {
    const { $ } = await loadReorderRows()
    const $table = createTable($, { data: [] })

    $table.bootstrapTable('load', getRows())

    expect(getIds($, $table)).toEqual([1, 2, 3, 12])
  })

  it('keeps the sort when searching and clearing the search', async () => {
    const { $ } = await loadReorderRows()
    const $table = createTable($, { sortOrder: 'desc' })

    $table.bootstrapTable('resetSearch', '2')
    expect(getIds($, $table)).toEqual([12, 2])

    $table.bootstrapTable('resetSearch', '')
    expect(getIds($, $table)).toEqual([12, 3, 2, 1])
  })

  it('keeps the sort when filtering', async () => {
    const { $ } = await loadReorderRows()
    const $table = createTable($)

    $table.bootstrapTable('filterBy', { id: [3, 12, 2] })

    expect(getIds($, $table)).toEqual([2, 3, 12])
  })

  it('keeps the dropped order after a search when reorderableRows is enabled', async () => {
    const { $ } = await loadReorderRows()
    const $table = createTable($, { reorderableRows: true, sortName: undefined })
    const instance = $table.data('bootstrap.table')
    const $rows = $table.find('tbody tr')

    // drag the last row (2) to the top
    instance.onDropStart(null, $rows.last().find('td')[0])
    $rows.first().before($rows.last())
    instance.onDrop({ tBodies: [{ rows: $table.find('tbody tr').toArray() }] })

    $table.bootstrapTable('resetSearch', '2')
    $table.bootstrapTable('resetSearch', '')

    expect(getIds($, $table)).toEqual([2, 3, 1, 12])
  })
})
