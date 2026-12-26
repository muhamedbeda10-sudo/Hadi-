/** The words of the time of a drawing. */
const en = {
  timeSight: "Time in sight",
  timeCuts: { month: "Months", half: "Half months", week: "Weeks", day: "Days" },
  timeWhole: (months: number) => (months === 1 ? "Whole month" : `All ${months} months`),
  timeBefore: "The time before",
  timeAfter: "The time after",
  timeOut: "Back out",
  timeIn: "Into this time",
};
const ar: typeof en = {
  timeSight: "الفترة المعروضة",
  timeCuts: { month: "شهور", half: "أنصاف شهور", week: "أسابيع", day: "أيام" },
  timeWhole: (months) =>
    months === 1
      ? "الشهر كله"
      : months === 2
        ? "الشهران كاملان"
        : months < 11
          ? `كل الـ${months} شهور`
          : `كل الـ${months} شهرًا`,
  timeBefore: "الفترة السابقة",
  timeAfter: "الفترة التالية",
  timeOut: "خطوة للخارج",
  timeIn: "ادخل في هذه الفترة",
};
export const NEARER = { en, ar };
