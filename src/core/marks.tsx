import { ArrowDown, ArrowUp, Plus, Star } from "lucide-react";
import type { ReactNode } from "react";
import { useHadi, useWords } from "../foundation/provider";
import { MARKS } from "../words/marks";
import { Button } from "./button";
import { Tooltip } from "./overlay";

export interface FollowProps {
  /** Of what it is the star: “WO-1042”. It is said with it. */
  name: string;
  on: boolean;
  /** Pressed: whether it is followed from now on. The application keeps it with the account, and tells what changes in `Notifications`. */
  onFollow: (on: boolean) => void;
  /** With its word, for the head of a panel. Without it the star stands alone, for a row: it shows where the hand is, and always where it is on. */
  long?: boolean;
  /** What following brings here, on hover: “You hear of it when a new plan changes it”. A finger does not see it, so what somebody has to know stands on the page. */
  means?: ReactNode;
  /** It is on its way: no second press. */
  busy?: boolean;
}
/** The star of whoever wants to hear of a thing: in its row, and with its word under the name of its panel. */
export function Follow({ name, on, onFollow, long, means, busy }: FollowProps) {
  const t = useWords(MARKS),
    // Alone it keeps its name, and that it is pressed says the rest. With its word the name begins with that word.
    label = long && on ? t.followsOne(name) : t.followOne(name);
  return (
    <Tooltip words={means ?? (on ? t.followsHow : label)}>
      <Button
        variant={long ? "plain" : "quiet"}
        className={long ? "hd-follow" : "hd-follow hd-btn-icon"}
        aria-label={label}
        aria-pressed={on}
        busy={busy}
        icon={<Star />}
        // While it is kept the button hears no press, and the row under it none either.
        onClickCapture={busy ? (e) => e.stopPropagation() : undefined}
        onClick={(e) => {
          // The row under it opens nothing.
          e.stopPropagation();
          onFollow(!on);
        }}
      >
        {long && (on ? t.following : t.follow)}
      </Button>
    </Tooltip>
  );
}

export interface WasProps {
  /** How it stood before, in the same word that the state has everywhere: “Ready”. Left out for what is new. */
  state?: string;
  /** What became of it. Only where the application knows which way is better; else it is left out, and the line says what was. */
  turn?: "better" | "worse" | "new";
  /** The whole change in a sentence, on hover and for a screen reader, beside a `state` or a `turn`: “Its start was 3 Jan, now 10 Jan”. A finger does not see it: in a panel it is written out under the line. */
  says?: string;
  /** The sign without the words, beside something in a long list. Its words are then heard and shown on hover. */
  alone?: boolean;
}
const TURN = {
  better: { tone: "success", Sign: ArrowUp },
  worse: { tone: "danger", Sign: ArrowDown },
  new: { tone: "info", Sign: Plus },
} as const;
/** That a thing stands otherwise than before, such as in the plan or the files before these: a line under its `Status` with what it was, or a sign alone. Nothing where nothing changed. */
export function Was({ state, turn, says, alone }: WasProps) {
  const { t: every } = useHadi(),
    t = useWords(MARKS),
    was = state && turn !== "new" ? t.wasState(state) : "",
    { tone, Sign } = turn ? TURN[turn] : { tone: undefined, Sign: null };
  if (!Sign && !was) return null;
  const words = [turn && t.turns[turn], was].filter(Boolean).join(every.comma),
    quiet = alone && !!Sign,
    line = (
      <span className="hd-was" data-alone={quiet || undefined}>
        {Sign && <Sign aria-hidden data-tone={tone} />}
        {quiet ? (
          <span className="hd-sr">{says ? `${words}. ${says}` : words}</span>
        ) : (
          <span>
            {was && turn && <span className="hd-sr">{`${t.turns[turn]}${every.comma}`}</span>}
            {was || words}
            {says && <span className="hd-sr">{`. ${says}`}</span>}
          </span>
        )}
      </span>
    );
  return says || quiet ? <Tooltip words={says ?? words}>{line}</Tooltip> : line;
}
