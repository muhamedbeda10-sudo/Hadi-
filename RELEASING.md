# Releases of Hadi

## When

**Once a week, on Thursday, after the weekly measure of the applications.** All that was gathered goes out together: remarks, rules, texts and components, the texts on `main` as well as a version. The owner's word, 24 December 2026; the first one is 31 December. What is ready before waits on the branch of the next version, with its line in `CHANGELOG.md`. Two sessions that both have a change ready put them into one.

**Only a serious fault goes out at once:** one that loses or falsifies a record, shows a wrong figure, or opens a permission. That is what **Urgent** means in `CHANGELOG.md`.

## A new look in the library

What looks different by choice, on any page of an application, comes from an ask of the owner's, here or in an application. Anything else is off until an application gives it. **It goes out without a picture being sent to them,** by their word of 26 December 2026; only when they asked to see pictures of it does it wait for their yes ("Asked once, at the start" in `skills/hadi/gates.md`). The reader looks at the gallery before and after, light and dark. "How to move over" says what looks different and where, since an application reads that paragraph and tells it in its report.

## Before

The commands and their order stand in `CHANGING.md`. The change is reviewed by someone who did not write it. The branch is pushed, and `main` moves to it when `check` and `react-18` are green on that very commit. On `main` they are not run a second time on the same commit: the run finds the first one and goes on to the tag and the release. A run started again by hand does all of it.

**An application in the middle of a piece is not stopped by a change here.** It finishes on the rules it began with (`skills/hadi/gates.md`). Each application reads today's text at its next piece. Only two things reach an open piece: the owner's word that is meant for it, and a hole that loses data, shows a wrong figure or lets in who may not, told by the name of the application and what to look for.

## What an application needs stands in the change itself

An application takes what is new by itself, at its next job, and reads nothing but what `bin/hadi-news.mjs` prints for it. So each version says in `CHANGELOG.md`, each in one paragraph with its lists and code (no empty line inside the code, the text after the bold words):

- **`**How to move over:**`** what the application changes for the library: props, its own css that can go, temporary lines that can go. It is complete: nothing about it stands only in a conversation. "Nothing to do." is an answer.
- **`**Urgent:**`** only for a release that ends a loss of data or a wrong figure, or closes a permission that stood open: what happens, in which versions, and what an application does today that cannot take it at once. It is in the result for the owner too, in those words. What is only better is never urgent: an application would stop reading the word.

## The places to update, each time

| Place | What | When |
|---|---|---|
| This repository | `package.json` and its lock file, `CHANGELOG.md` with "How to move over" and what is urgent, the file name in `README.md` and `README.ar.md`, `packed/`, and the skills with the guide | Every version |
| The skill in the owner's account | It holds no rules and reads from here | Only when `CLAUDE.md`, a skill or a folder it points to moves |
| The instructions of the Hadi project | What they say of how Hadi works | When a rule they repeat changed. The owner changes them: give the words |
| The owner's general instructions | The same | The same |
| The guide for the owner, "how to work with Hadi" | Ways, gates, which yes is enough where | When one of these changed |
| The projects of the applications | Nothing is sent: each finds it here at its next job (`bin/hadi-news.mjs`) | Only what is urgent is told to them too: the conversation that coordinates carries it, and sees that it is in |

In the result name each place: updated, or not needed and why. What was not done is said.
