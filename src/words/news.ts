/** The words of what is new in the application. */
const en = {
  newsWhere: "Take me there",
  newsNone: "Nothing has come out yet.",
  newsMore: (n: number) => (n === 1 ? "Show 1 more" : `Show ${n} more`),
};
const ar: typeof en = {
  newsWhere: "افتحه",
  newsNone: "لم ينزل جديد بعد.",
  newsMore: (n) =>
    n === 1 ? "اعرض واحدًا آخر" : n === 2 ? "اعرض اثنين آخرين" : n < 11 ? `اعرض ${n} أخرى` : `اعرض ${n} آخر`,
};
export const NEWS = { en, ar };
