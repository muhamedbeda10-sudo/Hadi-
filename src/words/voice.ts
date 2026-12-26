/** The words of speaking and reading aloud. */
const en = {
  speak: "Speak",
  listening: "Listening",
  sayQuestion: "Say your question.",
  finishSpeaking: "Finish",
  throwAway: "Throw it away",
  readFirst: "Read it, put it right if needed, then send.",
  tongue: "The language you speak",
  readAloud: "Read it aloud",
  stopReading: "Stop reading",
  notHeard: {
    allowed:
      "The browser does not allow the microphone here. Allow it beside the address of the page, open the page again, and press the microphone.",
    nothing: "Nothing was heard. Press the microphone and say it again.",
    microphone: "No microphone was found. Connect one, or write your question.",
    away: "The browser could not reach the service that turns speech into words. Try again, or write your question.",
    other: "The browser stopped listening. Try again, or write your question.",
  },
};
const ar: typeof en = {
  speak: "تحدث",
  listening: "أستمع إليك",
  sayQuestion: "قل سؤالك.",
  finishSpeaking: "انتهيت",
  throwAway: "تجاهل الكلام",
  readFirst: "اقرأها وصحّحها إن لزم، ثم أرسل.",
  tongue: "اللغة التي تتحدث بها",
  readAloud: "اقرأها بصوت",
  stopReading: "أوقف القراءة",
  notHeard: {
    allowed: "المتصفح لا يسمح بالميكروفون هنا. اسمح به بجانب عنوان الصفحة، وافتح الصفحة من جديد، ثم اضغط الميكروفون.",
    nothing: "لم يُسمع شيء. اضغط الميكروفون وقلها مرة أخرى.",
    microphone: "لا يوجد ميكروفون. وصّل واحدًا، أو اكتب سؤالك.",
    away: "لم يصل المتصفح إلى الخدمة التي تحول الكلام إلى كتابة. حاول مرة أخرى، أو اكتب سؤالك.",
    other: "توقف المتصفح عن الاستماع. حاول مرة أخرى، أو اكتب سؤالك.",
  },
};
export const VOICE = { en, ar };
