/**
 * Bootstrap Table Vietnamese translation
 * Author: Duc N. PHAM <pngduc@gmail.com>
 * Revision: Le Ngo Duc Manh <myt@nnsvn.me> (07/Mar/2024)
 */

$.fn.bootstrapTable.locales['vi-VN'] = $.fn.bootstrapTable.locales['vi'] = {
  formatAddLevel () {
    return 'Thêm cấp'
  },

  formatAdvancedCloseButton () {
    return 'Đóng'
  },

  formatAdvancedSearch () {
    return 'Tìm kiếm nâng cao'
  },

  formatAllRows () {
    return 'Tất cả'
  },

  formatAutoRefresh () {
    return 'Tự động làm mới'
  },

  formatCancel () {
    return 'Hủy'
  },

  formatClearSearch () {
    return 'Xoá tìm kiếm'
  },

  formatColumn () {
    return 'Cột'
  },

  formatColumns () {
    return 'Cột'
  },

  formatColumnsToggleAll () {
    return 'Ẩn/Hiện tất cả'
  },

  formatCopyRows () {
    return 'Sao chép hàng'
  },

  formatDeleteLevel () {
    return 'Xóa cấp'
  },

  formatDetailPagination (totalRows) {
    return `Đang hiện ${totalRows} hàng`
  },

  formatDuplicateAlertDescription () {
    return 'Vui lòng xóa hoặc thay đổi các cột bị trùng.'
  },

  formatDuplicateAlertTitle () {
    return 'Phát hiện cột bị trùng!'
  },

  formatExport () {
    return 'Xuất dữ liệu'
  },

  formatFilterControlSwitch () {
    return 'Ẩn/Hiện điều khiển'
  },

  formatFilterControlSwitchHide () {
    return 'Ẩn điều khiển'
  },

  formatFilterControlSwitchShow () {
    return 'Hiện điều khiển'
  },

  formatFullscreen () {
    return 'Toàn màn hình'
  },

  formatJumpTo () {
    return 'Đến'
  },

  formatLoadingMessage () {
    return 'Đang tải'
  },

  formatMultipleSort () {
    return 'Sắp xếp nhiều cột'
  },

  formatNoMatches () {
    return 'Không có dữ liệu'
  },

  formatOrder () {
    return 'Thứ tự'
  },

  formatPaginationSwitch () {
    return 'Ẩn/Hiện phân trang'
  },

  formatPaginationSwitchDown () {
    return 'Hiện phân trang'
  },

  formatPaginationSwitchUp () {
    return 'Ẩn phân trang'
  },

  formatPrint () {
    return 'In'
  },

  formatRecordsPerPage (pageNumber) {
    return `${pageNumber} bản ghi mỗi trang`
  },

  formatRefresh () {
    return 'Làm mới'
  },

  formatSRPaginationNextText () {
    return 'trang sau'
  },

  formatSRPaginationPageText (page) {
    return `đến trang ${page}`
  },

  formatSRPaginationPreText () {
    return 'trang trước'
  },

  formatSearch () {
    return 'Tìm kiếm'
  },

  formatShowingRows (pageFrom, pageTo, totalRows, totalNotFiltered) {
    if (totalNotFiltered !== undefined && totalNotFiltered > 0 && totalNotFiltered > totalRows) {
      return `Hiển thị từ ${pageFrom} đến ${pageTo} trong tổng số ${totalRows} bản ghi (được lọc từ tổng số ${totalNotFiltered} bản ghi)`
    }

    return `Hiển thị từ ${pageFrom} đến ${pageTo} trong tổng số ${totalRows} bản ghi`
  },

  formatSort () {
    return 'Sắp xếp'
  },

  formatSortBy () {
    return 'Sắp xếp theo'
  },

  formatSortOrders () {
    return {
      asc: 'Tăng dần',
      desc: 'Giảm dần'
    }
  },

  formatThenBy () {
    return 'Sau đó theo'
  },

  formatToggleCustomViewOff () {
    return 'Ẩn chế độ xem tùy chỉnh'
  },

  formatToggleCustomViewOn () {
    return 'Hiện chế độ xem tùy chỉnh'
  },

  formatToggleOff () {
    return 'Ẩn các thẻ'
  },

  formatToggleOn () {
    return 'Hiển thị các thẻ'
  }
}

Object.assign($.fn.bootstrapTable.defaults, $.fn.bootstrapTable.locales['vi-VN'])
