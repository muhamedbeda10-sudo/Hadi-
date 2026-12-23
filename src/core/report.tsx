import { Check, MessageSquareWarning } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { markPicture, takePicture } from "../foundation/picture";
import { useHadi } from "../foundation/provider";
import { Button, IconButton } from "./button";
import { Field, Textarea } from "./field";
import { Dialog } from "./overlay";
import { Notice } from "./show";

export interface Problem {
  words: string;
  /** The screen as it was, or the person's own photo. Null when they took it away or the browser could not make one. */
  picture: Blob | null;
  /** The page it was sent from, without what stands after "?": that part may name a person or hold a key. */
  page: string;
  /** Name of the open page. */ title: string;
  when: string;
  screen: { width: number; height: number; theme: string; language: string };
}
/** "Something is wrong here": a remark sent from the page it is about, with a picture of the screen as it was. The person sees the picture first, may ring a place on it, change it or take it away. Give it to `AppShell` as `report`. */
export function ReportProblem({
  onSend,
  title,
  picture: make = takePicture,
}: {
  /** Keeps it. When it fails the words and the picture stay in the window. The application adds who sent it. */
  onSend: (problem: Problem) => Promise<void>;
  /** Name of the open page. */ title: string;
  /** Takes the picture in another way, such as from a desktop application. */
  picture?: () => Promise<Blob | null>;
}) {
  const { t, theme, locale } = useHadi(),
    id = useId();
  const [open, setOpen] = useState(false),
    [taking, setTaking] = useState(false),
    [words, setWords] = useState(""),
    [picture, setPicture] = useState<Blob | null>(null),
    [url, setUrl] = useState(""),
    [mark, setMark] = useState<{ x: number; y: number } | null>(null),
    [state, setState] = useState<"" | "none" | "busy" | "failed" | "sent">("");
  const file = useRef<HTMLInputElement>(null),
    turn = useRef(0);
  useEffect(() => {
    if (!picture || !URL.createObjectURL) return setUrl("");
    const u = URL.createObjectURL(picture);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [picture]);
  const start = async () => {
    turn.current++;
    setTaking(true);
    const p = await make().catch(() => null);
    setTaking(false);
    setPicture(p);
    setMark(null);
    setWords("");
    setState("");
    setOpen(true);
  };
  const send = async () => {
    if (!words.trim()) return setState("none");
    // An earlier remark that was closed while it was being sent says nothing about this one.
    const own = turn.current,
      became = (s: "sent" | "failed") => own === turn.current && setState(s);
    setState("busy");
    try {
      await onSend({
        words: words.trim(),
        picture: picture && mark ? await markPicture(picture, mark.x, mark.y).catch(() => picture) : picture,
        page: location.pathname + location.hash.split("?")[0],
        title,
        when: new Date().toISOString(),
        screen: { width: innerWidth, height: innerHeight, theme, language: locale },
      });
      became("sent");
    } catch {
      became("failed");
    }
  };
  const close = () => setOpen(false);
  return (
    <>
      <IconButton label={t.problemHere} icon={<MessageSquareWarning />} busy={taking} onClick={() => void start()} />
      <Dialog
        open={open}
        onClose={close}
        wide
        dirty={state !== "sent" && words.trim() !== ""}
        title={t.problemHere}
        actions={
          state === "sent" ? (
            <Button variant="main" onClick={close}>
              {t.close}
            </Button>
          ) : (
            <>
              <Button disabled={state === "busy"} onClick={close}>
                {t.cancel}
              </Button>
              <Button variant="main" busy={state === "busy"} onClick={() => void send()}>
                {t.sendProblem}
              </Button>
            </>
          )
        }
      >
        {state === "sent" ? (
          <p className="hd-row" role="status">
            <Check aria-hidden /> {t.problemSent}
          </p>
        ) : (
          <div className="hd-report">
            <Field label={t.whatIsWrong} error={state === "none" ? t.required : undefined}>
              <Textarea
                data-autofocus
                dir="auto"
                rows={3}
                value={words}
                onChange={(e) => {
                  setWords(e.target.value);
                  if (state === "none") setState("");
                }}
              />
            </Field>
            {url ? (
              <div>
                <button
                  type="button"
                  className="hd-report-picture"
                  aria-describedby={`${id}-note`}
                  aria-label={mark ? t.moveMark : t.markPlace}
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    // Pressed from the keyboard there is no place to read: the ring starts in the middle.
                    setMark(
                      e.detail === 0
                        ? { x: 0.5, y: 0.5 }
                        : { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height },
                    );
                  }}
                  onKeyDown={(e) => {
                    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
                    if (!by || !mark) return;
                    e.preventDefault();
                    const keep = (n: number) => Math.min(1, Math.max(0, n));
                    setMark({ x: keep(mark.x + by[0]! * 0.02), y: keep(mark.y + by[1]! * 0.02) });
                  }}
                >
                  <img src={url} alt="" />
                  {mark && <i aria-hidden style={{ left: `${mark.x * 100}%`, top: `${mark.y * 100}%` }} />}
                </button>
                <p id={`${id}-note`} className="hd-note">
                  {t.pictureNote}
                </p>
              </div>
            ) : (
              <p className="hd-muted">{t.noPicture}</p>
            )}
            <div className="hd-row">
              <Button onClick={() => file.current?.click()}>{t.otherPicture}</Button>
              {picture && (
                <Button
                  variant="quiet"
                  onClick={() => {
                    setPicture(null);
                    setMark(null);
                  }}
                >
                  {t.withoutPicture}
                </Button>
              )}
              <input
                ref={file}
                type="file"
                accept="image/*"
                hidden
                aria-label={t.otherPicture}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f?.type.startsWith("image/")) {
                    setPicture(f);
                    setMark(null);
                  }
                  e.target.value = "";
                }}
              />
            </div>
            {state === "failed" && <Notice tone="danger">{t.problemNotSent}</Notice>}
          </div>
        )}
      </Dialog>
    </>
  );
}
