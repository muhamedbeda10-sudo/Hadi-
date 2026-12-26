/** The words of what is new in the application. */
const en = {
  newsWhere: "Take me there",
  newsMore: (n: number) => (n === 1 ? "Show 1 more" : `Show ${n} more`),
};
const ar: typeof en = {
  newsWhere: "افتحه",
  newsMore: (n) =>
    n === 1 ? "اعرض واحدًا آخر" : n === 2 ? "اعرض اثنين آخرين" : n < 11 ? `اعرض ${n} أخرى` : `اعرض ${n} آخر`,
};
export const NEWS = { en, ar };
