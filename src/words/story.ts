/** The words of the story of a page and its tour. */
const en = {
  skipTour: "Skip",
  story: "The story of this page",
  storyParts: "Parts of the story",
  storyQuestion: "The question",
  storyNow: "How it stands",
  storyMeaning: "What it means",
  storyDecide: "What to decide",
  storyFailed: "The figures did not come",
  chapter: (n: number, of: number) => `chapter ${n} of ${of}`,
  nextStory: "Next: ",
};
const ar: typeof en = {
  skipTour: "تخطي",
  story: "قصة هذه الصفحة",
  storyParts: "أجزاء القصة",
  storyQuestion: "السؤال",
  storyNow: "الوضع الآن",
  storyMeaning: "معناه",
  storyDecide: "المطلوب قراره",
  storyFailed: "لم تصل الأرقام",
  chapter: (n, of) => `الفصل ${n} من ${of}`,
  nextStory: "التالي: ",
};
export const STORY = { en, ar };
