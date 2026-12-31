# The page on security of an application

Part of the skill `hadi`: the shape of `docs/security.md`. It is read before a change to a sign-in, a permission, an address, a file or a key, and before `security-review`. An application that has none writes it with the first such change that is not urgent.

**Only what stands nowhere else.** The rules and the protections stand in parts 1 and 6 of `docs/system.md`, and who may do what where the application keeps it: the page points there and tells none of it again. An application without that file has one line here for each thing that is protected, and by what. Most pages are under twenty lines, and an empty table is left out.

```md
# Security: <application>
What is not named here was not looked at for this page. That it is missing does not say that it is safe.

Protected, and by what: parts 1 and 6 of docs/system.md. Who may do what: <the file or the page>.

## From whom
| Who, or what sends something in | What they must never see or do | Tried: what was sent, the answer, the date |
| Nobody signed in | Any row | The test "nobody gets a row" asks all 14 addresses: refused, 2026-01-02 |
| A worker | The prices | The list and the export of the orders, signed in as a worker: no price in the answer, 2026-01-02 |
| The file that is imported | Change an order that is closed | A file with a closed order: that line refused and named, 2026-01-02 |

## Not a worry
| What | Why | Look at it again when | The owner's word: where, date |
| A worker sees what another line has taken | It hangs on the wall of the hall | Names or prices are shown with it | |
```

- **A line says what was tried, and no more.** The last column holds what was sent to the server and what it answered, never what the code seems to do. "Every", "all" and "never" stand there only with the name of a test that goes through all of them. What was not tried has no line.
- **"Not a worry" is there so that nobody asks twice.** A line counts once a word of the owner's says so, an agreed rule or a message of theirs, and names it. The standing yes of `gates.md` is no such word: it says what may be done and not what was meant. Lines without one stand together in the report, each with the worst that could come of it, and are worries until the owner answered; the work does not wait for it.
- **It never holds** a row seen or changed by who may not, a record lost or doubled, a wrong figure, a key that others can read, or something the server does not check because the page hides it. It says what is so already, and gives nobody anything new. When its "again when" has come, the line no longer counts.
- **A weak spot that is found on the way** gets its row in `docs/asks.md`. One that does one of the seven of `reader.md` is told to the owner at once, any other in the report; whether it is closed now, asked about first or only proposed, `gates.md` says.
- **In a public repository nothing says that a weak spot is open.** It is described only in the conversation with the owner, and the report of each release tells them that it is still open, so that it is not lost. Its row in `docs/asks.md` names neither the place nor that it is a repair ("From the conversation of 2 January"), and is pushed together with the repair. On this page a line that already stands there is not touched until the repair runs, since taking it out would show the hole: it has its date, and says what was answered on that day. A new line that would not be true is not written, and nothing says that one is missing; so with a "Not a worry" that has no word of the owner's yet.
- **Its repair there** goes out alone and at once, with no draft before. The reader reads the commit where it was built, before it is pushed; after that only the checks stand between it and the real place. The commit, the test and the pull request say what is right ("a worker gets no prices") and not that it was otherwise. What `gates.md` wants told of before, and the reader's answer on it, stand in the conversation with the owner: the pull request names the permission, its ask and what holds after it, and the reader does not count the rest as missing. Once it runs in the real place, the line of this page gets its new date.
