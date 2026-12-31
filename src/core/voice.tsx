import { Mic, Square, Volume2, X } from "lucide-react";
import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useStored } from "../foundation/hooks";
import { useHadi, useWords } from "../foundation/provider";
import { VOICE } from "../words/voice";
import { IconButton } from "./button";
import { Segmented } from "./nav";

interface Heard {
  isFinal: boolean;
  0: { transcript: string };
}
/** What of the browser's own recognition is used here. */
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<Heard> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onspeechstart: (() => void) | null;
  onspeechend: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
/** Only where it is known who turns the sound into words: Google in Chrome, Apple in Safari and on every iPhone. Other browsers do not say where it goes. */
function recognition(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<
      "SpeechRecognition" | "webkitSpeechRecognition",
      (new () => Recognition) | undefined
    >,
    brands = (navigator as unknown as { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands ?? [],
    known = navigator.vendor?.startsWith("Apple") || brands.some((x) => x.brand === "Google Chrome");
  return (known && (w.SpeechRecognition ?? w.webkitSpeechRecognition)) || null;
}
const tidy = (said: string) => said.replace(/\s+/g, " ").trim();
/** `sure`: what stays. `maybe`: what may still become another word. Chrome on Android says each piece again with all that was before it, so a piece that begins with the last one takes its place. */
export function wordsHeard(results: ArrayLike<Heard>) {
  const pieces: string[] = [];
  let maybe = "";
  for (const x of Array.from(results)) {
    const said = tidy(x[0].transcript);
    if (!x.isFinal) maybe = tidy(`${maybe} ${said}`);
    else if (said) {
      const last = pieces.at(-1);
      if (last !== undefined && `${said} `.startsWith(`${last} `)) pieces.pop();
      pieces.push(said);
    }
  }
  return { sure: pieces.join(" "), maybe };
}
const WHY = {
  "not-allowed": "allowed",
  "service-not-allowed": "allowed",
  "no-speech": "nothing",
  "audio-capture": "microphone",
  network: "away",
} as const;
type NotHeard = (typeof WHY)[keyof typeof WHY] | "other";

function useListening(onWords: (words: string) => void) {
  const [on, setOn] = useState(false),
    [speaking, setSpeaking] = useState(false),
    [heard, setHeard] = useState({ sure: "", maybe: "" }),
    [why, setWhy] = useState<NotHeard | null>(null),
    /** What it listens in now, whatever the application's language becomes meanwhile. */
    [tongue, setTongue] = useState(""),
    running = useRef<Recognition | null>(null),
    say = useRef(onWords);
  useEffect(() => {
    say.current = onWords;
  });
  const drop = useCallback(() => {
    const it = running.current;
    running.current = null; // so that nothing it still says is taken
    it?.abort();
    setOn(false);
    setSpeaking(false);
  }, []);
  // The microphone never stays open behind a panel that was closed, or a page that nobody sees.
  useEffect(() => {
    const hidden = () => document.hidden && drop();
    document.addEventListener("visibilitychange", hidden);
    return () => {
      document.removeEventListener("visibilitychange", hidden);
      drop();
    };
  }, [drop]);
  /** `goesOn`: what was heard so far stays, as when only the language changes. */
  const begin = (to: string, goesOn = false) => {
    const Made = recognition();
    if (!Made) return;
    drop();
    const it = new Made(),
      before = goesOn ? tidy(`${heard.sure} ${heard.maybe}`) : "",
      mine = () => running.current === it;
    let last = { sure: before, maybe: "" },
      failed: NotHeard | null = null;
    Object.assign(it, { lang: to, continuous: true, interimResults: true });
    it.onresult = (e) => {
      if (!mine()) return;
      const { sure, maybe } = wordsHeard(e.results);
      setHeard((last = { sure: tidy(`${before} ${sure}`), maybe }));
    };
    it.onspeechstart = () => mine() && setSpeaking(true);
    it.onspeechend = () => mine() && setSpeaking(false);
    it.onerror = (e) => {
      failed = WHY[e.error as keyof typeof WHY] ?? "other";
    };
    it.onend = () => {
      if (!mine()) return;
      running.current = null;
      setOn(false);
      setSpeaking(false);
      const words = tidy(`${last.sure} ${last.maybe}`);
      if (words) say.current(words);
      else setWhy(failed ?? "nothing");
    };
    running.current = it;
    setTongue(to);
    setHeard(last);
    setWhy(null);
    try {
      it.start();
      setOn(true);
    } catch {
      running.current = null;
      setWhy("other");
    }
  };
  return { on, speaking, tongue, ...heard, why, begin, drop, finish: () => running.current?.stop() };
}

const BARS = Array.from({ length: 24 }, (_, i) => i);
/** Speaks a question in place of typing it: `tools={(box) => <Microphone {...box} />}` of `Assistant`. The words land in the box, where the person reads them before they are sent. The browser turns the sound into words at its maker (Google in Chrome, Apple in Safari): the owner of the application has to know that before it is put in. It is not there in other browsers. */
export function Microphone({
  add,
  text = "",
  tongues,
  first,
}: {
  add: (words: string) => void;
  /** What stands in the box now. */
  text?: string;
  /** The languages people speak here. Default: Arabic of Egypt, and English. */
  tongues?: { value: string; label: string }[];
  /** The one it listens in until the person picks another, such as `ar` where the words on the screen are English and the people speak Arabic. Default: the language of the application. */
  first?: string;
}) {
  const { locale } = useHadi(),
    t = useWords(VOICE),
    all = tongues ?? [
      { value: "ar-EG", label: "العربية" },
      { value: "en-US", label: "English" },
    ],
    named = (it = "") => all.find((x) => x.value.toLowerCase() === it.toLowerCase()),
    alone = (it = "") => it.split("-")[0]!.toLowerCase(),
    usual = (
      named(first) ??
      all.find((x) => alone(x.value) === alone(first)) ??
      all.find((x) => x.value.slice(0, 2) === locale.slice(0, 2)) ??
      all[0]!
    ).value;
  const [kept, setKept] = useStored<string>("speaks", ""),
    tongue = named(String(kept))?.value ?? usual,
    /** The words stand in the box. The line that asks to read them goes once they are sent or taken out. */
    [landed, setLanded] = useState(false),
    [place, setPlace] = useState<HTMLElement | null>(null),
    [able, setAble] = useState(false),
    open = useRef<HTMLSpanElement>(null);
  const it = useListening((words) => {
    add(words);
    setLanded(true);
  });
  // After the first drawing: the server knows no browser.
  useEffect(() => {
    setAble(!!recognition());
    setPlace(open.current?.closest<HTMLElement>(".hd-assistant") ?? null);
  }, []);
  const [had, setHad] = useState(text);
  if (had !== text) {
    setHad(text);
    if (!text) setLanded(false);
  }
  const foot = place?.querySelector(".hd-assistant-foot"),
    away = () => {
      it.drop();
      place?.querySelector("textarea")?.focus();
    };
  return (
    <span className="hd-mic" ref={open}>
      {able && place && (
        <IconButton
          label={t.speak}
          icon={<Mic />}
          onClick={() => {
            setLanded(false);
            it.begin(tongue);
          }}
        />
      )}
      {foot &&
        !it.on &&
        (it.why || landed) &&
        createPortal(
          <p className="hd-heard" role="status">
            {it.why ? t.notHeard[it.why] : t.readFirst}
          </p>,
          foot,
        )}
      {place &&
        it.on &&
        createPortal(
          <Listens
            of={it}
            tongues={all}
            onTongue={(to) => {
              setKept(to);
              it.begin(to, true);
            }}
            onAway={away}
          />,
          place,
        )}
    </span>
  );
}

function Listens({
  of,
  tongues,
  onTongue,
  onAway,
}: {
  of: ReturnType<typeof useListening>;
  tongues: { value: string; label: string }[];
  onTongue: (to: string) => void;
  onAway: () => void;
}) {
  const t = useWords(VOICE),
    [seconds, setSeconds] = useState(0),
    stop = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    stop.current?.focus();
    const runs = setInterval(() => setSeconds((n) => n + 1), 1000);
    return () => clearInterval(runs);
  }, []);
  const key = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    e.stopPropagation(); // the panel stays open
    onAway();
  };
  return (
    <div className="hd-listen" role="dialog" aria-label={t.listening} onKeyDown={key}>
      <p dir="auto">
        {of.sure || of.maybe ? (
          <>
            {of.sure} <span>{of.maybe}</span>
          </>
        ) : (
          <span>{t.sayQuestion}</span>
        )}
      </p>
      <div className="hd-listen-bars" data-speaking={of.speaking || undefined} aria-hidden>
        {BARS.map((i) => (
          <i key={i} />
        ))}
      </div>
      <div className="hd-listen-does">
        <button type="button" aria-label={t.throwAway} title={t.throwAway} onClick={onAway}>
          <X />
        </button>
        <button
          type="button"
          className="hd-listen-stop"
          aria-label={t.finishSpeaking}
          title={t.finishSpeaking}
          ref={stop}
          onClick={of.finish}
        >
          <Square />
        </button>
        <span role="timer">
          {Math.floor(seconds / 60)}:{`${seconds % 60}`.padStart(2, "0")}
        </span>
      </div>
      {tongues.length > 1 && (
        <Segmented label={t.tongue} options={tongues} value={of.tongue} onChange={(to) => onTongue(to as string)} />
      )}
    </div>
  );
}

/** Reads an answer aloud, with a voice that is on the device: one from the browser's maker would send the words away. Nothing is drawn where the device has none for their language. `extra={(turn) => <ReadAloud text={plainAnswer(turn.answer ?? turn.text ?? "")} />}` */
export function ReadAloud({ text }: { text: string }) {
  const t = useWords(VOICE),
    [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]),
    [on, setOn] = useState(false),
    mine = useRef(false);
  // Some browsers name their voices only a moment later.
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const now = () => setVoices(speechSynthesis.getVoices());
    now();
    speechSynthesis.addEventListener("voiceschanged", now);
    return () => speechSynthesis.removeEventListener("voiceschanged", now);
  }, []);
  useEffect(
    () => () => {
      if (mine.current) speechSynthesis.cancel();
    },
    [],
  );
  const tongue = /[\u0600-\u06ff]/.test(text) ? "ar" : "en",
    fits = voices.filter((v) => v.localService && v.lang.toLowerCase().startsWith(tongue)),
    voice = fits.find((v) => /^(ar.eg|en.us)$/i.test(v.lang)) ?? fits[0];
  if (!voice) return null;
  const ends = () => {
    mine.current = false;
    setOn(false);
  };
  const press = () => {
    speechSynthesis.cancel(); // also another answer that is still read
    if (on) return ends();
    const lines = text
      .split("\n")
      .map((line) => tidy(line.replace(/^\s*(?:[-•*]|#+)\s+/, "")))
      .filter(Boolean);
    if (!lines.length) return;
    mine.current = true;
    setOn(true);
    lines.forEach((line, i) => {
      const says = new SpeechSynthesisUtterance(line);
      says.voice = voice;
      says.lang = voice.lang;
      if (i === lines.length - 1) says.onend = ends;
      says.onerror = ends;
      speechSynthesis.speak(says);
    });
  };
  return (
    <IconButton
      label={on ? t.stopReading : t.readAloud}
      icon={on ? <Square /> : <Volume2 />}
      aria-pressed={on}
      onClick={press}
    />
  );
}
