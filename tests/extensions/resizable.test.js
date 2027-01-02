import { afterEach, describe, expect, it, vi } from 'vitest'

describe('resizable events', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it.each([false, true])('preserves other table listeners with resizable: %s', async resizable => {
    const { default: $ } = await import('jquery')

    globalThis.$ = globalThis.jQuery = $
    await import('../../src/bootstrap-table.js')
    await import('../../src/extensions/resizable/bootstrap-table-resizable.js')

    const $table = $('<table></table>').appendTo(document.body)
    const onPageChange = vi.fn()
    const onColumnSwitch = vi.fn()

    $table.bootstrapTable({
      resizable,
      pagination: true,
      pageSize: 1,
      showColumns: true,
      columns: [{ field: 'id' }, { field: 'name' }],
      data: [{ id: 1, name: 'A' }, { id: 2, name: 'B' }]
    })
    $table.on('page-change.bs.table', onPageChange)
    $table.on('column-switch.bs.table', onColumnSwitch)

    $table.bootstrapTable('selectPage', 2)
    $table.bootstrapTable('selectPage', 1)
    $table.data('bootstrap.table').$toolbar.find('input[data-field="name"]').trigger('click')
    expect.soft(onPageChange).toHaveBeenCalledTimes(2)
    expect(onColumnSwitch).toHaveBeenCalledTimes(1)
  })

  it('reinitializes the plugin once per event after repeated body rebuilds', async () => {
    const { default: $ } = await import('jquery')

    globalThis.$ = globalThis.jQuery = $
    await import('../../src/bootstrap-table.js')
    await import('../../src/extensions/resizable/bootstrap-table-resizable.js')

    const $table = $('<table></table>').appendTo(document.body)

    $table.bootstrapTable({ resizable: true, columns: [{ field: 'id' }] })

    const table = $table.data('bootstrap.table')
    const resize = vi.fn()

    // happy-dom does not calculate visibility. Stub only this instance.
    vi.spyOn(table.$el, 'is').mockImplementation(selector => selector === ':visible')
    table.$el.resizableColumns = resize
    table.initBody()
    table.initBody()

    for (const event of ['page-change.bs.table', 'column-switch.bs.table']) {
      resize.mockClear()
      $table.trigger(event)
      expect(resize).toHaveBeenCalledTimes(1)
    }
  })
})
