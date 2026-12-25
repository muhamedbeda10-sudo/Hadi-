/**
 * How `hadi-gate` of 25 December 2026 (0.17.7) read a file of docs/line, copied and not kept up: an application that goes back to it
 * has to be able to read what this version wrote.
 */
const STATIONS =
  ", the idea, the scope, the ground, the flow, the model, the build, the tests, the review, the release, the remarks".split(
    ", ",
  );
/** What waits for a yes whatever the standing rule says. */
const KINDS = {
  delete: "deleting data",
  noway: "a step with no way back",
  permission: "permissions",
  cost: "a new cost",
  calculation: "a change to a calculation",
  rule: "a change to a rule",
};
/** What a yes from the conversation opens too. It can be taken back, or is paid by the owner's own hand. */
const CHAT = ["cost", "calculation"];
const PLAN = [1, 2, 3, 4, 5],
  BUILD = [6, 7, 8];
/** The stations each way must pass before its change may be merged. */
const WAYS = { new: [...PLAN, ...BUILD], existing: [...PLAN, ...BUILD], repair: BUILD, page: BUILD, short: BUILD };
const planned = (way) => WAYS[way][0] === 1;
/** The ways whose yes in station 6 is a yes to saved tasks. */
const lists = (way) => planned(way) || way === "page";
const PIECE = /^L\d{3,}$/,
  TASK = /^T\d{3,}$/;

class Stop extends Error {}
const stop = (say) => {
  throw new Stop(say);
};
/** The step of the one way that a station belongs to, in the words of `skills/hadi/SKILL.md`. */
const step = (n) =>
  n < 6
    ? "step 2, understood"
    : n < 8
      ? "step 3, built and tried"
      : n < 9
        ? "step 4, read by another"
        : "step 5, released";
const named = (n) => `${step(n)}: station ${n} (${STATIONS[n]})`;

/** Reads the log of a piece from its first line and says where it stands. A step that could not have happened stops it. */
export function replay(piece) {
  const s = {
    stack: [],
    said: {},
    reviews: 0,
    closed: {},
    agreed: false,
    sheet: null,
    list: null,
    batch: null,
    building: false,
    built: [],
    returns: [],
    tasks: [],
    decisions: [],
    byRule: 0,
    work: {},
    wait: {},
    waiting: false,
    released: null,
  };
  if (!PIECE.test(piece.piece ?? "")) stop("its number is not like L001");
  if (!WAYS[piece.way]) stop(`its way is not one of ${Object.keys(WAYS).join(", ")}`);
  if (!Array.isArray(piece.log)) stop("it has no log");
  if (typeof piece.name !== "string" || !piece.name.trim()) stop("it has no name");
  const now = () => s.stack.at(-1);
  let last = time(piece.opened, "opened");
  /** Code is written for a page or a model to look at, after the yes to the plan, and while tests and review find something. */
  const building = () => (now() === 6 ? s.agreed || !lists(piece.way) : now() > 3 && now() < 9);
  const spend = (t) => {
    if (building()) s.built.push([last, t]);
    if (now()) {
      const to = s.waiting ? s.wait : s.work;
      to[now()] = (to[now()] ?? 0) + t - last;
    }
    last = t;
  };
  const close = (n, how) => {
    if (now() !== n) stop(`${named(n)} is not the open one`);
    s.closed[n] = how;
    s.stack.pop();
    s.waiting = false;
  };
  const why = (e, key) => (typeof e[key] === "string" && e[key].trim() ? e[key] : stop(`"${key}" is empty`));
  piece.log.forEach((e, i) => {
    try {
      const n = e.station,
        t = time(e.at, "at");
      if (t < last) stop("its time is before the one above it");
      if (["start", "ask", "yes", "skip", "pass"].includes(e.do) && !(Number.isInteger(n) && n >= 1 && n <= 10))
        stop("the station is a number from 1 to 10");
      spend(t);
      if (e.do === "start") {
        if (s.stack.includes(n)) stop(`${named(n)} is open already`);
        const back = s.closed[n] || (now() && n < now());
        if (back) {
          why(e, "why");
          s.returns.push(n);
          // What was tested and reviewed before the way back is tested and reviewed again.
          for (const m of [7, 8, 9]) if (m > n) delete s.closed[m];
          s.stack = s.stack.filter((m) => m < 7 || m < n);
          delete s.closed[n];
        } else {
          if (now()) stop(`${named(now())} is open`);
          const open = WAYS[piece.way].find((m) => m < n && (m > 5 || !piece.from) && !s.closed[m]);
          if (open) stop(`${named(open)} comes before it`);
          if (n > 8 && !s.closed[8]) stop(`${named(8)} comes before it`);
        }
        s.stack.push(n);
        s.waiting = false;
      } else if (e.do === "ask") {
        if (now() !== n) stop(`${named(n)} is not the open one`);
        s.waiting = true;
      } else if (e.do === "yes") {
        if (n > 6) stop(`${named(n)} is closed with "pass"`);
        if (e.by !== "owner" && e.by !== "rule") stop('"by" is owner or rule');
        why(e, "says");
        if (e.by === "rule" && n === 6 && e.sheet >= 3 && piece.way !== "short")
          stop("the plan of large work gets the owner's own yes, also where a standing rule says to go on");
        if (e.by === "rule") s.byRule++;
        if (n < 6) close(n, e.by);
        else {
          if (now() !== 6) stop(`${named(6)} is not the open one`);
          if (e.tasks !== undefined) {
            if (!Array.isArray(e.tasks) || !e.tasks.length || e.tasks.some((no) => !TASK.test(no)))
              stop('"tasks" is a list such as T001, T002');
            s.list = e.tasks;
            s.batch = e.batch ?? null;
          }
          // The pages and views that were shown for this yes.
          if (e.views !== undefined && !Array.isArray(e.views)) stop('"views" is a list of names');
          s.views = e.views;
          // The rows of the reference that were this piece's then.
          if (e.rows !== undefined && !Array.isArray(e.rows)) stop('"rows" is a list of numbers');
          s.rows = e.rows;
          if (e.sheet !== undefined && !(Number.isInteger(e.sheet) && e.sheet > 0)) stop('"sheet" counts from 1');
          s.sheet = e.sheet ?? 1;
          s.agreed = true;
          s.waiting = false;
        }
      } else if (e.do === "skip") {
        if (n > 5) stop(`${named(n)} is never left out`);
        if (piece.way === "new") stop("a new application leaves no station out");
        if (now() || s.closed[n]) stop(`${named(n)} cannot be left out now`);
        why(e, "why");
        s.closed[n] = "skipped";
      } else if (e.do === "task") {
        if (!TASK.test(e.task ?? "")) stop("a task is like T006");
        if (now() !== 6 || !s.agreed) stop("a task is done inside station 6, after the yes to its plan");
        const before = s.tasks.findLast((x) => x.task === e.task && x.mark === e.mark);
        // Said once more only to say what keeps it out of sight.
        if (before && e.hidden) before.hidden = why(e, "hidden");
        else s.tasks.push({ task: e.task, mark: why(e, "mark"), at: t, bare: e.instead, hidden: e.hidden });
      } else if (e.do === "pass") {
        if (n < 6) stop(`${named(n)} is closed with "yes"`);
        why(e, "note");
        if (n === 6 && piece.way !== "short" && !s.agreed) stop("the plan of station 6 has no yes");
        if (n === 8) s.reviews += !!why(e, "mark");
        if (n === 9) {
          why(e, "back");
          s.released ??= t;
        }
        // A note from before the third edition was not asked about the asks.
        s.said[n] = e.sheet >= 3 ? e.note : null;
        close(n, e.mark ?? "passed");
      } else if (e.do === "decide") {
        if (!KINDS[e.kind]) stop(`the kind is one of ${Object.keys(KINDS).join(", ")}`);
        if (e.id !== `${piece.piece}-D${s.decisions.length + 1}`) stop("the numbers of its decisions do not follow");
        s.decisions.push({ id: e.id, kind: e.kind, what: why(e, "what") });
      } else if (e.do === "withdraw" || e.do === "agree") {
        const d = s.decisions.find((x) => x.id === e.id && !x.withdrawn) ?? stop(`there is no decision ${e.id}`);
        if (e.do === "withdraw") d.withdrawn = !!why(e, "why");
        else if (CHAT.includes(d.kind)) Object.assign(d, { says: why(e, "says"), agreed: e.at });
        else
          stop(
            `${KINDS[d.kind]} needs the owner's own comment on GitHub: a yes from the conversation does not open it`,
          );
      } else stop(`"${e.do}" is no step`);
    } catch (error) {
      if (!(error instanceof Stop)) throw error;
      stop(`line ${i + 1} of its log: ${error.message}`);
    }
  });
  s.building = building();
  if (s.building) s.built.push([last, Infinity]);
  s.open = now() ?? null;
  s.last = last;
  return s;
}
const time = (text, name) => {
  const t = typeof text === "string" && /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(text) ? Date.parse(text) : NaN;
  return Number.isNaN(t) ? stop(`"${name}" is no time`) : t;
};
