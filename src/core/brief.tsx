import { ChevronDown, ChevronUp, Sunrise } from "lucide-react";
import type { ReactNode } from "react";
import { useStored } from "../foundation/hooks";
import { useWords } from "../foundation/provider";
import { BRIEF } from "../words/brief";
import { Button, IconButton } from "./button";

/** Two to four sentences above the first page of the day: what changed, what is worst, where to begin. The application works them out from its own figures, and each name in them opens its rows. A person folds it away; it stays folded and says when there is something new. */
export function Brief({
  name,
  title,
  of,
  items,
  onMore,
  more,
}: {
  /** Under this name the browser keeps that it was folded. */ name: string;
  /** Default: "This morning". */ title?: string;
  /** Which data it speaks of, such as the number of the file: folded, it says when there is another one. */ of:
    string | number;
  /** Null: being worked out. Its room is kept. */
  items: { name: string; says: ReactNode }[] | null;
  /** Opens the assistant on it. */ onMore?: () => void;
  more?: string;
}) {
  const t = useWords(BRIEF),
    [shut, setShut] = useStored<string | null>(`brief.${name}`, null),
    says = title ?? t.brief;
  if (shut !== null)
    return (
      <section className="hd-brief" data-shut aria-label={says}>
        <Sunrise aria-hidden />
        <b>{says}</b>
        {shut !== `${of}` && <span className="hd-note">{t.briefNews}</span>}
        <IconButton
          label={`${t.unfold}: ${says}`}
          icon={<ChevronDown />}
          aria-expanded={false}
          onClick={() => setShut(null)}
        />
      </section>
    );
  if (items && !items.length) return null;
  return (
    <section className="hd-brief" aria-label={says} aria-busy={!items || undefined}>
      <Sunrise aria-hidden />
      <b className="hd-brief-title" aria-hidden>
        {says}
      </b>
      <ol>
        {items ? (
          items.map((x) => (
            <li key={x.name}>
              <b>{x.name}</b> <span>{x.says}</span>
            </li>
          ))
        ) : (
          <li aria-hidden>&nbsp;</li>
        )}
      </ol>
      {onMore && (
        <Button variant="quiet" onClick={onMore}>
          {more ?? t.askMore}
        </Button>
      )}
      <IconButton
        label={`${t.foldAway}: ${says}`}
        icon={<ChevronUp />}
        aria-expanded
        onClick={() => setShut(`${of}`)}
      />
    </section>
  );
}
