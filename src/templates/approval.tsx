import { type MouseEvent, type ReactNode, useRef, useState } from "react";
import { Button } from "../core/button";
import { Field, Textarea } from "../core/field";
import { Beside, SidePanel } from "../core/overlay";
import type { Noun } from "../foundation/format";
import { useMedia, useSwap } from "../foundation/hooks";
import { useHadi } from "../foundation/provider";
import { Page } from "./page";

/** Requests waiting for a decision: the queue, the one that is open, and the answer. A refusal needs a reason. */
export function ApprovalPage<T extends { id: string }>({
  title,
  queue,
  line,
  detail,
  words,
  onDecide,
  empty,
  noun,
}: {
  /** Heard by a screen reader; the menu already shows it. */
  title: string;
  /** What waits in the queue, for its count: "requests". */
  noun?: Noun;
  queue: T[];
  line: (r: T) => ReactNode;
  detail: (r: T) => ReactNode;
  words: { approve: string; refuse: string; reason: string; needReason: string };
  onDecide: (r: T, yes: boolean, reason: string) => void;
  empty: ReactNode;
}) {
  const { t, format } = useHadi(),
    small = useMedia("(max-width: 900px)"),
    [open, setOpen] = useState<string | null>(small ? null : (queue[0]?.id ?? null)),
    [touched, setTouched] = useState(false),
    [reason, setReason] = useState(""),
    [wrong, setWrong] = useState(false),
    swap = useSwap(),
    // Told to the application, which may still be sending it: the page does not come back to it by itself.
    decided = useRef(new Set<string>());
  const now = queue.find((q) => q.id === open);
  const pick = (id: string | null) => {
    setTouched(true);
    setOpen(id);
    setReason("");
    setWrong(false);
  };
  const decide = (yes: boolean, e: MouseEvent) => {
    if (!now) return;
    // The next request stands under the same button at once.
    if (swap.late(e)) return;
    if (!yes && !reason.trim()) return setWrong(true);
    const i = queue.indexOf(now),
      left = (r: T) => !decided.current.has(r.id);
    decided.current.add(now.id);
    swap.now(e);
    onDecide(now, yes, reason.trim());
    pick((queue.slice(i + 1).find(left) ?? queue.slice(0, i).findLast(left))?.id ?? null);
  };
  return (
    <Page fill>
      <h1 className="hd-sr">{title}</h1>
      <div className="hd-approve-head">
        <b>{format.count(queue.length, noun ?? t.rows)}</b>
      </div>
      {queue.length === 0 ? (
        <div className="hd-approve-empty">{empty}</div>
      ) : (
        <Beside
          panel={
            now && (
              <SidePanel
                quiet={!touched}
                panelKey={now.id}
                title={now.id}
                onClose={() => pick(null)}
                actions={
                  <>
                    <Button onClick={(e) => decide(false, e)}>{words.refuse}</Button>
                    <Button variant="main" onClick={(e) => decide(true, e)}>
                      {words.approve}
                    </Button>
                  </>
                }
              >
                {detail(now)}
                <Field label={words.reason} error={wrong && !reason.trim() ? words.needReason : undefined}>
                  <Textarea value={reason} onChange={(e) => setReason(e.target.value)} />
                </Field>
              </SidePanel>
            )
          }
        >
          <ul className="hd-queue">
            {queue.map((q) => (
              <li key={q.id}>
                <button type="button" aria-current={q.id === open || undefined} onClick={() => pick(q.id)}>
                  {line(q)}
                </button>
              </li>
            ))}
          </ul>
        </Beside>
      )}
    </Page>
  );
}
