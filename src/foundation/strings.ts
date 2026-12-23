import type { Noun } from "./format";

const en = {
  search: "Search", close: "Close", cancel: "Cancel", clear: "Clear", clearFilters: "Clear filters", apply: "Apply", loading: "Loading", tryAgain: "Try again", nothing: "Nothing here yet", noMatch: "No row matches", undo: "Undo", more: "More", all: "Choose all", none: "None",
  selected: (n: number) => `${n} chosen`, rowsOf: (a: number, b: number, all: string) => `${a} to ${b} of ${all}`, rows: { one: "row", other: "rows" } as Noun,
  previous: "Previous", next: "Next", columns: "Columns", filter: "Filter", sortUp: "Sort up", sortDown: "Sort down", hide: "Hide column", moveStart: "Move to the start", moveEnd: "Move to the end", resize: "Resize", resetTable: "Reset the table",
  views: "Views", saveView: "Save this view", viewName: "Name of the view", deleteView: "Delete the view", selectAll: "Choose all rows", selectRow: "Choose row", details: "Details", copy: "Copy", export: "Export",
  from: "From", to: "To", today: "Today", last7: "Last 7 days", thisMonth: "This month", chooseDate: "Choose a date", previousMonth: "Previous month", nextMonth: "Next month", optional: "optional", required: "This is needed",
  dropFiles: "Drop files here, or", chooseFiles: "choose files", tooBig: "Too large", wrongType: "This type is not accepted", remove: "Remove", add: "Add",
  menu: "Menu", narrow: "Make the menu narrow", wide: "Make the menu wide", notifications: "Notifications", allRead: "Mark all as read", noNotifications: "Nothing new", commands: "Search or run a command", noResults: "Nothing found", path: "Path", main: "Main",
  dataFrom: "Data from", daysOld: (n: number) => (n === 0 ? "today" : n === 1 ? "1 day old" : `${n} days old`), source: "Source", updated: "Updated", howWorkedOut: "How it is worked out", check: "Check this data",
  comma: ", ", short: "short", notConfirmed: "not confirmed", late: (n: number) => `${n} ${n === 1 ? "day" : "days"} late`, of: "of", saved: "Saved", unsaved: "Discard what you typed?", discard: "Discard", keep: "Keep editing", before: "Before", after: "After", done: "Done", startHere: "Start here", actual: "Actual", plan: "Plan", noPlan: "no plan", showTable: "Show as a table", showChart: "Show as a chart",
};
export type Strings = typeof en;
const ar: Strings = {
  search: "بحث", close: "إغلاق", cancel: "إلغاء", clear: "مسح", clearFilters: "مسح الفلاتر", apply: "تطبيق", loading: "جاري التحميل", tryAgain: "حاول مرة أخرى", nothing: "لا يوجد شيء بعد", noMatch: "لا توجد صفوف مطابقة", undo: "تراجع", more: "المزيد", all: "اختيار الكل", none: "لا شيء",
  selected: (n) => `تم اختيار ${n}`, rowsOf: (a, b, all) => `${a} إلى ${b} من ${all}`, rows: { one: "صف", few: "صفوف", many: "صفًا", other: "صف" },
  previous: "السابق", next: "التالي", columns: "الأعمدة", filter: "فلتر", sortUp: "ترتيب تصاعدي", sortDown: "ترتيب تنازلي", hide: "إخفاء العمود", moveStart: "نقل نحو البداية", moveEnd: "نقل نحو النهاية", resize: "تغيير عرض", resetTable: "إعادة ضبط الجدول",
  views: "العروض المحفوظة", saveView: "حفظ هذا العرض", viewName: "اسم العرض", deleteView: "حذف العرض", selectAll: "اختيار كل الصفوف", selectRow: "اختيار الصف", details: "التفاصيل", copy: "نسخ", export: "تصدير",
  from: "من", to: "إلى", today: "اليوم", last7: "آخر 7 أيام", thisMonth: "هذا الشهر", chooseDate: "اختر تاريخًا", previousMonth: "الشهر السابق", nextMonth: "الشهر التالي", optional: "اختياري", required: "هذه الخانة مطلوبة",
  dropFiles: "اسحب الملفات هنا، أو", chooseFiles: "اختر ملفات", tooBig: "الحجم كبير", wrongType: "نوع الملف غير مقبول", remove: "حذف", add: "إضافة",
  menu: "القائمة", narrow: "تضييق القائمة", wide: "توسيع القائمة", notifications: "الإشعارات", allRead: "تعليم الكل كمقروء", noNotifications: "لا جديد", commands: "ابحث أو نفذ أمرًا", noResults: "لا توجد نتائج", path: "المسار", main: "الرئيسية",
  dataFrom: "بيانات", daysOld: (n) => (n === 0 ? "اليوم" : n === 1 ? "منذ يوم" : n === 2 ? "منذ يومين" : n <= 10 ? `منذ ${n} أيام` : `منذ ${n} يومًا`), source: "المصدر", updated: "آخر تحديث", howWorkedOut: "طريقة الحساب", check: "راجع هذه البيانات",
  comma: "، ", short: "ناقص", notConfirmed: "غير مؤكد", late: (n) => (n === 1 ? "متأخر يوم" : n === 2 ? "متأخر يومين" : n <= 10 ? `متأخر ${n} أيام` : `متأخر ${n} يومًا`), of: "من", saved: "تم الحفظ", unsaved: "هل تريد تجاهل ما كتبته؟", discard: "تجاهل", keep: "متابعة التعديل", before: "قبل", after: "بعد", done: "تم", startHere: "ابدأ من هنا", actual: "الفعلي", plan: "المخطط", noPlan: "بدون خطة", showTable: "عرض كجدول", showChart: "عرض كرسم",
};
export const STRINGS = { en, ar };
