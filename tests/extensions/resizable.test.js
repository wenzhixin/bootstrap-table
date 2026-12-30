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
})
