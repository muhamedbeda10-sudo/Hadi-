import type { ReactNode } from "react";
import { PageHead } from "../core/nav";
import { Page } from "./page";

/** A question, the answer in words, the charts that show it, and the rows behind it. */
export function AnalyticsPage({
  title,
  filters,
  finding,
  charts,
  table,
}: {
  title: string;
  filters?: ReactNode;
  finding?: ReactNode;
  charts: ReactNode;
  table?: ReactNode;
}) {
  return (
    <Page>
      <PageHead title={title} />
      {filters && <div className="hd-row">{filters}</div>}
      {finding && <p className="hd-finding">{finding}</p>}
      <div className="hd-cols">{charts}</div>
      {table}
    </Page>
  );
}
