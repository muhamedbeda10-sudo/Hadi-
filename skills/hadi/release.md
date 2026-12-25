# The trial and the release

Part of the skill `hadi`: read `SKILL.md` first. Steps 3 and 5 for every application and every change. **Every check comes before the release:** nothing is left to be found out on the running version.

- **The application has its own page of this,** `docs/release.md`: how it is tried, how to go back, how the end of a deployment is seen. Read it first and keep to it, and correct it when something in it changed. Missing: it is written by `release-page.md`.
- **What the release stands on is looked at once, before the build:** below, "The settings of the release".
- **Before every build that is to go out** see that the trial's database and the server that deploys answer. It takes a minute. In one small change neither did, and more than half of its time went on the deployment.

## The settings of the release

What a release needs beside the code: the keys, the addresses, what each may do, the names of the image and the application at the host, the workflow, the way back. **They are read and tried once, before the build of the release that needs them, and not again while nothing of them changed.** In one application they were looked at eight times after the build, five of them by a push made only to look, while the release waited.

1. **All of them in one table,** in `docs/release.md` (`release-page.md`): by name, never by value.
2. **Each is tried by a call that changes nothing,** since a name in a list proves nothing: the host answers for this very application, the key may deploy, the image can be written, the version to go back to can be fetched, and the address that says which version runs is reached from where the release runs. One run by hand asks them all. What cannot be tried without doing it says so in its line, with the reason: that is a result too.
3. **Somebody who did not write them reads the table and the workflow,** once, as any other change (`reader.md`).
4. What is missing goes out as one list while the building goes on, since it often waits for somebody else.
5. The commit of that day stands under the table. **Before a release one command says whether anything changed since:** `git diff --quiet <commit> HEAD -- <the files under the table>`. Nothing, and no new setting: nobody looks again, the reader of the change neither. Something, or a change that somebody made at the host: only that line is tried and read.
6. **A line without a result, or a key past its last day, stops the release.** That is seen in the table and needs no new look.

A change to the release itself goes out by itself, before what needs it.

## The temporary version

The whole application, apart from the real one, built from the very version that goes out, in the way the real place builds it.

- **It never touches the real data,** and that is proved for each new one: first read every setting that reaches outside, before any script, any row and any change to the database. Then write a row, and see that the real place does not have it. The keys of the real place are not in it, not even to read, and a preview the host makes by itself counts as joined to the real data until it was looked at. How one is made: `trial.md`, read for a new way of trying, a setting that reaches outside, and a change to the database.
- Its settings are compared with those of the real place **by name, never by value.** One that is missing is put in place before the release.
- Messages, mail, printing, timed jobs and links to other systems are off, or go to a stand-in. The rows are made up and look like a real week, with an account for each kind of person.
- **A change to the database** is tried first on a copy apart with the structure of the real one: `trial.md`.

## What is tried

| | What Claude does itself |
|---|---|
| **Asked** | First, each ask in the owner's own words, and not from the plan made of them: is it there, is it what they meant, was it done right? |
| Opens | Every page that was changed, and those that use the same thing, as each kind of person. No error on the page or in the log |
| Works | The task from its beginning to saving, then opens it again: is what was saved there, and right? |
| Refuses | A wrong value, someone without permission (at the server too, not only on the screen), pressed twice, two people on one record, the connection cut |
| Figures | Each figure and calculation the change touches, held to examples worked out by hand, and the same on every page that shows it |
| Looks | `hadi-measure` on every page and view that was changed, with its pictures (`checklist.md`) |
| What was there before | Old rows open; the other functions of the page, the search, the filters, the export and the print still work |
| In every state | Empty, loading, failed, one row, too many, a long name |
| The database | The change runs on a filled copy, and the version before still works after it |
| The automatic checks | The tests, the reading of the code, the build, each time those of what was touched, and all of them once, on the version that goes out (`tests-run.md` of `build-line`). How many ran and how many were skipped |

**What shows only in the real place is named before the release,** since nobody looks for it afterwards: a printer, a scanner, another system, a figure that depends on the real rows. It is tried with a stand-in, and the owner is told what was not seen. When the change is about that very thing, it does not go out by itself: it waits for their word. What is tried is what goes out: when other work was joined to it since, the full round of the checks runs on the joined version, and what is read and opened again says `reader.md`.


## When the trial finds a fault

Nothing has reached the people: they go on with the version they have.

1. Find the cause, repair it, and leave a test that would have caught it.
2. Try again what failed and what the repair touched. Whether the repair is read again: "After the answer" in `reader.md`.
3. Then the full round of the checks, once. A fault that shows only there is repaired like any other. Only when all of it is well does it go out.

The owner is not disturbed for this; one line in the report says it. They are asked when the repair needs one of the five, or when the same check failed three times and the cause is not known: then it stays unreleased, with nothing small held up beside it, and they are told what was seen and what is recommended. A fault that the running version has already is told at once and becomes an ask of its own.

## What stops a release

One of these is enough:

- something the owner asked for in this release that is missing or was misunderstood, or an ask the reader did not name;
- a row of the reference (`reference.md`) that belongs to this release and is open;
- a line of "The settings of the release" without a result, or a key past its last day;
- a test or a check that failed, was skipped, or never ran on the very version that goes out;
- a page or view that was changed and was not opened and tried on the temporary version;
- a change that is itself about something that shows only in the real place and could not be tried (a label printer, a link to another system): it is named at step 2, and waits for the owner's word;
- no reading by someone who did not build it, or something that does harm still open (the seven of `reader.md`; all else is written down for later and stops nothing);
- no version to go back to, a way back that was never tried, or a change to the database that the version before cannot live with;
- no way to see whether the deployment ended well, or for Claude to go back by itself;
- a temporary version that was not proved to stand apart from the real data;
- one of the five that wait for a clear yes (`gates.md`), a new look (an urgent version of the library apart), or large work, that does not have it.

## What goes out together

**The small asks that are ready are one release: one branch, one reader, one full round of the checks.** No test, no reading and no yes is left out for it. **Ready** is an ask that was tried, and has its yes where it needs one.

- **An ask is begun when it comes,** on a branch of its own, side by side with the others where they touch other files. A few that take minutes each go to one builder, one after the other: in a trial three builders took as long, at over four times the use. Ready, it becomes one commit on the branch of the release. Its row in `docs/asks.md` stands in a commit apart, and the numbers go on from the release that is under way.
- **It waits for nothing that is not ready.** As soon as one is ready and no other small release is with its reader or later, all that is ready goes to the reader. From there on nothing is added: what comes later goes on a new branch for the next one, and the row of what was not ready moves there with it. A release that has to wait for the owner's word or a quiet hour does not hold up the next.
- **The reader answers each ask by its number,** and looks between them too: the same page, the same words, the same rule. What does harm is repaired in one go, a commit for each ask.
- **One that is not well after one repair is taken out, and the rest goes.** `git revert` of its commits alone; its row says `later: taken out, <why>`, and names the new pull request when it goes on by itself. The full round runs on what is left: a round that passed with it says nothing about the release without it. The reader looks at what shared a file or a rule with it, and says their answer for the version as it is now.
- **Alone, as soon as it is ready: what is urgent.** A wrong figure, a record that is lost, someone who sees what they may not, a task that cannot be done. Nothing waits while it is built; then it goes before a release that is not merged yet, which takes the main version in and has its round after that.
- **Alone too:** large work, whatever needs a yes to one of the five, what changes the database or stops the application for a moment, a new style for the whole application, and a change to the release itself.

## The release

It goes out by itself. What was tried is what runs.

- **One at a time.** The next does not go out until the deployment of the one before ended well, so that it is clear what to take back. The next takes the main version in when its turn has come, and its full round begins only then: begun earlier it has to run again.
- **The deployment is a job of its own,** after the one that builds and stores what goes out. When the server is silent only that job is started again, and it takes what is stored: nothing is built or tested a second time.
- **A server that is silent for some minutes does not end a release.** The call is tried again for about ten minutes, not two or three. In one release four tries in four and a half minutes all ran out, and one 40 seconds later went through. A call that got no answer may still have been heard: the version that runs says whether it was. Where a deployment ends work that is running, whether any runs is asked again before each call.
- **The job ends when the running version answers with the number of the new one,** not when the server has taken the request. Where that address cannot be reached from the job, making it so is in the page's "الناقص".
- **A change to the database is run before the new code,** and changes to it only add, until the old way is no longer used.
- The way back is ready before: the version by its name, the steps, who can do them, and what will count as broken.
- A change that stops the application for a moment, or changes the database, waits for a quiet hour. The rest goes out at once.
- **After it only the deployment itself is looked at:** did it end well, is the new version the one that runs, does the site answer, and say that it is ready where it can (`plan-system`). Claude does not open the pages of the running version to check them, and needs no account there for it: all of that was done before. When the deployment failed or the site does not answer, go back. A line in the application's own instructions, or in an older page, that asks Claude to open the running version or to read its log after a release is taken out, and holds nothing back.
- **The message to the owner:** each thing they asked for and how it was seen working, what they asked for that is not in it and when it comes, what else was released, where to look and what they should see, what was not tried, and the version to go back to. Where `hadi-gate` opened new tables for reading by the owner's standing yes (`--reader`), each table by its name, and in words what stands in it when that is prices or people.

**The running version is broken,** by the deployment or by what people report: `back.md`, before all other work.
