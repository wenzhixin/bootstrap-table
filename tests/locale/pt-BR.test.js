import { afterEach, beforeAll, describe, expect, it } from 'vitest'

let $

beforeAll(async () => {
  if (!globalThis.$) {
    const { default: jq } = await import('jquery')

    globalThis.$ = jq
    globalThis.jQuery = jq
  }
  $ = globalThis.$
  await import('../../src/bootstrap-table.js')
  await import('../../src/extensions/custom-view/bootstrap-table-custom-view.js')
  await import('../../src/locale/bootstrap-table-pt-BR.js')
})

afterEach(() => {
  $('#table').bootstrapTable('destroy')
  document.body.innerHTML = ''
})

function createTable (options) {
  document.body.innerHTML = '<table id="table"></table>'

  return $('#table').bootstrapTable({
    locale: 'pt-BR',
    columns: [{ field: 'name', title: 'Nome' }],
    data: [{ name: 'Ana' }, { name: 'Bruno' }, { name: 'Carla' }],
    ...options
  })
}

describe('pt-BR locale', () => {
  it('uses the plural for the unfiltered total when one row matches', () => {
    const $table = createTable({ pagination: true, search: true, showExtendedPagination: true })

    $table.bootstrapTable('resetSearch', 'Ana')

    expect($('.pagination-info').text().trim())
      .toBe('Exibindo 1 até 1 de 1 linha (filtrado de um total de 3 linhas)')
  })

  it('uses the singular when the unfiltered total is one row', () => {
    const { formatShowingRows } = $.fn.bootstrapTable.locales['pt-BR']

    expect(formatShowingRows(0, 0, 0, 1))
      .toBe('Exibindo 0 até 0 de 0 linha (filtrado de um total de 1 linha)')
  })

  it('translates the card view button', () => {
    const $table = createTable({ showToggle: true, showButtonText: true })
    const text = () => $('button[name="toggle"]').text().trim()

    expect(text()).toBe('Mostrar visualização de cartão')
    $table.bootstrapTable('toggleView')
    expect(text()).toBe('Ocultar visualização de cartão')
  })

  it('translates the custom view button', () => {
    const $table = createTable({
      customView: () => '<div></div>',
      showCustomView: true,
      showButtonText: true
    })
    const text = () => $('button[name="customView"]').text().trim()

    expect(text()).toBe('Mostrar visualização personalizada')
    $table.bootstrapTable('toggleCustomView')
    expect(text()).toBe('Ocultar visualização personalizada')
  })
})
