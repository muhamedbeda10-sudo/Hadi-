# The gates

Part of the skill `hadi`: read `SKILL.md` first. What the gate of each station is stands in the table there.

## When the owner's rule is to go on

Some owners' general instructions say to carry on without waiting for them ("كمّل من غير ما تستنى"). Then a gate does not hold the line. It becomes a decision that is shown, and the work goes on:

1. Show the same page of findings, with what you decided, why, and what another answer would change. Where the person would choose among ways (the shape, the style, how the work is divided), show them all and go on with the one you recommend.
2. Write it in the record as "decided under the standing rule" with its date, so that it is told apart from what the person agreed.
3. Go on at once, in a way that can be taken back. An answer that comes later is worked in, and what it changes is said.

**Five things wait for a clear yes whatever the rule says,** a yes for each one, and silence is not a yes:

| Waits | For example |
|---|---|
| Deleting data | Rows, a table, files, a copy, the project at the host |
| A step with no way back | History that is rewritten, a message sent to people, a change to the real database that cannot be undone |
| Permissions | Who may see or do what, a key, a repository or a page opened to others |
| A new cost | A paid plan, a service, a larger size |
| A change to a calculation or a rule | A formula, a limit, a rounding, what is refused |

While one of them waits, everything that does not depend on it goes on. What only the person knows is still asked: a rule or a figure that was only assumed is never built on.

## The gates are kept by a program

What is only written can be forgotten on a busy day. `hadi-gate` stands in the application and refuses a merge while the record is short or a gate is open. Put it in with the first batch, or as the first step of work on an application that exists: `node <the Hadi folder>/bin/hadi-gate.mjs init --owner <the GitHub name whose yes counts>`, with `--go-on` where the owner has the standing rule, and `--merge-releases` where a merge goes straight to people. All of it: "The gates, checked" in `docs/integration.md` of the package.

From then on every piece of work is opened on the line, and each step is told to the program **when it happens**, never afterwards from memory: it takes the time itself.

| When | Say (`node .github/hadi-gate.mjs …`) |
|---|---|
| A piece begins: a plan, a batch, a repair, a short change | `new "<name>" --way new`, `existing`, `page`, `repair` or `short`. A batch says the plan it comes from: `--from L001`. A fault says what brought it: `--fault L002`, or `none` |
| A station begins | `start 3` |
| Its findings were shown, and the person is waited for | `ask 3` |
| The person said yes (1 to 5, and the plan in 6) | `yes 3 --by owner --says "<their words>"`; under the standing rule `--by rule` with what was decided |
| The list of tasks of a batch has its yes | `yes 6 …`, after the tasks are committed. It names what is missing: a task without "Done when" or feature, a feature that no task builds (`--later P004` when it is not in this batch), more than one batch (`--batch 2`). When the list changes, ask and say it again |
| A task is built and reviewed | `task T006`, one at a time, each with its own change, after those it waits for |
| A part was not chosen | `skip 4 --why "<their choice>"` |
| Stations 6 to 10 end | `pass 7 --note "<what was seen>"`; the release names the version to go back to: `pass 9 --back v1.4 --note "…"` |
| Something sends the work back | `start 3 --why "<what was missed>"`. A way back is no shame: hidden, it teaches nothing |
| One of the five that wait | `decide delete "<what, how many, which copy>"`, or `noway`, `permission`, `cost`, `rule`. Refused, or badly worded: `withdraw L002-D1 --why "…"`, then a new one |

- **The five need the owner's own hand on GitHub.** The program prints one line for each. Give the person the link of the pull request and that line to copy, and say in plain words what it allows. What the program finds by itself has to be named in the decision in its own words, `drop table parts`, beside the plain ones: a yes covers what it names and nothing more. A yes in the conversation is a yes, and lets you go on preparing; the merge opens with the comment. **Never write that comment yourself, in any way,** not even when the person asks: the program refuses what comes through Claude's connection to GitHub, but it cannot tell a tool that is signed in as the person on their own computer.
- **It sees what is written, not whether it is true.** It finds data deleted and permissions changed in `.sql` files, an agreed rule that reads differently, and a change to itself. The rest of the five is for you to say. A step taken outside a merge, such as deleting a project at the host, waits for the same comment first: `check --pr <number>`.
- **It says what it finds odd,** and does not refuse it, since nobody can put it right honestly afterwards: code committed while no station was open for it, stations and tasks told within a minute. Read those notes, and show them to the person with the result. A time that was told afterwards is left out of the measure.
- **It speaks on every push** to any branch, red for what is wrong already: code while no piece is open for building, a log written over. `init --stop` adds a stop before the first file of code in Claude Code. It is a reminder and no lock.
- Before a merge: `check`. To merge: `merge <number>`, and no other way, unless the repository's own rules hold the main version.
- Never write in `docs/line/` by hand, and never close a gate to make the check green.
