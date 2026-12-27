import type { ReactNode } from "react";
import { PageHead } from "../core/nav";
import { Section } from "../core/show";
import { Page } from "./page";

/** Settings in named groups with a list of them at the side. */
export function SettingsPage({
  title,
  groups,
  save,
}: {
  title: string;
  groups: { id: string; title: string; note?: ReactNode; body: ReactNode }[];
  save?: ReactNode;
}) {
  return (
    <Page>
      <PageHead title={title} />
      <div className="hd-settings">
        <nav aria-label={title}>
          {groups.map((g) => (
            <a
              key={g.id}
              href={`#${g.id}`}
              onClick={(e) => {
                const el = document.getElementById(g.id);
                if (el) {
                  e.preventDefault();
                  el.scrollIntoView({ block: "start" });
                  el.focus({ preventScroll: true });
                }
              }}
            >
              {g.title}
            </a>
          ))}
        </nav>
        <div className="hd-stack">
          {groups.map((g) => (
            <div key={g.id} id={g.id} tabIndex={-1} className="hd-settings-group">
              <Section title={g.title} note={g.note}>
                {g.body}
              </Section>
            </div>
          ))}
          {save}
        </div>
      </div>
    </Page>
  );
}
