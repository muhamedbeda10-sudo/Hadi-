# The running version is broken

Part of the skill `hadi`, beside `release.md`.

Broken means: it does not open, a main task does not end, a record is lost or doubled, a figure is wrong, or people meet errors that were not there before. It is known from the deployment or from the people who work with it: what they report comes first of all other work.

1. **Go back to the version before, at once and without asking,** unless 3 applies. Repairing in the real place comes second. The database stays as it is: changes to it only add, so the version before works with it. On a branch from the main version, at the root of the repository: `git diff --binary --no-color --src-prefix=a/ --dst-prefix=b/ HEAD <the version before> -- . ':!docs' ':!.gitignore' ':!**/.gitignore' | git apply --index`, commit, merge. It brings back the code whole and leaves the papers, so that the asks and the fault stay on record. A file in the repository that holds real rows is left out in the same way (`':!data'`). It needs no reader. When the checks cannot run and people are held up it goes without them: for going back alone.
2. See that the deployment ended well and that who reported it can work again, and tell the owner: what happened, since when, whom it touched.
3. **Where going back would open a permission that the release closed,** go back with its closing left in, and see that it still refuses. **Where that cannot be done, or what people recorded would be lost,** do not go back. Switch the faulty part off, if that can be undone, tell the owner at once, and repair it before anything else.
4. Records that came out wrong are listed and not touched in the hurry. Correcting them is a step of its own, by `gates.md`: a copy that was brought back first.
   **What a delete took that should have stayed** is brought back from its copy, tried apart first, and beside what people wrote since, never over it.
5. Make the fault happen on the temporary version, repair it, and take the whole road again. Say what the trial lacked that let it through, and add that to the trial: it is the only net. What went back with it and was sound is the next small release, its rows in `docs/asks.md` with the new number, read and tested as any other; one of the five in it, or in the repair, goes by `gates.md` anew. It does not wait for the repair.
