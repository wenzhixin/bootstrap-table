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
  await import('../../src/extensions/multiple-sort/bootstrap-table-multiple-sort.js')
  await import('../../src/extensions/custom-view/bootstrap-table-custom-view.js')
  await import('../../src/locale/bootstrap-table-ko-KR.js')
})

afterEach(() => {
  $('#table').bootstrapTable('destroy')
  document.body.innerHTML = ''
})

function createTable (options) {
  document.body.innerHTML = '<table id="table"></table>'

  return $('#table').bootstrapTable({
    locale: 'ko-KR',
    columns: [
      { field: 'name', title: '이름', sortable: true },
      { field: 'age', title: '나이', sortable: true }
    ],
    data: [{ name: '민지', age: 24 }],
    ...options
  })
}

describe('ko-KR locale', () => {
  it('translates multiple sort levels, orders and the duplicate column warning', () => {
    const $table = createTable({ showMultiSort: true })
    const instance = $table.data('bootstrap.table')
    const { $sortModal } = instance

    expect($sortModal.find('.modal-title').text().trim()).toBe('여러 열 정렬')
    instance.addLevel(1)
    expect($sortModal.find('tbody tr td:first-child').map((_, td) => td.textContent).get())
      .toEqual(['정렬 기준', '다음 기준'])
    expect($sortModal.find('.multi-sort-order').first().find('option').map((_, option) => option.textContent).get())
      .toEqual(['오름차순', '내림차순'])

    $sortModal.find('.multi-sort-name').val('name')
    $sortModal.find('.multi-sort-order-button')[0].click()
    expect($sortModal.find('[role="alert"]').text())
      .toBe('같은 열을 선택했습니다. 다른 열을 고르거나 기준을 삭제하세요.')
  })

  it('translates the custom view button in both states', () => {
    const $table = createTable({
      customView: () => '<div></div>',
      showCustomView: true,
      showButtonText: true
    })
    const text = () => $('button[name="customView"]').text().trim()

    expect(text()).toBe('사용자 지정 보기 표시')
    $table.bootstrapTable('toggleCustomView')
    expect(text()).toBe('사용자 지정 보기 숨기기')
  })
})
