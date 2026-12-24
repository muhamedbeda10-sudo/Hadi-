# A temporary version that is safe

Part of the skill `hadi`, beside `release.md`. Read when a way of trying is made or changed, when a setting that reaches outside changed, and for a change to the database.

- **It never touches the real data.** It has a database of its own, made for the trial, with files and keys of its own. The keys of the real place are not in its settings, not even to read. A preview the host makes by itself for each change often takes the settings of the real place: until it was looked at, it counts as joined to the real data and is not used.
- **Proved in this order.** First read every setting that reaches outside: the database, the files, mail and messages, timed jobs, other systems, and the address the code falls back to when a setting is missing. Do it before any change to the database, any script and any row: with the wrong settings those would be written in the real place. Only then write a row, and see that the real place does not have it. Again for each new temporary version.
- **The very version that goes out.** It is built from the same code, in the way the real place builds it; the number of the commit may differ. Its settings are compared with those of the real place **by name, never by value:** one that is missing is found, and put in place, before the release. Where Claude cannot read the list of names there, the owner is asked for it once and it is kept in `docs/release.md`, without values.
- **The structure of the real database.** A change to the database is tried first on a copy apart, which may be the trial's own database, that has the structure as it stands in the real place today, without its rows, and rows like the real ones in number and shape: as many, as long, as old, with the same gaps. Where the structure cannot be read there, all changes to the database run from the first one on an empty copy, and the owner is told that the two were not compared.
- **Made-up rows** that look like a real week, made by a script, old and odd ones among them, and an account for each kind of person. A copy of real data only with the names, prices and codes taken out, and after a yes for it.
- **Quiet towards the world.** Messages, mail, printing, timed jobs and links to other systems are off, or go to a stand-in.
- It may run on the machine Claude works on, or at the host. When it has an address, no page shows a row before sign-in, and in a public repository neither the address nor the accounts are written.
- On Claude's own machine it is taken away after the trial. At the host it stays for the next one: deleting anything there is a step with a yes of its own.

## Where an application cannot be tried this way yet

Making that possible is its first task, before the next feature. Fill in the page of `release-page.md` and show it: a new cost, a new key and a change to how the real place gets its updates each wait for a yes. **Until then nothing is released by itself there.** A change is tried as far as possible, the report says "not tried apart from the real place" with what was not seen, and it goes out only on the owner's word, in a quiet hour, with the way back at hand.
