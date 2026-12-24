# Faults that another application had

Part of the skill `hadi`. A fault that was repaired in one application and could stand in the others. `bin/hadi-news.mjs` shows each application the rows it has not looked for yet: look once, by reading, with the next job. What is found is repaired as a small change of its own, or told to the owner when it is larger. Then the last number goes into the application's `docs/hadi.md`.

A row comes in when the fault was seen or repaired in a real application, others may have it, and one search finds it. It has the next number and under 60 words, and neither names the application nor says anything of its data. A row is never renumbered.

| No. | Fault | Look for | Not a fault when | Test |
|---|---|---|---|---|
| H001 | Two people open one record and both save. The later one wipes out what the first wrote, and nobody is told | Every update of a record that names only its number, not the version or time that was read | One person alone can change it, or the change only adds to a sum | Read twice, save both: the second is refused with a clear message |
| H002 | An address that takes the name or path of a file gives any file of the server | Every place where a word from the address or the request becomes part of a path | The name is looked up in a list, never joined to a path | Ask for `../` and for a full path: refused |
| H003 | A text someone typed that begins with `=`, `+`, `-` or `@` runs as a formula when the exported file is opened in a spreadsheet | Every place that writes CSV, and what it does with a text's first sign | The column holds only numbers the program made | Export a row named `=1+1`: it is shown as text |
| H004 | After a merge the tests are left out because the pull request was green, though the main version had moved. The joined version was tested nowhere | Workflows that leave tests out by who merged or by the title of the commit | The files are compared, as `bin/hadi-tested.mjs` does | A merge after the main version moved runs everything |
