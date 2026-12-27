# Faster, until a number is reached

Part of the skill `hadi`. For "it is slow", and for giving an application its number. The figures stand in part 5 of its tryout sheet (`tryout.md`). An application that has no sheet yet writes it in the same change (`tryout.md`). When the repair is urgent, both figures stand in the pull request and the sheet comes with the next work.

1. **What does somebody wait for?** One action of one person: "I press Orders until I can read the first rows". **Moving inside the page is one too:** a long table scrolled down and sideways, with all its rows. "It is slow" may mean either, so measure both: a page that opens fast and drags under the hand is slow. Take the three main tasks and what people complain of, not the whole application.
2. **Measure before anything is changed,** with the program below: on the temporary version, built the way the real place builds it, as the person who sees most rows, with as many rows as there, and again with as many as there will be in two years. The figure is the ninth of ten in order, so that nine of ten are as quick or quicker. The first opening after a start is told beside it, measured once: run the program right after the start, and take its first line, which counts from the sign-in to the first page that can be used.
3. **The number.** After that you set it, marked "assumed", and go on without a question. To start from: a page opens or a search answers within one second, and what takes longer shows that it is at work. The report tells both figures, and a number of the owner's takes its place. It holds for the figure without the opening screen (step 4), unless the owner said otherwise.
4. **Find where the time goes** before you repair: the database, the server, the network, the drawing of the page. The largest part first. A guess is not a cause. **A screen that opens the application for a set time,** a logo that moves, hides all of it: the figure stays the same whatever is repaired under it. The program measures with it and without it. Repair the second; the sheet and the report give both. When only the opening screen is left, stop and tell the owner how long it makes everybody wait: whether it gets shorter is theirs to say.
5. **One change, then measure again in the same way.** Keep what gained more than two runs without a change differ, and take the rest out. Go on until the number is reached.
6. **Stop** when it is reached, or when three changes one after the other gained nothing. The number was the owner's own and is not reached, or what they complained of is still there: "Until it is right" in `small.md`. Say how far it came, what holds it, and what the rest would cost (`gates.md`).

**Never paid for speed:** a check, a permission or a protection; a row or a figure left out without a word; an older figure shown as if it were of now. One that is kept ready says its age, and what is decided on is read fresh. It is kept apart for each set of rights and never handed to somebody who may see less: a test opens it as the one who sees most, and then as one who may not. The result before and after is the same on the same rows, and a test says so.

**It stays reached.** A release that changes that page, or what it reads, measures it again. Slower than last time by more than two runs differ, or over a number that was reached: repaired before it goes out. The time is told and does not turn the checks red: their machine is slower on some days.

The report: from what to what, on how many rows, what brought it, and what the temporary version cannot show (the network of the factory, an old phone).

## The program

`speed.mjs`, beside this page. Copy it into the application as `scripts/speed.mjs` and write its upper part anew: the opening screen, the page that opens first, what somebody waits for, what moves, the sign-in. The lower part stays as it is. It looks for `playwright` from its own folder upwards: where `node_modules` is in `frontend/`, it stands in `frontend/scripts/`.

- **Name what only a real row has,** in one cell: "Loading" is a row too, "No orders in 2026" holds four digits, and "Nothing found for 1042" holds the number.
- **A line that says NOT MEASURED** tells why, and the others go on. NOTHING MEASURED: it did not get as far as the first line, and says where it stopped. A search word that finds nothing is one; a table that does not move sideways has no line for it.
- **A wait ends when it is drawn,** not when it is in the page: with a long table that is some hundred milliseconds later.
- **"Without the opening screen" stands there only when that screen was seen while measuring.** The program says when it was not seen: look at its name first. One that shows once in a session is in the time of the first page alone, and the other figures are free of it. When the program says that the screen stood in the second half too, that is one line in the report, and no figure is free of it: the number is held against the time without what the screen takes, and that is said.
- **Moving:** about 17 ms is as smooth as the screen, and from 50 ms on the hand feels it. Only the pictures in which the table moved are counted.
- The password comes from the environment and stands in no file.
