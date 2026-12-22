/**
 * Bootstrap Table Turkish translation
 * Author: Emin Şen
 * Author: Sercan Cakir <srcnckr@gmail.com>
 * Update From: Sait KURT <bilgi@ientegre.com> <https://github.com/xDeSwa>
 */

$.fn.bootstrapTable.locales['tr-TR'] = $.fn.bootstrapTable.locales['tr'] = {
  formatAddLevel () {
    return 'Seviye Ekle'
  },

  formatAdvancedCloseButton () {
    return 'Kapat'
  },

  formatAdvancedSearch () {
    return 'Gelişmiş Arama'
  },

  formatAllRows () {
    return 'Tüm Satırlar'
  },

  formatAutoRefresh () {
    return 'Otomatik Yenileme'
  },

  formatCancel () {
    return 'İptal'
  },

  formatClearSearch () {
    return 'Aramayı Temizle'
  },

  formatColumn () {
    return 'Sütun'
  },

  formatColumns () {
    return 'Sütunlar'
  },

  formatColumnsToggleAll () {
    return 'Tümünü Aç/Kapat'
  },

  formatCopyRows () {
    return 'Satırları Kopyala'
  },

  formatDeleteLevel () {
    return 'Seviye Sil'
  },

  formatDetailPagination (totalRows) {
    return `${totalRows} satır gösteriliyor`
  },

  formatDuplicateAlertDescription () {
    return 'Lütfen yinelenen sütunları kaldırın veya değiştirin.'
  },

  formatDuplicateAlertTitle () {
    return 'Yinelenen sütun var!'
  },

  formatExport () {
    return 'Verileri Dışa Aktar'
  },

  formatFilterControlSwitch () {
    return 'Kontrolleri Gizle/Göster'
  },

  formatFilterControlSwitchHide () {
    return 'Kontrolleri Gizle'
  },

  formatFilterControlSwitchShow () {
    return 'Kontrolleri Göster'
  },

  formatFullscreen () {
    return 'Tam Ekran'
  },

  formatJumpTo () {
    return 'Git'
  },

  formatLoadingMessage () {
    return 'Yükleniyor, lütfen bekleyin'
  },

  formatMultipleSort () {
    return 'Çoklu Sıralama'
  },

  formatNoMatches () {
    return 'Eşleşen kayıt bulunamadı.'
  },

  formatOrder () {
    return 'Sıralama Yönü'
  },

  formatPaginationSwitch () {
    return 'Sayfalamayı Gizle/Göster'
  },

  formatPaginationSwitchDown () {
    return 'Sayfalamayı Göster'
  },

  formatPaginationSwitchUp () {
    return 'Sayfalamayı Gizle'
  },

  formatPrint () {
    return 'Yazdır'
  },

  formatRecordsPerPage (pageNumber) {
    return `Sayfa başına ${pageNumber} kayıt.`
  },

  formatRefresh () {
    return 'Yenile'
  },

  formatSRPaginationNextText () {
    return 'sonraki sayfa'
  },

  formatSRPaginationPageText (page) {
    return `sayfa ${page}`
  },

  formatSRPaginationPreText () {
    return 'önceki sayfa'
  },

  formatSearch () {
    return 'Ara'
  },

  formatShowingRows (pageFrom, pageTo, totalRows, totalNotFiltered) {
    if (totalNotFiltered !== undefined && totalNotFiltered > 0 && totalNotFiltered > totalRows) {
      return `${totalRows} kayıttan ${pageFrom}-${pageTo} arası gösteriliyor (toplam ${totalNotFiltered} satır arasından filtrelendi).`
    }

    return `${totalRows} kayıttan ${pageFrom}-${pageTo} arası gösteriliyor.`
  },

  formatSort () {
    return 'Sırala'
  },

  formatSortBy () {
    return 'Sıralama ölçütü'
  },

  formatSortOrders () {
    return {
      asc: 'Artan',
      desc: 'Azalan'
    }
  },

  formatThenBy () {
    return 'Sonraki ölçüt'
  },

  formatToggleCustomViewOff () {
    return 'Özel Görünümü Gizle'
  },

  formatToggleCustomViewOn () {
    return 'Özel Görünümü Göster'
  },

  formatToggleOff () {
    return 'Kart Görünümünü Gizle'
  },

  formatToggleOn () {
    return 'Kart Görünümünü Göster'
  }
}

Object.assign($.fn.bootstrapTable.defaults, $.fn.bootstrapTable.locales['tr-TR'])
