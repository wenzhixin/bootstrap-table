/**
 * Tests for the multiple-sort extension column title escaping.
 *
 * Covers the escape behavior required after storing raw titles for #8484:
 * the sort modal dropdown must escape column titles when
 * `escape` + `escapeTitle` are enabled, including titles updated
 * through `updateColumnTitle`.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadMultipleSort () {
  if (!globalThis.$) {
    const { default: jq } = await import('jquery')

    globalThis.$ = jq
    globalThis.jQuery = jq
  }
  await import('../../src/bootstrap-table.js')
  await import('../../src/extensions/multiple-sort/bootstrap-table-multiple-sort.js')

  const $ = globalThis.jQuery || globalThis.$

  expect($?.BootstrapTable).toBeTruthy()

  return { $ }
}

describe('multiple-sort column title escaping (#8484)', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  it('escapes updated titles in the sort level dropdown options', async () => {
    const { $ } = await loadMultipleSort()

    document.body.innerHTML = '<table id="ms-test"></table>'
    const $table = $('#ms-test').bootstrapTable({
      showMultiSort: true,
      escape: true,
      escapeTitle: true,
      columns: [{ field: 'a', title: 'A', sortable: true }],
      data: [{ a: 'x' }]
    })

    try {
      const instance = $table.data('bootstrap.table')

      instance.updateColumnTitle({ field: 'a', title: 'S <b>&</b> S' })
      instance.addLevel(1)

      const $option = instance.$sortModal.find('.multi-sort-name').last()
        .find('option').first()

      expect($option.text()).toBe('S <b>&</b> S')
      expect($option.html()).toBe('S &lt;b&gt;&amp;&lt;/b&gt; S')
    } finally {
      if ($table.data('bootstrap.table')) {
        $table.bootstrapTable('destroy')
      }
    }
  })

  it('keeps HTML titles in the sort level dropdown when escapeTitle is disabled', async () => {
    const { $ } = await loadMultipleSort()

    document.body.innerHTML = '<table id="ms-test"></table>'
    const $table = $('#ms-test').bootstrapTable({
      showMultiSort: true,
      escape: true,
      escapeTitle: false,
      columns: [{ field: 'a', title: '<b>A</b>', sortable: true }],
      data: [{ a: 'x' }]
    })

    try {
      const instance = $table.data('bootstrap.table')

      instance.addLevel(1)

      const $option = instance.$sortModal.find('.multi-sort-name').last()
        .find('option').first()
      const optionEl = $option[0]

      expect(optionEl.querySelector('b')).not.toBeNull()
    } finally {
      if ($table.data('bootstrap.table')) {
        $table.bootstrapTable('destroy')
      }
    }
  })
})

describe('multiple-sort after data changes (#7219, #5753)', () => {
  afterEach(() => {
    globalThis.$('table').bootstrapTable('destroy')
    document.body.innerHTML = ''
  })

  function createTable ($, id, options) {
    $('<table>', { id }).appendTo('body')
    return $(`#${id}`).bootstrapTable({
      showMultiSort: true,
      uniqueId: 'id',
      sortPriority: [{ sortName: 'a', sortOrder: 'asc' }, { sortName: 'b', sortOrder: 'desc' }],
      columns: ['id', 'a', 'b'].map(field => ({ field, sortable: true, filterControl: 'input' })),
      data: [{ id: 1, a: 2, b: 1 }, { id: 2, a: 1, b: 1 }, { id: 3, a: 1, b: 10 }],
      ...options
    })
  }

  const ids = $table => $table.find('tbody tr').get().map(tr => tr.cells[0].textContent).join()

  it.each([
    ['append', [{ id: 4, a: 1, b: 5 }], '3,4,2,1'],
    ['prepend', [{ id: 4, a: 3, b: 5 }], '3,2,1,4'],
    ['insertRow', { index: 0, row: { id: 4, a: 3, b: 5 } }, '3,2,1,4'],
    ['updateRow', { index: 0, row: { a: 9 } }, '2,1,3'],
    ['updateByUniqueId', { id: 1, row: { a: 0 } }, '1,3,2'],
    ['updateCell', { index: 0, field: 'a', value: 9 }, '2,1,3'],
    ['updateCellByUniqueId', { id: 1, field: 'a', value: 0 }, '1,3,2'],
    ['load', [{ id: 5, a: 2, b: 1 }, { id: 6, a: 1, b: 1 }], '6,5'],
    ['filterBy', { b: [1] }, '2,1']
  ])('keeps the order after %s', async (method, params, expected) => {
    const { $ } = await loadMultipleSort()
    const $table = createTable($, 'ms-test')

    expect(ids($table)).toBe('3,2,1')
    $table.bootstrapTable(method, params)
    expect(ids($table)).toBe(expected)
  })

  it('keeps the default order with filter-control', async () => {
    const { $ } = await loadMultipleSort()

    await import('../../src/extensions/filter-control/bootstrap-table-filter-control.js')
    const $table = createTable($, 'ms-test', { filterControl: true, searchTimeOut: 0 })
    const onSearch = vi.fn()

    $table.on('search.bs.table', onSearch)
    await vi.waitFor(() => expect(onSearch).toHaveBeenCalled())
    expect(ids($table)).toBe('3,2,1')
  })

  it('leaves a table sorted by one column alone', async () => {
    const { $ } = await loadMultipleSort()
    const $single = createTable($, 'ms-single')
    const $multiple = createTable($, 'ms-multiple')

    $single.bootstrapTable('sortBy', { field: 'id' })
    $multiple.bootstrapTable('multipleSort')
    for (const $table of [$single, $multiple]) {
      $table.bootstrapTable('append', [{ id: 4, a: 0, b: 0 }])
    }
    expect(ids($single)).toBe('1,2,3,4')
    expect(ids($multiple)).toBe('4,3,2,1')
  })

  it.each([
    { showMultiSort: false },
    { sidePagination: 'server' }
  ])('leaves the rows as they come with %o', async options => {
    const { $ } = await loadMultipleSort()
    const $table = createTable($, 'ms-test', options)

    $table.bootstrapTable('append', [{ id: 4, a: 0, b: 0 }])
    expect($table.bootstrapTable('getData').map(row => row.id).join()).toBe('1,2,3,4')
  })

  it('leaves the order of sortName alone', async () => {
    const { $ } = await loadMultipleSort()
    const $table = createTable($, 'ms-test', {
      sortPriority: null,
      sortName: 'a',
      sortEmptyLast: true,
      data: [{ id: 1, a: '' }, { id: 2, a: 'x' }]
    })

    $table.bootstrapTable('append', [{ id: 3, a: 'b' }])
    expect(ids($table)).toBe('3,2,1')
  })

  it('follows a new sortName when no sortPriority is set', async () => {
    const { $ } = await loadMultipleSort()
    const $table = createTable($, 'ms-test', { sortPriority: null, sortName: 'a' })

    $table.bootstrapTable('refreshOptions', { sortName: 'id', sortOrder: 'asc' })
    expect(ids($table)).toBe('1,2,3')
    expect($('.multi-sort-name option[selected]').val()).toBe('id')
    $table.bootstrapTable('append', [{ id: 4, a: 0, b: 0 }])
    expect(ids($table)).toBe('1,2,3,4')
  })

  it('keeps the order of one level equal to sortName', async () => {
    const { $ } = await loadMultipleSort()
    const $table = createTable($, 'ms-test', {
      sortPriority: [{ sortName: 'a', sortOrder: 'asc' }],
      sortName: 'a',
      sortOrder: 'asc',
      sortEmptyLast: true,
      data: [{ id: 1, a: '' }, { id: 2, a: 'x' }]
    })

    expect(ids($table)).toBe('1,2')
    $table.bootstrapTable('append', [{ id: 3, a: 'b' }])
    expect(ids($table)).toBe('1,3,2')
  })

  it('ignores the events of a table in the detail view', async () => {
    const { $ } = await loadMultipleSort()
    const $table = createTable($, 'ms-test', {
      uniqueId: undefined,
      detailView: true,
      onExpandRow: (index, row, $detail) => $detail.html('<table id="ms-child"></table>')
    })

    $table.bootstrapTable('expandRow', 0)
    $('#ms-child').trigger('sort.bs.table').trigger('load-success.bs.table').trigger('column-switch.bs.table', ['a', false])
    expect($('#ms-child')).toHaveLength(1)
    $table.bootstrapTable('append', [{ id: 4, a: 0, b: 0 }])
    expect($table.bootstrapTable('getData').map(row => row.id).join()).toBe('4,3,2,1')
  })

  it('uses the sorters of the columns', async () => {
    const { $ } = await loadMultipleSort()
    const byLength = (a, b) => a.length - b.length
    const $table = createTable($, 'ms-test', {
      columns: ['id', 'a', 'b'].map(field => ({ field, sorter: byLength })),
      data: [{ id: 1, a: 'x', b: 'z' }, { id: 2, a: 'yy', b: 'z' }, { id: 3, a: 'z', b: 'yy' }]
    })

    expect(ids($table)).toBe('3,1,2')
  })

  it.each([
    ['asc', '2,3,1'],
    ['desc', '1,3,2']
  ])('compares the results of a sorter as numbers (%s)', async (sortOrder, expected) => {
    const { $ } = await loadMultipleSort()
    const ranks = { low: 1, medium: 2, high: 10 }
    const $table = createTable($, 'ms-test', {
      sortPriority: [{ sortName: 'a', sortOrder }],
      columns: [{ field: 'id' }, { field: 'a', sorter: value => ranks[value] }],
      data: [{ id: 1, a: 'high' }, { id: 2, a: 'low' }, { id: 3, a: 'medium' }]
    })

    expect(ids($table)).toBe(expected)
  })

  it('leaves grouped rows alone', async () => {
    const { $ } = await loadMultipleSort()

    await import('../../src/extensions/group-by-v2/bootstrap-table-group-by.js')
    const $table = createTable($, 'ms-test', { groupBy: true, groupByField: 'b' })

    $table.bootstrapTable('append', [{ id: 4, a: 0, b: 10 }])
    expect($table.bootstrapTable('getData').map(row => row.id).join()).toBe('1,2,3,4')
  })
})
