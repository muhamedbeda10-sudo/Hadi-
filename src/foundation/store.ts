import { createContext } from "react";

/** Where the application keeps what a person set for themselves: tables, their saved views, sizes, the menu. With one, nothing of it is kept in this browser. */
export interface HadiStore {
  /** What is kept under a name, or `undefined`. It is asked while the page is drawn, so it answers at once, from what was fetched before. */
  read: (key: string) => unknown;
  /** Told of every change, at each step of a drag too. Keep it for `read` at once, and send it to the server after a short wait. */
  write: (key: string, value: unknown) => void;
}
export const StoreContext = createContext<HadiStore | null>(null);
