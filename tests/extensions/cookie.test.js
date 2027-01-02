import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

async function loadFilterControlAndCookie () {
  if (!globalThis.$) {
    const { default: jq } = await import('jquery')

    globalThis.$ = jq
    globalThis.jQuery = jq
  }
  await import('../../src/bootstrap-table.js')
  await import('../../src/extensions/filter-control/bootstrap-table-filter-control.js')
  await import('../../src/extensions/cookie/bootstrap-table-cookie.js')

  const $ = globalThis.jQuery || globalThis.$

  expect($?.BootstrapTable).toBeTruthy()
  return $
}

function clearStorageAndCookies (tableIds) {
  const cookieNames = [
    'bs.table.filterControl',
    'bs.table.searchText',
    'bs.table.pageNumber',
    'bs.table.pageList',
    'bs.table.sortName',
    'bs.table.sortOrder',
    'bs.table.sortPriority',
    'bs.table.hiddenColumns',
    'bs.table.columns',
    'bs.table.cardView',
    'bs.table.customView',
    'bs.table.reorderColumns',
    'bs.table.filterBy'
  ]

  for (const id of tableIds) {
    for (const name of cookieNames) {
      document.cookie = `${id}.${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT`
    }
  }
  localStorage.clear()
  sessionStorage.clear()
}

const SAMPLE_ROWS = [
  { id: 0, name: 'Item 0', price: '$0' },
  { id: 1, name: 'Item 1', price: '$1' },
  { id: 2, name: 'Item 2', price: '$2' },
  { id: 3, name: 'Other 3', price: '$1' }
]

describe('cookie + filter-control clearFilterControl with filterDefault (#6763)', () => {
  const usedTableIds = []

  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('Option', function (text, value, _default, selected) {
      const option = document.createElement('option')

      option.textContent = text
      option.value = value
      option._preSelected = !!selected
      return option
    })
    vi.spyOn(HTMLSelectElement.prototype, 'add').mockImplementation(function (option, before) {
      this.insertBefore(option, before ?? null)
      if (option && option._preSelected) {
        option.selected = true
      }
    })
  })

  afterEach(() => {
    clearStorageAndCookies(usedTableIds)
    usedTableIds.length = 0
    document.body.innerHTML = ''
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  function mountTable ($, tableId, extraOptions = {}) {
    usedTableIds.push(tableId)
    document.body.innerHTML = `<table id="${tableId}"></table>`
    const $table = $(`#${tableId}`)

    $table.bootstrapTable({
      filterControl: true,
      showSearchClearButton: true,
      searchTimeOut: 500,
      cookie: true,
      cookieIdTable: tableId,
      columns: [
        { field: 'id', title: 'ID', filterControl: 'input' },
        { field: 'name', title: 'Name', filterControl: 'input' },
        { field: 'price', title: 'Price', filterControl: 'select', filterDefault: '$1' }
      ],
      data: SAMPLE_ROWS,
      ...extraOptions
    })

    return $table
  }

  function getControls ($table) {
    const $container = $table.closest('.bootstrap-table')
    const opts = $table.bootstrapTable('getOptions')
    const $header = opts.height ? $container.find('.fixed-table-header') : $container.find('thead')

    return {
      $id: $header.find('.bootstrap-table-filter-control-id'),
      $name: $header.find('.bootstrap-table-filter-control-name'),
      $price: $header.find('.bootstrap-table-filter-control-price'),
      $clear: $container.find('button[name="clearSearch"]')
    }
  }

  it.each(['cookieStorage', 'localStorage', 'sessionStorage'])(
    'clears persisted filterControl state in %s on a single clear click and does not restore cleared filters on reload',
    async cookieStorage => {
      const $ = await loadFilterControlAndCookie()
      const tableId = `bt6763-${cookieStorage}`
      let $table = mountTable($, tableId, { cookieStorage })

      // Allow initial select population and initial default filter search
      vi.advanceTimersByTime(600)

      expect($table.bootstrapTable('getData').map(r => r.id)).toEqual([1, 3])
      expect(getControls($table).$price.val()).toBe('$1')

      // Change price to $0, then filter name to "Item"
      let controls = getControls($table)

      controls.$price.focus().val('$0').trigger('change')
      vi.advanceTimersByTime(550)
      controls.$name.focus().val('Item').trigger('keyup')
      vi.advanceTimersByTime(550)

      expect($table.bootstrapTable('getData').map(r => r.id)).toEqual([0])
      expect(JSON.parse($table.bootstrapTable('getCookies').filterControl)).toEqual(
        expect.arrayContaining([
          { field: 'price', text: '$0' },
          { field: 'name', text: 'Item' }
        ])
      )

      // Click clear ONCE
      controls.$clear.trigger('click')
      vi.advanceTimersByTime(600)

      controls = getControls($table)
      expect($table.bootstrapTable('getData').map(r => r.id)).toEqual([0, 1, 2, 3])
      expect(controls.$name.val()).toBe('')
      expect(controls.$price.val()).toBe('')
      expect($table.bootstrapTable('getCookies').filterControl).toBeNull()

      // Simulate reload with columns that do not have filterDefault:
      // cleared user filters must stay cleared rather than being resurrected from storage.
      $table.bootstrapTable('destroy')
      $table = mountTable($, tableId, {
        cookieStorage,
        columns: [
          { field: 'id', title: 'ID', filterControl: 'input' },
          { field: 'name', title: 'Name', filterControl: 'input' },
          { field: 'price', title: 'Price', filterControl: 'select' }
        ]
      })
      vi.advanceTimersByTime(600)

      controls = getControls($table)
      expect($table.bootstrapTable('getData').map(r => r.id)).toEqual([0, 1, 2, 3])
      expect(controls.$name.val()).toBe('')
      expect(controls.$price.val()).toBe('')

      $table.bootstrapTable('destroy')
    }
  )

  it('keeps filterDefault cleared in both UI and server queries across repeated clears regardless of which control was focused last', async () => {
    const $ = await loadFilterControlAndCookie()

    for (const focusLast of ['name', 'price']) {
      const tableId = `bt6763-server-${focusLast}`
      const serverFilters = []
      const $table = mountTable($, tableId, {
        data: undefined,
        pagination: true,
        sidePagination: 'server',
        ajax: params => {
          const filter = params.data && params.data.filter ? JSON.parse(params.data.filter) : {}

          serverFilters.push(filter)
          const rows = SAMPLE_ROWS.filter(row =>
            Object.entries(filter).every(([k, v]) =>
              String(row[k]).toLowerCase().includes(String(v).toLowerCase())
            )
          )

          params.success({ total: rows.length, rows })
        }
      })

      vi.advanceTimersByTime(600)

      // Initial server load applies filterDefault
      expect($table.bootstrapTable('getData').map(r => r.id)).toEqual([1, 3])
      expect(getControls($table).$price.val()).toBe('$1')

      let controls = getControls($table)

      controls.$price.focus().val('$1').trigger('change')
      vi.advanceTimersByTime(550)

      if (focusLast === 'name') {
        controls = getControls($table)
        controls.$name.focus().val('Item').trigger('keyup')
        vi.advanceTimersByTime(550)
        expect($table.bootstrapTable('getData').map(r => r.id)).toEqual([1])
      }

      // First clear click
      getControls($table).$clear.trigger('click')
      vi.advanceTimersByTime(600)

      controls = getControls($table)
      expect(controls.$name.val()).toBe('')
      expect(controls.$price.val()).toBe('')
      expect($table.bootstrapTable('getData').map(r => r.id)).toEqual([0, 1, 2, 3])
      expect($table.data('bootstrap.table').filterColumnsPartial).toEqual({})
      expect($table.bootstrapTable('getCookies').filterControl).toBeNull()

      // Second clear click must not re-apply filterDefault in the background
      controls.$clear.trigger('click')
      vi.advanceTimersByTime(600)

      controls = getControls($table)
      expect(controls.$name.val()).toBe('')
      expect(controls.$price.val()).toBe('')
      expect($table.bootstrapTable('getData').map(r => r.id)).toEqual([0, 1, 2, 3])
      expect($table.data('bootstrap.table').filterColumnsPartial).toEqual({})
      expect($table.bootstrapTable('getCookies').filterControl).toBeNull()
      expect(serverFilters[serverFilters.length - 1]).toEqual({})

      $table.bootstrapTable('destroy')
    }
  })

  it('clears initial filterDefault on server-side pagination even when clear is clicked before any user edit', async () => {
    const $ = await loadFilterControlAndCookie()
    const tableId = 'bt6763-server-initial-clear'
    const $table = mountTable($, tableId, {
      data: undefined,
      pagination: true,
      sidePagination: 'server',
      ajax: params => {
        const filter = params.data && params.data.filter ? JSON.parse(params.data.filter) : {}
        const rows = SAMPLE_ROWS.filter(row =>
          Object.entries(filter).every(([k, v]) =>
            String(row[k]).toLowerCase().includes(String(v).toLowerCase())
          )
        )

        params.success({ total: rows.length, rows })
      }
    })

    vi.advanceTimersByTime(600)
    expect($table.bootstrapTable('getData').map(r => r.id)).toEqual([1, 3])
    expect(getControls($table).$price.val()).toBe('$1')

    getControls($table).$clear.trigger('click')
    vi.advanceTimersByTime(600)

    const controls = getControls($table)

    expect(controls.$price.val()).toBe('')
    expect($table.bootstrapTable('getData').map(r => r.id)).toEqual([0, 1, 2, 3])
    expect($table.data('bootstrap.table').filterColumnsPartial).toEqual({})
    expect($table.bootstrapTable('getCookies').filterControl).toBeNull()

    $table.bootstrapTable('destroy')
  })

  it('keeps unfocused filterDefault controls cleared after fixed-height header reset', async () => {
    const $ = await loadFilterControlAndCookie()
    const tableId = 'bt6763-height'
    const $table = mountTable($, tableId, { height: 300 })

    vi.advanceTimersByTime(600)

    let controls = getControls($table)

    controls.$price.focus().val('$0').trigger('change')
    vi.advanceTimersByTime(550)
    controls.$name.focus().val('Item').trigger('keyup')
    vi.advanceTimersByTime(550)

    expect($table.bootstrapTable('getData').map(r => r.id)).toEqual([0])

    controls.$clear.trigger('click')
    vi.advanceTimersByTime(600)

    controls = getControls($table)
    expect(controls.$name.val()).toBe('')
    expect(controls.$price.val()).toBe('')
    expect($table.bootstrapTable('getData').map(r => r.id)).toEqual([0, 1, 2, 3])
    expect($table.bootstrapTable('getCookies').filterControl).toBeNull()

    $table.bootstrapTable('destroy')
  })

  it('preserves remaining column filters in the cookie when clearing only one field, and saves new filters typed after clear', async () => {
    const $ = await loadFilterControlAndCookie()
    const tableId = 'bt6763-partial-and-refilter'
    const $table = mountTable($, tableId)

    vi.advanceTimersByTime(600)

    let controls = getControls($table)

    controls.$price.focus().val('$0').trigger('change')
    vi.advanceTimersByTime(550)
    controls.$name.focus().val('Item').trigger('keyup')
    vi.advanceTimersByTime(550)

    // Manually clear only "name" while keeping "price"
    controls.$name.focus().val('').trigger('keyup')
    vi.advanceTimersByTime(550)

    expect(JSON.parse($table.bootstrapTable('getCookies').filterControl)).toEqual([
      { field: 'price', text: '$0' }
    ])
    expect($table.bootstrapTable('getData').map(r => r.id)).toEqual([0])

    // Click clear all, then type a brand-new filter before searchTimeOut finishes
    controls.$clear.trigger('click')
    vi.advanceTimersByTime(100)
    controls = getControls($table)
    controls.$name.focus().val('Other').trigger('keyup')
    vi.advanceTimersByTime(600)

    expect($table.bootstrapTable('getData').map(r => r.id)).toEqual([3])
    expect(JSON.parse($table.bootstrapTable('getCookies').filterControl)).toEqual([
      { field: 'name', text: 'Other' }
    ])

    $table.bootstrapTable('destroy')
  })
})
