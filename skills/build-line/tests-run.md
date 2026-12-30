# Which checks run, and when

Part of the skill `build-line`, for small and large work alike. Nothing is left out; the same thing is not done twice.

| When | What runs | Where |
|---|---|---|
| While it is built, tried and repaired | **The change's own checks:** the tests of the files it touched and of what uses them, the reading of the code, and the browser tests of the pages it touched | Here, and on GitHub while the pull request is a draft |
| When the release goes to its reader, at the same moment, or, where another is ahead of it, once that one is merged; again after a repair | **The full round:** all that the repository has, on the very version that goes out | On GitHub, when the pull request is marked ready. What GitHub does not run of it runs here, on the commit that goes out, and the note says how many ran and how many were skipped |
| After the merge, when it changed no file | Nothing again. It is built, released and asked whether it answers | On the main version |

- **After a failure only what failed is run,** here, until it passes. When it was the full round that failed, that is repaired, read again as "After the answer" in `reader.md` of `hadi` has it, and the full round runs once more, since the version is a new one.
- **The own checks run here before the push,** the browser tests among them, with the database they need. A browser test that ran only on GitHub once cost a new application six red runs, one after the other. Vitest finds them by itself, `npx vitest run --changed origin/main`; for others name the folders and files.
- **A browser test waits for what has to be seen, and never for a number of seconds.** One that failed because the machine was slow is repaired so, and what else waits like it is looked for at the same time: in one release four of them failed two full rounds, and none had found a fault.
- **What the own checks do not see the full round does:** a test that reads a file without importing it, a rule kept in two places. So no change goes out without it, however small. Words in `.md` alone need none, unless a test reads them.
- **All that belongs to the change is pushed before it is marked ready,** the papers and the pictures too: a commit after it is a new version and asks for the full round again. The reader's remarks for later stand in their answer, and become rows of `docs/asks.md` with the next release.
- What passed on a version stands for that very version: the reader and the release look at the result and do not run it again. A version that only joins the main one is a new one.
- **The workflows on GitHub** that do this, and that do not test the same files again after a merge: `checks-github.md`, read when they are written or changed. Take the main version in before the pull request is marked ready: then the full round runs on what goes out, and not again after the merge.
