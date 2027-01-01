/**
 * Bootstrap Table Korean translation
 * Author: Yi Tae-Hyeong (jsonobject@gmail.com)
 * Revision: Abel Yeom (abel.yeom@gmail.com)
 */

$.fn.bootstrapTable.locales['ko-KR'] = $.fn.bootstrapTable.locales['ko'] = {
  formatAddLevel () {
    return '기준 추가'
  },

  formatAdvancedCloseButton () {
    return '닫기'
  },

  formatAdvancedSearch () {
    return '심화 검색'
  },

  formatAllRows () {
    return '전체'
  },

  formatAutoRefresh () {
    return '자동 갱신'
  },

  formatCancel () {
    return '취소'
  },

  formatClearSearch () {
    return '검색 초기화'
  },

  formatColumn () {
    return '열'
  },

  formatColumns () {
    return '컬럼 필터링'
  },

  formatColumnsToggleAll () {
    return '전체 토글'
  },

  formatCopyRows () {
    return '행 복사'
  },

  formatDeleteLevel () {
    return '기준 삭제'
  },

  formatDetailPagination (totalRows) {
    return `${totalRows} 행들 표시 중`
  },

  formatDuplicateAlertDescription () {
    return '다른 열을 고르거나 기준을 삭제하세요.'
  },

  formatDuplicateAlertTitle () {
    return '같은 열을 선택했습니다.'
  },

  formatExport () {
    return '데이터 추출'
  },

  formatFilterControlSwitch () {
    return '컨트롤 보기/숨기기'
  },

  formatFilterControlSwitchHide () {
    return '컨트롤 숨기기'
  },

  formatFilterControlSwitchShow () {
    return '컨트롤 보기'
  },

  formatFullscreen () {
    return '전체 화면'
  },

  formatJumpTo () {
    return '이동'
  },

  formatLoadingMessage () {
    return '데이터를 불러오는 중입니다'
  },

  formatMultipleSort () {
    return '여러 열 정렬'
  },

  formatNoMatches () {
    return '조회된 데이터가 없습니다.'
  },

  formatOrder () {
    return '순서'
  },

  formatPaginationSwitch () {
    return '페이지 넘버 보기/숨기기'
  },

  formatPaginationSwitchDown () {
    return '페이지 넘버 보기'
  },

  formatPaginationSwitchUp () {
    return '페이지 넘버 숨기기'
  },

  formatPrint () {
    return '프린트'
  },

  formatRecordsPerPage (pageNumber) {
    return `페이지 당 ${pageNumber}개 데이터 출력`
  },

  formatRefresh () {
    return '새로 고침'
  },

  formatSRPaginationNextText () {
    return '다음 페이지'
  },

  formatSRPaginationPageText (page) {
    return `${page} 페이지로 이동`
  },

  formatSRPaginationPreText () {
    return '이전 페이지'
  },

  formatSearch () {
    return '검색'
  },

  formatShowingRows (pageFrom, pageTo, totalRows, totalNotFiltered) {
    if (totalNotFiltered !== undefined && totalNotFiltered > 0 && totalNotFiltered > totalRows) {
      return `전체 ${totalRows}개 중 ${pageFrom}~${pageTo}번째 데이터 출력, (전체 ${totalNotFiltered} 행에서 필터됨)`
    }

    return `전체 ${totalRows}개 중 ${pageFrom}~${pageTo}번째 데이터 출력,`
  },

  formatSort () {
    return '정렬'
  },

  formatSortBy () {
    return '정렬 기준'
  },

  formatSortOrders () {
    return {
      asc: '오름차순',
      desc: '내림차순'
    }
  },

  formatThenBy () {
    return '다음 기준'
  },

  formatToggleCustomViewOff () {
    return '사용자 지정 보기 숨기기'
  },

  formatToggleCustomViewOn () {
    return '사용자 지정 보기 표시'
  },

  formatToggleOff () {
    return '카드뷰 숨기기'
  },

  formatToggleOn () {
    return '카드뷰 보기'
  }
}

Object.assign($.fn.bootstrapTable.defaults, $.fn.bootstrapTable.locales['ko-KR'])
