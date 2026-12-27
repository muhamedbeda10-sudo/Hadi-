import type { ReactNode } from "react";
import { cx } from "../foundation/hooks";

/** The page's ground and margins. Every template stands in it. */
export function Page({
  children,
  fill,
}: {
  children: ReactNode;
  /** One table or board fills the window. */ fill?: boolean;
}) {
  return <div className={cx(fill ? "hd-fillpage" : "hd-page")}>{children}</div>;
}
