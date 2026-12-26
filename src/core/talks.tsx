import { EllipsisVertical, Pencil, Pin, PinOff, Trash2 } from "lucide-react";
import { type ReactNode, useState } from "react";
import { isoDay } from "../foundation/format";
import { useHadi, useWords } from "../foundation/provider";
import { TALK } from "../words/talk";
import { Button, IconButton } from "./button";
import { fold } from "./choose";
import { Field, SearchInput, TextInput } from "./field";
import { Dialog, Menu, useConfirm } from "./overlay";
import { Empty } from "./show";

export interface Talk {
  id: string;
  title: string;
  /** When it was last used. */ when: string;
  /** The first words of its last answer. */ says?: string;
  /** An answer is being written in it. */ writing?: boolean;
  /** Stands first until the person lets it go. */ pinned?: boolean;
  /** Shared by this colleague. */ by?: string;
  /** It speaks of what is open on the page: "About order 1042". It stands before all others. */ about?: string;
}
export interface TalksProps {
  talks: Talk[];
  /** The one that is open. */ open?: string;
  onOpen: (id: string) => void;
  /** Finds them on the server, by the words in them too. Without it the names and first words of those given are searched. */
  onFind?: (words: string) => void;
  onPin?: (talk: Talk, pinned: boolean) => void;
  onName?: (talk: Talk, title: string) => void;
  /** Asked for before it is called. */
  onRemove?: (talk: Talk) => void;
}
interface Group {
  title: string;
  rows: Talk[];
}
/** Each conversation once: about what is open, then pinned, then shared, then by day. */
export function talkGroups(
  talks: Talk[],
  names: Record<"pinned" | "shared" | "today" | "yesterday" | "earlier", string>,
  now = new Date(),
): Group[] {
  const out: Group[] = [],
    put = (title: string, x: Talk) => {
      const is = out.find((g) => g.title === title);
      if (is) is.rows.push(x);
      else out.push({ title, rows: [x] });
    },
    today = isoDay(now),
    before = new Date(now);
  before.setDate(before.getDate() - 1);
  const dayOf = (x: Talk) => {
      const d = new Date(x.when),
        day = Number.isNaN(d.getTime()) ? "" : isoDay(d);
      return day === today ? "today" : day === isoDay(before) ? "yesterday" : "earlier";
    },
    rest = talks.filter((x) => !x.about);
  for (const x of talks) if (x.about) put(x.about, x);
  for (const x of rest) if (x.pinned) put(names.pinned, x);
  for (const x of rest) if (!x.pinned && x.by) put(names.shared, x);
  for (const g of ["today", "yesterday", "earlier"] as const)
    for (const x of rest) if (!x.pinned && !x.by && dayOf(x) === g) put(names[g], x);
  return out;
}

/** The conversations of a person: found by words, pinned, named, deleted, and those shared with them. `Assistant` shows it. */
export function Talks({ talks, open, onOpen, onFind, onPin, onName, onRemove }: TalksProps) {
  const t = useWords(TALK),
    [words, setWords] = useState(""),
    [naming, setNaming] = useState<Talk | null>(null),
    [confirm, dialog] = useConfirm();
  const said = fold(words.trim()),
    found =
      !said || onFind ? talks : talks.filter((x) => fold(`${x.title} ${x.says ?? ""} ${x.by ?? ""}`).includes(said));
  const remove = async (x: Talk) => {
    if (
      await confirm({ title: t.deleteTalkAsk(x.title), body: t.deleteTalkMeans, confirm: t.deleteTalk, danger: true })
    )
      onRemove!(x);
  };
  const line = (x: Talk) => {
    const does = [
      onPin && {
        label: x.pinned ? t.unpin : t.pin,
        icon: x.pinned ? <PinOff /> : <Pin />,
        onSelect: () => onPin(x, !x.pinned),
      },
      onName && { label: t.rename, icon: <Pencil />, onSelect: () => setNaming(x) },
      onRemove && { label: t.deleteTalk, icon: <Trash2 />, danger: true, onSelect: () => void remove(x) },
    ].filter((i) => !!i);
    return (
      <Line key={x.id} of={x} now={x.id === open} onOpen={() => onOpen(x.id)}>
        {!x.by && does.length > 0 && (
          <Menu
            align="end"
            trigger={<IconButton label={t.moreFor(x.title)} tip={false} icon={<EllipsisVertical />} />}
            items={does}
          />
        )}
      </Line>
    );
  };
  return (
    <>
      <div className="hd-talks-find">
        <SearchInput
          label={t.findTalk}
          placeholder={t.findTalk}
          value={words}
          onChange={(x) => {
            setWords(x);
            onFind?.(x.trim());
          }}
        />
      </div>
      <div className="hd-talks">
        {!found.length ? (
          <Empty title={said ? t.noTalkFits : t.noTalks} />
        ) : said ? (
          <ul aria-label={t.yourTalks}>{found.map(line)}</ul>
        ) : (
          talkGroups(found, t.talkGroups).map((g) => (
            <section key={g.title}>
              <h3 dir="auto">{g.title}</h3>
              <ul aria-label={g.title}>{g.rows.map(line)}</ul>
            </section>
          ))
        )}
      </div>
      {dialog}
      {naming && (
        <Rename
          of={naming}
          onClose={() => setNaming(null)}
          onDone={(title) => {
            onName!(naming, title);
            setNaming(null);
          }}
        />
      )}
    </>
  );
}

function Line({ of, now, onOpen, children }: { of: Talk; now: boolean; onOpen: () => void; children: ReactNode }) {
  const { format } = useHadi(),
    t = useWords(TALK),
    d = new Date(of.when),
    today = !Number.isNaN(d.getTime()) && isoDay(d) === isoDay(new Date());
  return (
    <li data-now={now || undefined}>
      <button type="button" aria-current={now || undefined} onClick={onOpen}>
        <strong dir="auto">{of.title}</strong>
        {(of.writing || of.by || of.says) && (
          <span className="hd-note" dir="auto">
            {of.writing && <span className="hd-spin" aria-hidden />}
            {of.writing ? t.writing : of.by ? t.sharedBy(of.by) : of.says}
          </span>
        )}
      </button>
      <time className="hd-note" dateTime={of.when}>
        {today ? format.time(of.when) : format.date(of.when)}
      </time>
      {children}
    </li>
  );
}

function Rename({ of, onDone, onClose }: { of: Talk; onDone: (title: string) => void; onClose: () => void }) {
  const t = useWords(TALK),
    [title, setTitle] = useState(of.title),
    said = title.trim();
  return (
    <Dialog
      open
      title={t.renameTalk}
      onClose={onClose}
      dirty={title !== of.title}
      actions={
        <>
          <Button onClick={onClose}>{t.cancel}</Button>
          <Button variant="main" disabled={!said} onClick={() => onDone(said)}>
            {t.saveName}
          </Button>
        </>
      }
    >
      <Field label={t.itsName} error={said ? undefined : t.writeName}>
        <TextInput
          dir="auto"
          maxLength={70}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing && said) onDone(said);
          }}
        />
      </Field>
    </Dialog>
  );
}
