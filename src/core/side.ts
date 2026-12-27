import { createContext } from "react";

/** What stands in `DrawnFirst` knows: its table is one press away, so a chart offers none of its own; and whether its side is the one in sight. */
export const Side = createContext({ inside: false, seen: true });
