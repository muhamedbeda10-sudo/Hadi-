import type { ReactNode } from "react";
import { Beside } from "../core/overlay";
import { Page } from "./page";

/** A list that fills the window: one strip, one toolbar, the table, and the details beside it. */
export function DataPage({
  title,
  strip,
  table,
  panel,
  name,
  panelWidth,
}: {
  /** Heard by a screen reader; the menu and the tabs already show it. */ title: string;
  /** Tabs or counts that filter. */ strip?: ReactNode;
  /** A `DataTable` with `fill`. */ table: ReactNode;
  panel?: ReactNode;
  /** Gives the panel's edge a grip, and keeps under this name how wide the person made it. */ name?: string;
  /** How wide the panel is until then, in pixels. Default: 400. */ panelWidth?: number;
}) {
  return (
    <Page fill>
      <h1 className="hd-sr">{title}</h1>
      {strip}
      <Beside panel={panel} name={name} width={panelWidth}>
        {table}
      </Beside>
    </Page>
  );
}
