/**
 * Tests for the group-by-v2 extension sort handling inside `initBody`.
 *
 * `initBody` triggers `initSort` to build the groups when the core sort was
 * skipped (server side pagination, #5870). It must only do so when grouping is
 * enabled (#8629): with grouping disabled the core relies on the sort being
 * skipped to keep the order returned by the server, and extensions such as
 * multiple-sort flag their own sort through `enableCustomSort`.
 *
 * The groups are asserted through `tableGroups` and the `data-parent-index`
 * attribute of the rows, because the group header rows are not inserted under
 * happy-dom (jQuery does not resolve the `:first` selector used there).
 */
import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadGroupBy () {
  if (!globalThis.$) {
    const { default: jq } = await import('jquery')

    globalThis.$ = jq
    globalThis.jQuery = jq
  }
  await import('../../src/bootstrap-table.js')
  await import('../../src/extensions/group-by-v2/bootstrap-table-group-by.js')

  const $ = globalThis.jQuery || globalThis.$

  expect($?.BootstrapTable).toBeTruthy()

  return { $ }
}

const COLUMNS = [{ field: 'id', title: 'ID' }, { field: 'name', title: 'Name', sortable: true }]
const GROUP_COLUMNS = [{ field: 'type', title: 'Type' }, { field: 'name', title: 'Name' }]
// Sorted by the server in natural order, while the client sort compares the
// names as strings and would order them as Item 10, Item 100, Item 9.
const SERVER_ROWS = [{ id: 1, name: 'Item 9' }, { id: 2, name: 'Item 10' }, { id: 3, name: 'Item 100' }]
const SERVER_PAGINATION = { sidePagination: 'server', pagination: true, pageSize: 10 }
const INVALID_FIELDS = [[''], [null], [[]], [['']]]
const VALID_FIELDS = [['type'], [['type']]]
const tables = []

function createTable ($, options) {
  const id = `group-by-test-${tables.length}`

  document.body.insertAdjacentHTML('beforeend', `<table id="${id}"></table>`)
  const $table = $(`#${id}`).bootstrapTable(options)

  tables.push($table)
  return { $table, instance: $table.data('bootstrap.table') }
}

const names = rows => rows.map(row => row.name)
const groupedRows = instance => instance.$body[0].querySelectorAll('tr[data-parent-index]').length

describe('group-by-v2 initSort handling (#8629)', () => {
  afterEach(() => {
    for (const $table of tables.splice(0)) {
      $table.bootstrapTable('destroy')
    }
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  describe('grouping disabled', () => {
    it('keeps the server side sort order on load', async () => {
      const { $ } = await loadGroupBy()
      const { instance } = createTable($, {
        ...SERVER_PAGINATION,
        sortName: 'name',
        sortOrder: 'asc',
        columns: COLUMNS
      })
      const initSort = vi.spyOn(instance, 'initSort')

      instance.load({ total: SERVER_ROWS.length, rows: SERVER_ROWS.map(row => ({ ...row })) })

      expect(names(instance.data)).toEqual(names(SERVER_ROWS))
      expect(initSort).not.toHaveBeenCalled()
    })

    it('does not sort again on page change', async () => {
      const { $ } = await loadGroupBy()
      const { instance } = createTable($, {
        pagination: true,
        pageSize: 1,
        sortName: 'id',
        sortOrder: 'asc',
        columns: COLUMNS,
        data: [{ id: 3, name: 'c' }, { id: 1, name: 'a' }, { id: 2, name: 'b' }]
      })
      const initSort = vi.spyOn(instance, 'initSort')

      instance.nextPage()

      expect(instance.options.pageNumber).toBe(2)
      expect(initSort).not.toHaveBeenCalled()
      expect(instance.enableCustomSort).toBe(false)
      expect(instance.getData().map(row => row.id)).toEqual([1, 2, 3])
    })

    it('keeps the sort of an extension sorting on its own', async () => {
      const { $ } = await loadGroupBy()
      const { instance } = createTable($, {
        columns: COLUMNS,
        data: [{ id: 1, name: 'a' }, { id: 2, name: 'b' }, { id: 3, name: 'c' }]
      })

      // e.g. the multiple-sort extension sorts by itself and flags it for getData
      instance.enableCustomSort = true
      instance.data.sort((a, b) => b.id - a.id)
      instance.initBody()

      expect(instance.enableCustomSort).toBe(true)
      expect(instance.getData().map(row => row.id)).toEqual([3, 2, 1])
    })
  })

  describe('grouping enabled without a valid field', () => {
    it.each(INVALID_FIELDS)('does not sort on load with groupByField %j', async groupByField => {
      const { $ } = await loadGroupBy()
      const { instance } = createTable($, {
        ...SERVER_PAGINATION,
        groupBy: true,
        groupByField,
        columns: GROUP_COLUMNS
      })
      const initSort = vi.spyOn(instance, 'initSort')

      instance.load({ total: 2, rows: [{ type: 'b', name: 'b1' }, { type: 'a', name: 'a1' }] })

      expect(names(instance.data)).toEqual(['b1', 'a1'])
      expect(initSort).not.toHaveBeenCalled()
      expect(groupedRows(instance)).toBe(0)
    })

    it.each(INVALID_FIELDS)('does not group with groupByField %j', async groupByField => {
      const { $ } = await loadGroupBy()
      const { instance } = createTable($, {
        groupBy: true,
        groupByField,
        columns: GROUP_COLUMNS,
        data: [{ type: 'a', name: 'a1' }, { type: 'b', name: 'b1' }]
      })
      const initSort = vi.spyOn(instance, 'initSort')

      instance.initBody()

      expect(initSort).not.toHaveBeenCalled()
      expect(instance.enableCustomSort).toBe(false)
      expect(instance.tableGroups).toEqual([])
      expect(groupedRows(instance)).toBe(0)
    })
  })

  describe('grouping enabled with server side pagination (#5870)', () => {
    it.each(VALID_FIELDS)('builds the groups with groupByField %j', async groupByField => {
      const { $ } = await loadGroupBy()
      const { instance } = createTable($, {
        ...SERVER_PAGINATION,
        groupBy: true,
        groupByField,
        columns: GROUP_COLUMNS
      })
      const initSort = vi.spyOn(instance, 'initSort')

      instance.load({
        total: 4,
        rows: [{ type: 'b', name: 'b1' }, { type: 'a', name: 'a1' }, { type: 'a', name: 'a2' }, { type: 'b', name: 'b2' }]
      })

      expect(initSort).toHaveBeenCalledTimes(1)
      expect(instance.enableCustomSort).toBe(true)
      expect(instance.tableGroups.map(group => group.name)).toEqual(['a', 'b'])
      expect(names(instance.data)).toEqual(['a1', 'a2', 'b1', 'b2'])
      expect(groupedRows(instance)).toBe(4)
    })
  })
})
