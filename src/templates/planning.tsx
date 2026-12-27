import { type ReactNode, useRef } from "react";
import { Button } from "../core/button";
import { PageHead } from "../core/nav";
import { useFootRoom } from "../foundation/hooks";
import { Page } from "./page";

/** Planning: the schedule, the load, what does not fit, and a draft that is saved or dropped as one. */
export function PlanningWorkspace({
  title,
  actions,
  schedule,
  load,
  problems,
  changes = 0,
  words,
  onSave,
  onDrop,
}: {
  title: string;
  actions?: ReactNode;
  schedule: ReactNode;
  load?: ReactNode;
  problems?: ReactNode;
  /** Moves not saved yet. */ changes?: number;
  words: { changed: (n: number) => string; save: string; drop: string };
  onSave?: () => void;
  onDrop?: () => void;
}) {
  const bar = useRef<HTMLDivElement>(null);
  useFootRoom(bar, changes > 0);
  return (
    <Page>
      <PageHead title={title} actions={actions} />
      {problems}
      {schedule}
      {load}
      {changes > 0 && (
        <div className="hd-savebar" ref={bar} role="region" aria-label={words.changed(changes)}>
          <strong className="hd-grow">{words.changed(changes)}</strong>
          <Button onClick={onDrop}>{words.drop}</Button>
          <Button variant="main" onClick={onSave}>
            {words.save}
          </Button>
        </div>
      )}
    </Page>
  );
}
