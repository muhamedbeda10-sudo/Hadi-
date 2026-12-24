# When tests run

Part of the skill `build-line`. Nothing is left out; the same thing is not done twice.

- While building, the tests of what was touched. The whole once, on the version that is handed over. After a failure only what failed, then the whole once.
- **All that the repository runs can be run here,** the browser tests too, and is run before the push. A browser test that ran only there once cost a new application six red runs, one after the other.
- What passed on a version stands for that very version: the reader and the release look at the result and do not run it again. A new commit, also one that only joins the main version, is a new version; the one exception is the merge below.
- On GitHub the workflow may be built so that a run which finds that its very commit passed already on a push, with no other run of it that failed or still goes on, ends green by itself and says so. It does not end "skipped": `merge` takes that for a check that never ran. A pull request tests a joined version and always runs, and so does a run started again by hand. When the question fails, everything runs.
- **After a merge the same files are not tested again.** `bin/hadi-tested.mjs` is copied into the application's `.github/`. In each job that tests the main version it is the first step after the checkout, with an `id`: `node .github/hadi-tested.mjs "<check>" "<another check>"`, each name as GitHub shows it, with `GH_TOKEN` and leave to read contents, checks and pull requests. Every later step that only tests has `if: steps.<id>.outputs.passed != 'yes'`, so the job ends green and is not skipped; the steps that build and release always run. It says yes only when the pull request was made against the main version from the start and held all of it, the merge changed no file, and each named check passed there. In every other case, a run by hand among them, everything runs.
  - The job has to do the same on a pull request as on the main version. The version that goes out is built on the main version, with the real place's settings.
  - Take the main version in before the review: then what was read and tried is what goes out, and nothing runs twice.
  - It was tried against a stand-in, not yet in a workflow on GitHub. At the first merge see that the tests ran on the pull request, and that the files are the same: `git diff --quiet <merge> <head of the pull request>`.
- Checks that do not need each other run at the same time.
