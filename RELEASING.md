# Releases of Hadi

## When

**Remarks are gathered, and go out together.** Each release asks every application to look at what changed, so one that holds ten remarks costs them less than ten releases. A remark that is accepted waits on the branch of the next version, with its line in `CHANGELOG.md`. The version goes out when the owner asks, or when an application is waiting for something in it.

**What may go out alone, at once:**

- a fault that stops someone from working, loses or falsifies a record, or shows a wrong figure;
- a hole in the permissions, or a gate that lets through what it should refuse;
- what the owner asks to have now.

A new rule, a better text and a new component are not among them. Two sessions that both have a change ready put them into one version.

## Before

The commands and their order stand in `CLAUDE.md`, "Change Hadi". The change is reviewed by someone who did not write it. The branch is pushed, and `main` moves to it when `check` and `react-18` are green on that very commit. On `main` they are not run a second time on the same commit: the run finds the first one and goes on to the tag and the release. A run started again by hand does all of it.

**An application in the middle of a piece is not stopped by a change here.** It finishes on the rules it began with (`skills/hadi/gates.md`). So the skills on `main` may change at any time, and what the projects are told is the change and "from your next piece on". Only two things reach an open piece: the owner's word that is meant for it, and a hole that loses data, shows a wrong figure or lets in who may not, told by the name of the application and what to look for.

## The places to update, each time

| Place | What | When |
|---|---|---|
| This repository | `package.json` and its lock file, `CHANGELOG.md` with "How to move over", the file name in `README.md` and `README.ar.md`, `packed/`, and the skills with the guide | Every version |
| The skill in the owner's account | It holds no rules and reads from here | Only when `CLAUDE.md`, a skill or a folder it points to moves |
| The instructions of the Hadi project | What they say of how Hadi works | When a rule they repeat changed. The owner changes them: give the words |
| The owner's general instructions | The same | The same |
| The guide for the owner, "how to work with Hadi" | Ways, gates, which yes is enough where | When one of these changed |
| The projects of the applications | The number, what changes for them, what they have to do | Every version that touches them. Moving an application is its own decision |

In the result name each place: updated, or not needed and why. What was not done is said.
