# The trial and the release

Part of the skill `hadi`: read `small.md` first. Steps 3 and 5 in full: for large work, and for what is not as usual in a small one. **Every check comes before the release:** nothing is left to be found out on the running version.

**The application has its own page of this,** `docs/release.md`: how it is tried, how to go back, how the end of a deployment is seen. Read it first, keep to it, and correct it when something in it changed. Missing: it is written by `release-page.md`.

## The settings of the release

What a release needs beside the code: the keys, the addresses, what each may do, the image and the application at the host, the workflow, the way back. **They are read and tried once, before the build of the release that needs them, and not again while nothing of them changed.** In one application they were looked at eight times after the build, while the release waited.

1. **All in one table,** in `docs/release.md`: by name, never by value.
2. **Each is tried by a call that changes nothing,** since a name in a list proves nothing: the host answers for this very application, the key may deploy, the image can be written, the version to go back to can be fetched, and the address that says which version runs is reached from where the release runs. One run by hand asks them all. What cannot be tried without doing it says so in its line.
3. **Somebody who did not write them reads the table and the workflow,** once.
4. The commit of that day stands under the table. Before a release: `git diff --quiet <commit> HEAD -- <the files under the table>`. Nothing, and no new setting: nobody looks again. Something, or a change that somebody made at the host: only that line is tried and read.
5. **A line without a result, or a key past its last day, stops the release.**

Before every build that is to go out see that the trial's database and the server that deploys answer. It takes a minute. A change to the release itself goes out by itself, before what needs it.

## The temporary version

The whole application, apart from the real one, built from the very version that goes out, in the way the real place builds it.

- **It never touches the real data,** and that is proved for each new one: first read every setting that reaches outside, before any script, any row and any change to the database. Then write a row, and see that the real place does not have it. The keys of the real place are not in it, not even to read, and a preview the host makes by itself counts as joined to the real data until it was looked at. For a new way of trying, a setting that reaches outside and a change to the database: `trial.md`.
- Its settings are compared with those of the real place by name. One that is missing is put in place before the release.
- Messages, mail, printing, timed jobs and links to other systems are off, or go to a stand-in. The rows are made up and look like a real week, with an account for each kind of person.

## What is tried

Part 3 of `small.md`, and in large work all of this, by Claude:

| | |
|---|---|
| **Asked** | First, each ask in the owner's own words, and not from the plan made of them: is it there, and is it what they meant? |
| Opens and works | Every page that was changed, and those that use the same thing, as each kind of person. The task from its beginning to saving, then opened again. No error on the page or in the log |
| Refuses | A wrong value, someone without permission (at the server too), pressed twice, two people on one record, the connection cut |
| Figures | Each one the change touches, held to examples worked out by hand, and the same on every page that shows it |
| Looks, in every state | `hadi-measure` on every page and view that was changed (`checklist.md`): empty, loading, failed, one row, too many, a long name |
| What was there before | Old rows open; the other functions of the page, the search, the filters, the export and the print still work |
| The database | The change runs on a filled copy, and the version before still works after it |
| The checks | Those of what was touched each time, all of them once, on the version that goes out (`tests-run.md` of `build-line`) |

**What shows only in the real place is named before the release:** a printer, a scanner, another system, a figure that depends on the real rows. It is tried with a stand-in, and the owner is told what was not seen. When the change is about that very thing, it waits for their word; where this was known at the start it is asked there, and the answer is that word. One of the five that was tried as `gates.md` has it, on a copy or on made-up rows, counts as tried; only a printer, a scanner or a link to another system that the change itself builds or alters still waits.

**When the trial finds a fault** nothing has reached the people. Find the cause, repair it, leave a test that would have caught it, and try again what failed and what the repair touched. One line in the report says it. It goes on until it is right (`small.md`, step 4). A fault that the running version has already is told at once and becomes an ask of its own.

## What stops a release

One of these is enough:

- something the owner asked for in it is missing or was misunderstood (one that needs a page and says so in its row, where the reader agrees, apart), an ask the reader did not name (what goes without a reader, apart), or an open row of the reference (`reference.md`) that belongs to it;
- a test or a check that failed, was skipped, or never ran on the very version that goes out;
- a page or view that was changed and was not opened and tried on the temporary version, or a temporary version that was not proved to stand apart from the real data (the owner's word by `trial.md` for an application that has none yet, apart);
- no reading by someone who did not build it (what "Without a reader" in `small.md` names, apart), something that does harm or a fault still open (`reader.md`; what it calls later stops nothing), a finish line that does not pass, or a file changed after it that had to be read again and was not;
- one of the five without what `gates.md` wants before it, or a new look that nobody asked for (a look that comes with a version of the library, as its "How to move over" says, apart), or large work or a picture the owner asked to see without their yes (an urgent version of the library apart; a plan that came ready has it);
- a change about something that shows only in the real place and could not be tried, without the owner's word for it (one of the five, tried as `gates.md` has it, apart, but not such a printer, scanner or link);
- a line of "The settings of the release" without a result;
- a line missing in its proof (`small.md`, step 5), or something in it that people will see and that belongs to nothing `reader.md` names in its part 1;
- no version to go back to (a step with no way back that has what `gates.md` wants apart), a way back that was never tried, a change to the database that the version before cannot live with, or no way for Claude to see how the deployment ended and to go back, or do step 3 of `back.md`, by itself.

## The release

It goes out by itself. What was tried is what runs.

- **One at a time.** The next does not go out until the deployment of the one before ended well. It is read as soon as it is finished. It takes the main version in once the one before is merged, and its full round begins then: begun earlier the round has to run again. **Two or more that are finished and wait go out as one:** "No queue of finished work" in `together.md`.
- **The deployment is a job of its own,** after the one that builds and stores what goes out. When the server is silent only that job is started again; first see that the main version is not newer by now, since a run started again keeps its old commit: then only the newest is deployed, once its own round is green. The call is tried again for about ten minutes; one that got no answer may still have been heard, and the version that runs says whether it was. Where a deployment ends work that is running, whether any runs is asked again before each call.
- **The job ends when the running version answers with the number of the new one,** not when the server has taken the request. Where that address cannot be reached from the job, making it so is in the page's "الناقص".
- **A change to the database is run before the new code,** and only adds, until the old way is no longer used.
- The way back is ready before: the version by its name, the steps, and what will count as broken.
- What stops the application for a moment, or changes the database, waits for a quiet hour. The rest goes out at once.
- **After it only the deployment itself is looked at:** did it end well, is the new version the one that runs, does the site answer. Claude does not open the pages of the running version to check them, and needs no account there for it; an older line in the application's own instructions that asks for it is taken out. When the deployment failed or the site does not answer, go back.
- **The message to the owner,** when all that was agreed is finished (`gates.md`): each thing they asked for and how it was seen working, what they asked for that is not in it and when it comes, what else was released, a line by itself for each of the five (`gates.md`), where to look, what was not tried, and the version to go back to.

**The running version is broken,** by the deployment or by what people report: `back.md`, before all other work.
