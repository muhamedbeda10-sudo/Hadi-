/** The words of the way in. */
const en = { opens: (name: string) => `${name} opens` };
const ar: typeof en = { opens: (name) => `يفتح ${name}` };
export const ENTRANCE = { en, ar };
