import type { ReactNode } from "react";
import type { DataTableProps } from "../core/table";
import { useHadi } from "../foundation/provider";

/** Words of a module in both languages. `words` from the application win. */
export function useWords<W extends Record<string, unknown>>(
  both: { en: W; ar: { [K in keyof W]: W[K] } },
  own?: Partial<W>,
): W {
  const { locale } = useHadi();
  return { ...(locale.toLowerCase().startsWith("ar") ? both.ar : both.en), ...own };
}
/** What every module table passes on to `DataTable`. */
export type TableRest<T> = Partial<Omit<DataTableProps<T>, "rows" | "columns" | "rowKey">>;
/** A name with a quiet line under it. */
export const Two = ({ top, sub }: { top: ReactNode; sub?: ReactNode }) => (
  <>
    {top}
    {sub && <small>{sub}</small>}
  </>
);
