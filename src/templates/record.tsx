import type { ReactNode } from "react";
import { type Crumb, PageHead } from "../core/nav";
import { type Change, Facts, History, Section } from "../core/show";
import { Page } from "./page";

/** One record with its own address: what it is, how far it is, its parts, and what happened to it. */
export function RecordPage({
  title,
  sub,
  path,
  actions,
  notice,
  facts,
  children,
  history,
  historyTitle,
}: {
  title: string;
  sub?: ReactNode;
  path?: Crumb[];
  actions?: ReactNode;
  notice?: ReactNode;
  facts: { label: string; value: ReactNode }[];
  children: ReactNode;
  history?: Change[];
  historyTitle?: string;
}) {
  return (
    <Page>
      <PageHead named title={title} sub={sub} path={path} actions={actions} />
      {notice}
      <Facts items={facts} />
      {children}
      {history && (
        <Section title={historyTitle ?? ""}>
          <History changes={history} label={historyTitle ?? title} />
        </Section>
      )}
    </Page>
  );
}
