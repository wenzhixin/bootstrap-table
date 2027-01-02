/**
 * Bootstrap Table Bangla (Bangladesh) translation
 * Author: web-expert93
 */

$.fn.bootstrapTable.locales['bn-BD'] = $.fn.bootstrapTable.locales['bn'] = {
  formatAddLevel () {
    return 'স্তর যোগ করুন'
  },

  formatAdvancedCloseButton () {
    return 'বন্ধ করুন'
  },

  formatAdvancedSearch () {
    return 'উন্নত অনুসন্ধান'
  },

  formatAllRows () {
    return 'সব'
  },

  formatAutoRefresh () {
    return 'নিজে থেকে রিফ্রেশ'
  },

  formatCancel () {
    return 'বাতিল'
  },

  formatClearSearch () {
    return 'অনুসন্ধান মুছুন'
  },

  formatColumn () {
    return 'কলাম'
  },

  formatColumns () {
    return 'কলামগুলো'
  },

  formatColumnsToggleAll () {
    return 'সব দেখান বা লুকান'
  },

  formatCopyRows () {
    return 'সারিগুলো কপি করুন'
  },

  formatDeleteLevel () {
    return 'স্তর মুছুন'
  },

  formatDetailPagination (totalRows) {
    return `${totalRows}টি সারি দেখানো হচ্ছে`
  },

  formatDuplicateAlertDescription () {
    return 'একই কলাম একাধিকবার থাকলে তা সরান বা বদলান।'
  },

  formatDuplicateAlertTitle () {
    return 'একই কলাম একাধিকবার আছে!'
  },

  formatExport () {
    return 'ডেটা এক্সপোর্ট করুন'
  },

  formatFilterControlSwitch () {
    return 'নিয়ন্ত্রণ লুকান/দেখান'
  },

  formatFilterControlSwitchHide () {
    return 'নিয়ন্ত্রণ লুকান'
  },

  formatFilterControlSwitchShow () {
    return 'নিয়ন্ত্রণ দেখান'
  },

  formatFullscreen () {
    return 'পূর্ণ পর্দা'
  },

  formatJumpTo () {
    return 'যান'
  },

  formatLoadingMessage () {
    return 'লোড হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন'
  },

  formatMultipleSort () {
    return 'একাধিক কলামে সাজান'
  },

  formatNoMatches () {
    return 'মিলে যায় এমন কিছু পাওয়া যায়নি'
  },

  formatOrder () {
    return 'ক্রম'
  },

  formatPaginationSwitch () {
    return 'পৃষ্ঠা নম্বর লুকান/দেখান'
  },

  formatPaginationSwitchDown () {
    return 'পৃষ্ঠা নম্বর দেখান'
  },

  formatPaginationSwitchUp () {
    return 'পৃষ্ঠা নম্বর লুকান'
  },

  formatPrint () {
    return 'প্রিন্ট'
  },

  formatRecordsPerPage (pageNumber) {
    return `প্রতি পৃষ্ঠায় ${pageNumber}টি সারি`
  },

  formatRefresh () {
    return 'রিফ্রেশ'
  },

  formatSRPaginationNextText () {
    return 'পরের পৃষ্ঠা'
  },

  formatSRPaginationPageText (page) {
    return `${page} নম্বর পৃষ্ঠায় যান`
  },

  formatSRPaginationPreText () {
    return 'আগের পৃষ্ঠা'
  },

  formatSearch () {
    return 'অনুসন্ধান'
  },

  formatShowingRows (pageFrom, pageTo, totalRows, totalNotFiltered) {
    if (totalNotFiltered !== undefined && totalNotFiltered > 0 && totalNotFiltered > totalRows) {
      return `${totalRows}টি সারির মধ্যে ${pageFrom} থেকে ${pageTo} দেখানো হচ্ছে (মোট ${totalNotFiltered}টি সারি থেকে বাছাই করা)`
    }

    return `${totalRows}টি সারির মধ্যে ${pageFrom} থেকে ${pageTo} দেখানো হচ্ছে`
  },

  formatSort () {
    return 'সাজান'
  },

  formatSortBy () {
    return 'সাজানোর ভিত্তি'
  },

  formatSortOrders () {
    return {
      asc: 'ঊর্ধ্বক্রম',
      desc: 'অধঃক্রম'
    }
  },

  formatThenBy () {
    return 'এরপর ভিত্তি'
  },

  formatToggleCustomViewOff () {
    return 'কাস্টম ভিউ লুকান'
  },

  formatToggleCustomViewOn () {
    return 'কাস্টম ভিউ দেখান'
  },

  formatToggleOff () {
    return 'কার্ড ভিউ লুকান'
  },

  formatToggleOn () {
    return 'কার্ড ভিউ দেখান'
  }
}

Object.assign($.fn.bootstrapTable.defaults, $.fn.bootstrapTable.locales['bn-BD'])
