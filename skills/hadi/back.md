# The running version is broken

Part of the skill `hadi`, beside `release.md`.

Broken means: it does not open, a main task does not end, a record is lost or doubled, a figure is wrong, or people meet errors that were not there before. It is known from the deployment or from the people who work with it: what they report comes first of all other work.

1. **Go back to the version before, at once and without asking.** Repairing in the real place comes second. The database stays as it is: changes to it only add, so the version before works with it. Where the application has `hadi-gate`: a branch from the main version, `back <the version>`, commit, `check`, merge, with `--unchecked "<what is broken>"` when the checks did not run. It takes the code back and leaves the papers, so that the fault can be counted. The button "Revert" of GitHub passes too, right after the release; later it may stop on a file of the record, and it takes the record away: the check says how to bring that back.
2. See that the deployment ended well and that who reported it can work again, and tell the owner: what happened, since when, whom it touched.
3. **Where going back would lose what people recorded,** do not go back. Switch the faulty part off, if that can be undone, and ask the owner at once.
4. Records that came out wrong are listed and not touched. Correcting them has its own yes.
5. Make the fault happen on the temporary version, repair it, and take the whole road again. Say what the trial lacked that let it through, and add that to the trial: it is the only net. What went back with it and was sound is the next small release, its rows in `docs/asks.md` with the new number, read and tested as any other. It does not wait for the repair.
