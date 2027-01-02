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
})
