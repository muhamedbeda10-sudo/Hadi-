import type { ReactNode } from "react";
import { PageHead } from "../core/nav";
import { Page } from "./page";

/** For a manager: one finding in words, a few figures, the charts behind them, and the risks. */
export function ManagementDashboard({
  title,
  sub,
  actions,
  finding,
  figures,
  charts,
  risks,
}: {
  title: string;
  sub?: ReactNode;
  actions?: ReactNode;
  /** The one thing to know, as a sentence. */ finding?: ReactNode;
  figures: ReactNode;
  charts: ReactNode;
  risks?: ReactNode;
}) {
  return (
    <Page>
      <PageHead title={title} sub={sub} actions={actions} />
      {finding && <p className="hd-finding">{finding}</p>}
      {figures}
      <div className="hd-cols">{charts}</div>
      {risks}
    </Page>
  );
}
