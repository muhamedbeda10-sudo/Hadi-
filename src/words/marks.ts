/** The words of what stands beside a row: that it changed, and the star of whoever follows it. */
const en = {
  follow: "Follow",
  following: "Following",
  followOne: (name: string) => `Follow ${name}`,
  followsOne: (name: string) => `Following ${name}`,
  followsHow: "Press to stop following.",
  wasState: (state: string) => `was ${state}`,
  turns: { better: "Got better", worse: "Got worse", new: "New" },
};
const ar: typeof en = {
  follow: "متابعة",
  following: "تتابعه",
  followOne: (name) => `متابعة ${name}`,
  followsOne: (name) => `تتابعه: ${name}`,
  followsHow: "اضغط لإيقاف المتابعة.",
  wasState: (state) => `كان: ${state}`,
  turns: { better: "أصبح أفضل", worse: "أصبح أسوأ", new: "جديد" },
};
export const MARKS = { en, ar };
