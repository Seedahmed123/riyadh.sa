/** @format */

var localResources = {
  ar: {
    PortalName: 'الهيئة الملكية لمدينة الرياض',
    LogoTitle: 'الهيئة الملكية لمدينة الرياض',
    Details: 'التفاصيل',
    Next: 'التالي',
    Prev: 'السابق',
    More: 'المزيد',
    All: 'الكل',
    MainMenu: 'القائمة الرئيسية',
    Yes: 'نعم',
    No: 'لا',
    Search: 'بحث',
    EmptyKeyword: 'برجاء إدخال كلمات البحث',
    AdvancedSearch: 'بحث متقدم',
    LangTitle: 'English',
    Watch: 'مشاهدة',
    Download: 'تحميل',
    Rights:
      'جميع الحقوق محفوظة - الهيئة الملكية لمدينة الرياض- المملكة العربية السعودية © ' +
      new Date().getFullYear(),
    ViewAll: 'استعراض الكل ',
    ViewAllInitiative: 'استعراض كافة المبادرات',
    ClickForDetails: 'اضغط للتفاصيل',
    Welcome: 'مرحبا',
    addToFavourite: 'لإضافة الصفحة إلى المفضلة اضغط على (Ctrl + D)',
    NoDataContainer: "<div class='empty_arch'><span>لا يوجد بيانــات</span></div>",
    NoDataForSearch:
      "<div class='empty_arch'><span>لا يوجد بيانات مطابقة لهذا البحث ...</span></div>",
    ReadMore: 'اعرف المزيد',
    ShowMore: 'عرض المزيد',
    HideMore: 'إخفاء المزيد',
    News: 'الأخبار',
    Announcements: 'الإعلانات',
    Regulations: 'اللوائح',
    Events: 'الفعاليــات',
    Voting: 'استطلاع الرأي',
    PortalNew: 'جديد البوابة',
    Tweets: 'تغريداتنا على تويتر',
    Today: 'اليوم ',
    FAQSearch: 'بحث في الاسئلة المتكررة',
    CategoryName: 'اسم التصنيف',
    SearchKeyword: 'كلمة البحث',
    PublicationSearch: 'بحث في ',
    NewsCategory: 'تصنيف الخبر',
    NewsSource: 'مصدر الخبر',
    NewsDate: 'التاريخ',
    OK: 'موافق',
    Close: 'إغــلاق',
    Bio: 'السيرة الذاتية',
  },
  enlish: {
    PortalName: 'Royal Comission for Riyadh City',
    LogoTitle: 'Royal Comission for Riyadh City',
    Details: 'Details',
    Next: 'Next',
    Prev: 'Previous',
    More: 'more',
    All: 'All',
    MainMenu: 'Main Menu',
    Yes: 'Yes',
    No: 'No',
    Search: 'Search',
    EmptyKeyword: 'Please type the search keywords',
    AdvancedSearch: 'Advanced Search',
    LangTitle: 'عربي',
    Watch: 'View',
    Download: 'Download',
    Rights:
      'All rights reserved - Royal Comission for Riyadh City - Kingdom of Saudi Arabia © ' +
      new Date().getFullYear(),
    ViewAll: 'View all ',
    ViewAllInitiative: 'View all initiative',
    ClickForDetails: 'click for details',
    Welcome: 'Welcome',
    addToFavourite: 'To add the page to favourites, press (Ctrl + D)',
    NoDataContainer: "<div class='empty_arch'><span>No data found</span></div>",
    NoDataForSearch: "<div class='empty_arch'><span>No data matched this search ...</span></div>",
    ReadMore: 'Read more',
    ShowMore: 'Show More',
    HideMore: 'Hide More',
    News: 'News',
    Announcements: 'Announcements',
    Regulations: 'Regulations',
    Events: 'Events',
    Voting: 'Voting',
    PortalNew: 'Portal New',
    Tweets: 'Tweets',
    Today: 'Today ',
    FAQSearch: 'FAQ Search',
    CategoryName: 'Category Name',
    SearchKeyword: 'Search Keyword',
    PublicationSearch: 'Search in ',
    NewsCategory: 'News Category',
    NewsSource: 'News Source',
    NewsDate: 'Date',
    OK: 'OK',
    Close: 'Close',
    Bio: 'Curriculum Vitae',
  },
};

var $util = function () {};

$util.currentLang = document.location.href.toLowerCase().indexOf('/english/') > 0 ? 'en' : 'ar';
$util.LangUrl = document.location.href.toLowerCase().indexOf('/english/') > 0 ? '/english/' : '/';
$util.RelativeUrl =
  document.location.href.toLowerCase().indexOf('/english/') > 0 ? '/english' : '/';
$util.SwitchLangUrl =
  document.location.href.toLowerCase().indexOf('/english/') > 0 ? '/' : '/english';
$util.IsRTL = document.location.href.toLowerCase().indexOf('/english/') > 0 ? false : true;

$util.truncateString = function truncate(string, count) {
  if (string == undefined || string == null) return '';
  if (string.length > count)
    return string.substring(0, string.substring(0, count).lastIndexOf(' ')) + '..';
  else return string;
};

// get the url from URL Fields which their value format is [URL], [Description]
$util.getUrlFromSPUrlField = function (url) {
  url = url ? $.trim(url.split(',')[0]) : url;
  return url;
};

$util.getSPCurrentSiteUrl = function () {
  var href = document.location.href.toLocaleLowerCase();
  return href
    .substring(href.indexOf('/' + $util.currentLang), href.lastIndexOf('/'))
    .replace('Pages', '')
    .replace('pages', '');
};

$util.getLocalString = function (key) {
  return localResources[$util.currentLang][key];
};

$util.getParameterByName = function (name) {
  name = name.replace(/[\[]/, '\\[').replace(/[\]]/, '\\]');
  var regex = new RegExp('[\\?&]' + name + '=([^&#]*)'),
    results = regex.exec(location.search);
  return results === null ? '' : decodeURIComponent(results[1].replace(/\+/g, ' '));
};

$util.setCookie = function (cname, cvalue, exdays) {
  var d = new Date();
  d.setDate(d.getDate() + exdays);
  var expires = 'expires=' + d.toUTCString();
  document.cookie = cname + '=' + cvalue + ';path=/';
};

$util.getCookie = function (cname) {
  var name = cname + '=';
  var decodedCookie = decodeURIComponent(document.cookie);
  var ca = decodedCookie.split(';');
  for (var i = 0; i < ca.length; i++) {
    var c = ca[i];
    while (c.charAt(0) == ' ') {
      c = c.substring(1);
    }
    if (c.indexOf(name) == 0) {
      return c.substring(name.length, c.length);
    }
  }
  return '';
};

/**************************/
HijriMonthsNames = {
  ar: {
    1: 'المحرم',
    2: 'صفر',
    3: 'ربيع الأول',
    4: 'ربيع الآخر',
    5: 'جمادى الأولى',
    6: 'جمادى الآخرة',
    7: 'رجب',
    8: 'شعبان',
    9: 'رمضان',
    10: 'شوال',
    11: 'ذو القعدة',
    12: 'ذو الحجة',
  },
  en: {
    1: 'Muharram',
    2: 'Safar',
    3: 'Rabi al-Awwal',
    4: 'Rabi al-Thani',
    5: 'Jumada al-Ula',
    6: 'Jumada al-Akhirah',
    7: 'Rajab',
    8: "Sha'ban",
    9: 'Ramadan',
    10: 'Shawwal',
    11: 'Zulqiddah',
    12: 'Zulhijjah',
  },
};

GregorianMonthsNames = {
  ar: {
    1: 'يناير',
    2: 'فبراير',
    3: 'مارس',
    4: 'أبريل',
    5: 'مايو',
    6: 'يونيو',
    7: 'يوليو',
    8: 'أغسطس',
    9: 'سبتمبر',
    10: 'أكتوبر',
    11: 'نوفمبر',
    12: 'ديسمبر',
  },
  en: {
    1: 'January',
    2: 'February',
    3: 'March',
    4: 'April',
    5: 'May',
    6: 'June',
    7: 'July',
    8: 'August',
    9: 'September',
    10: 'October',
    11: 'November',
    12: 'December',
  },
};

$util.getHijriMonthName = function (key) {
  return HijriMonthsNames[$util.currentLang][key];
};

$util.getGregorianMonthsName = function (key) {
  return GregorianMonthsNames[$util.currentLang][key];
};
