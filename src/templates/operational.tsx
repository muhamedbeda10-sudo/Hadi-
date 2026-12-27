import type { ReactNode } from "react";
import { PageHead } from "../core/nav";
import { type Step, Steps } from "../core/show";
import { cx } from "../foundation/hooks";
import { Page } from "./page";

/** The day's work: steps in order, then what is stuck, then the state of the floor. */
export function OperationalDashboard({
  title,
  sub,
  actions,
  steps,
  stepsLabel,
  figures,
  main,
  side,
}: {
  title: string;
  sub?: ReactNode;
  actions?: ReactNode;
  steps?: Step[];
  stepsLabel?: string;
  figures?: ReactNode;
  main: ReactNode;
  side?: ReactNode;
}) {
  return (
    <Page>
      <PageHead title={title} sub={sub} actions={actions} />
      {steps && <Steps steps={steps} label={stepsLabel ?? title} />}
      {figures}
      <div className={cx("hd-two", !side && "hd-one")}>
        <div className="hd-stack">{main}</div>
        {side && <div className="hd-stack">{side}</div>}
      </div>
    </Page>
  );
}
