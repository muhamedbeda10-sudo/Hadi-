# What goes out together

Part of the skill `hadi`, beside `small.md`. Read when several small asks are open at once, or one has to be taken out.

**The small asks that are ready are one release: one branch, one reader, one full round of the checks.** No test and no reading is left out for it. **Ready** is an ask that was tried, and, where the owner asked to see a picture of it, has their yes.

- **An ask is begun when it comes,** on a branch of its own, side by side with the others where they touch other files. A few that take minutes each go to one builder, one after the other. Ready, it becomes one commit on the branch of the release. Its row in `docs/asks.md` stands in a commit apart, and the numbers go on from the release that is under way.
- **It waits for nothing that is not ready.** As soon as one is ready and no other small release is with its reader or later, all that is ready goes to the reader. From there on nothing is added: what comes later goes on a new branch for the next one, and the row of what was not ready moves there with it. A release that waits for the owner's answer, a copy or a quiet hour does not hold up the next.
- **The reader answers each ask by its number,** and looks between them too. What is faulty is repaired in one go, a commit for each ask, and only that is read again: "Until it is right" in `small.md`.
- **One that is not right after one repair is taken out, and the rest goes.** `git revert` of its commits alone; its row says `later: taken out, <why>`, and names the new pull request: its rounds go on there at once, it goes out as soon as it is right, and the report names it, so that nothing disappears quietly. What cannot work without it is taken out with it. The full round runs on what is left, and the reader looks at what shared a file or a rule with it and says their answer for the version as it is now.
- **Alone, as soon as it is ready: what is urgent.** A wrong figure, a record that is lost, someone who sees what they may not, a task that cannot be done. It goes before a release that is not merged yet, which takes the main version in and has its round after that.
- **Alone too:** large work, each of the five (`gates.md`), what changes the database or stops the application for a moment, a new style for the whole application, and a change to the release itself.
