import { type ReactNode, useRef } from "react";
import { PageHead } from "../core/nav";
import { Facts } from "../core/show";
import { useFootRoom } from "../foundation/hooks";
import { Page } from "./page";

/** An inspection on a tablet or phone: what is inspected, the checks, the evidence, and the result at the foot. */
export function InspectionWorkspace({
  title,
  sub,
  facts,
  checks,
  evidence,
  summary,
  actions,
}: {
  title: string;
  sub?: ReactNode;
  facts: { label: string; value: ReactNode }[];
  checks: ReactNode;
  evidence?: ReactNode;
  /** How many checks are left or failed. */ summary: ReactNode;
  actions: ReactNode;
}) {
  const bar = useRef<HTMLDivElement>(null);
  useFootRoom(bar);
  return (
    <Page>
      <PageHead named title={title} sub={sub} />
      <Facts items={facts} />
      {checks}
      {evidence}
      <div className="hd-savebar" ref={bar}>
        <div className="hd-grow">{summary}</div>
        {actions}
      </div>
    </Page>
  );
}
