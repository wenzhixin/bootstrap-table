import { describe, expect, it, vi } from 'vitest'

async function loadBootstrapTable () {
  if (!globalThis.$) {
    const { default: jq } = await import('jquery')

    globalThis.$ = jq
    globalThis.jQuery = jq
  }
  await import('../../src/bootstrap-table.js')

  return globalThis.jQuery || globalThis.$
}

async function withTable (options, run) {
  const $ = await loadBootstrapTable()

  document.body.innerHTML = '<table id="shared-field-table"></table>'
  const $table = $('#shared-field-table')

  try {
    $table.bootstrapTable({
      data: [{ status: 1, name: 'a' }, { status: 0, name: 'b' }],
      ...options
    })

    run($table)
  } finally {
    if ($table.data('bootstrap.table')) {
      $table.bootstrapTable('destroy')
    }
    document.body.innerHTML = ''
  }
}

const button = name => () => `<button class="${name}">${name}</button>`

describe('columns sharing a field (#5689)', () => {
  it.each([
    ['first hidden', { visible: false }, {}, {}],
    ['second hidden', {}, { visible: false }, {}],
    ['first hidden in card view', { cardVisible: false }, {}, { cardView: true }]
  ])('runs the events of another column with the %s', (_name, first, second, options) => {
    const onClick = vi.fn()
    const onClickCell = vi.fn()

    return withTable({
      ...options,
      onClickCell,
      columns: [
        { field: 'status', title: 'S1', ...first },
        { field: 'status', title: 'S2', ...second },
        { field: 'name', title: 'Action', formatter: button('like'), events: { 'click .like': onClick } }
      ]
    }, $table => {
      $table.find('.like').eq(1).trigger('click')

      expect(onClick).toHaveBeenCalledTimes(1)
      expect(onClick.mock.calls[0].slice(1)).toEqual(['b', { status: 0, name: 'b' }, 1])
      expect(onClickCell.mock.calls[0].slice(0, 2)).toEqual(['name', 'b'])
    })
  })

  it('uses the settings of the clicked column', () => {
    const onOne = vi.fn()
    const onTwo = vi.fn()
    const onClickCell = vi.fn()

    return withTable({
      data: [{ status: '<' }],
      detailView: true,
      detailViewByClick: true,
      onClickCell,
      columns: [
        { field: 'status', escape: true, formatter: button('one'), events: { 'click .one': onOne }, detailFormatter: () => 'detail one' },
        { field: 'status', formatter: button('two'), events: { 'click .two': onTwo } }
      ]
    }, $table => {
      $table.find('.one').trigger('click')

      expect(onOne).toHaveBeenCalledTimes(1)
      expect(onClickCell.mock.calls[0][1]).toBe('&lt;')
      expect($table.find('.detail-view').text()).toBe('detail one')

      $table.find('.two').trigger('click')
      expect(onTwo).toHaveBeenCalledTimes(1)
    })
  })

  it('searches only the visible column with visibleSearch', () => withTable({
    search: true,
    visibleSearch: true,
    columns: [
      { field: 'status', formatter: () => 'one' },
      { field: 'status', searchFormatter: false, visible: false }
    ]
  }, $table => {
    $table.bootstrapTable('resetSearch', 'one')
    expect($table.bootstrapTable('getData').length).toBe(2)

    $table.bootstrapTable('resetSearch', '1')
    expect($table.bootstrapTable('getData').length).toBe(0)
  }))

  it('hides and shows all columns sharing a field', () => withTable({
    showColumns: true,
    columns: [
      { field: 'status', title: 'S1' },
      { field: 'status', title: 'S2' },
      { field: 'name', title: 'Name' }
    ]
  }, $table => {
    $table.bootstrapTable('hideColumn', 'status')
    expect($table.bootstrapTable('getVisibleColumns').map(c => c.title)).toEqual(['Name'])
    expect($table.bootstrapTable('getHiddenColumns').map(c => c.title)).toEqual(['S1', 'S2'])
    expect($table.closest('.bootstrap-table').find('.keep-open input[value="0"]').prop('checked')).toBe(false)
    expect($table.closest('.bootstrap-table').find('.keep-open input[value="1"]').prop('checked')).toBe(false)

    $table.bootstrapTable('showColumn', 'status')
    expect($table.bootstrapTable('getVisibleColumns').map(c => c.title)).toEqual(['S1', 'S2', 'Name'])
    expect($table.closest('.bootstrap-table').find('.keep-open input[value="0"]').prop('checked')).toBe(true)
    expect($table.closest('.bootstrap-table').find('.keep-open input[value="1"]').prop('checked')).toBe(true)
  }))

  it('toggles numeric-looking field names from the toolbar column picker', () => withTable({
    showColumns: true,
    data: [{ 2024: 'a', name: 'b' }],
    columns: [
      { field: '2024', title: 'Year 1' },
      { field: '2024', title: 'Year 2' },
      { field: 'name', title: 'Name' }
    ]
  }, $table => {
    const $checkbox = $table.closest('.bootstrap-table').find('.keep-open input[value="0"]')

    $checkbox.trigger('click')
    expect($table.bootstrapTable('getVisibleColumns').map(c => c.title)).toEqual(['Name'])
    expect($table.bootstrapTable('getHiddenColumns').map(c => c.title)).toEqual(['Year 1', 'Year 2'])

    $checkbox.trigger('click')
    expect($table.bootstrapTable('getVisibleColumns').map(c => c.title)).toEqual(['Year 1', 'Year 2', 'Name'])
  }))

  it('updates title for all columns sharing a field', () => withTable({
    columns: [
      { field: 'status', title: 'S1' },
      { field: 'status', title: 'S2', visible: false },
      { field: 'name', title: 'Name' }
    ]
  }, $table => {
    $table.bootstrapTable('updateColumnTitle', { field: 'status', title: 'Updated' })
    expect($table.find('thead th[data-field="status"] .th-inner').text()).toBe('Updated')
    expect($table.data('bootstrap.table').columns[0].title).toBe('Updated')
    expect($table.data('bootstrap.table').columns[1].title).toBe('Updated')

    expect(() => {
      $table.bootstrapTable('updateColumnTitle', { field: 'missing', title: 'X' })
    }).not.toThrow()
  }))

  it('updates all visible headers when multiple columns share a field', () => withTable({
    columns: [
      { field: 'status', title: 'S1' },
      { field: 'status', title: 'S2' }
    ]
  }, $table => {
    $table.bootstrapTable('updateColumnTitle', { field: 'status', title: 'Both' })
    const texts = $table.find('thead th[data-field="status"] .th-inner').map((_, el) => el.textContent).get()

    expect(texts).toEqual(['Both', 'Both'])
  }))

  it('uses the clicked column metadata when sorting shared-field columns', () => withTable({
    sortable: true,
    columns: [
      { field: 'status', title: 'S1', sortable: true, order: 'desc' },
      { field: 'status', title: 'S2', sortable: true, order: 'asc' }
    ]
  }, $table => {
    $table.find('thead th[data-field="status"] .th-inner').eq(0).trigger('click')
    expect($table.bootstrapTable('getOptions').sortOrder).toBe('desc')
    expect($table.bootstrapTable('getData').map(r => r.status)).toEqual([1, 0])
  }))

  it('keeps each header element bound to its own column data', () => withTable({
    columns: [
      { field: 'status', title: 'S1', sortable: true },
      { field: 'status', title: 'S2', sortable: false }
    ]
  }, $table => {
    const $ths = $table.find('thead th[data-field="status"]')

    expect($ths.eq(0).data('fieldIndex')).toBe(0)
    expect($ths.eq(0).data('sortable')).toBe(true)
    expect($ths.eq(1).data('fieldIndex')).toBe(1)
    expect($ths.eq(1).data('sortable')).toBe(false)
  }))
})
