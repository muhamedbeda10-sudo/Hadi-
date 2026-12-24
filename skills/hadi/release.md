# The road to the release

Part of the skill `hadi`: read `SKILL.md` first. One road for every application and every change, small ones too, from the first line that is built until it runs in the real place. No step is jumped, and **every check comes before the release**: nothing is left to be found out on the running version.

| | Step | It ends when |
|---|---|---|
| 1 | **Claude opens it and tries it** on a temporary version of the whole application, apart from the real one, built from the very version that goes out | Each thing the person asked for was seen working, then every other line of "What is tried", or it says why a line is not needed |
| 2 | **A reviewer who did not build it** reads the person's own words, then the change, and opens that version too | Each ask is there as it was meant, and nothing is left that stops work, loses data or shows a wrong figure |
| 3 | **It is released,** by itself where the owner said that releases go out by themselves. Where they did not, ask first | The version that was tried is the one that runs |
| 4 | **The deployment ends well** | It says that it is finished, and the site answers. If not, Claude goes back to the version before |
| 5 | **The owner is told** what was released and what to look at, and may look at it on the running version | A remark is the next round of this road |

## Can it go out? Before the first line is built

What is missing at the host is found on the first day and not at the release: it often waits for somebody else, and it can be put right while the building goes on. For every piece that brings a new setting, and for the first release from a place, ask of each setting, key and address the release uses, by its name in the page below:

| Ask | It is not enough that | How it is seen |
|---|---|---|
| Is it there, and in its right place? | a list of names says so: a key kept as an open variable is "there" too | "Set" or "empty" for each name in each place, never a value |
| Is it the right kind of thing? | it is not empty: an id with a key pasted into it is set | Its form, answered yes or no |
| Does it open what it must? | the form is right | One reading with it that changes nothing, and the number that comes back: 200, 401, 404 |
| May it do the step itself, push, deploy, change the database? | it can read | What the host says of the right, or the same step in the place for trying. Where neither can be seen it is said, and not guessed |
| Is the version to go back to there? | a page names it | It is fetched |
| Is the switch on, and does nobody else release to the same place? | it was agreed | Read on the day |

All that is missing goes out as **one** list, each with its place and the exact name, to whoever can put it there (`gates.md`). A new key, right or cost waits for its yes. The look is asked again in one go when they say that it is done, and once more, quickly, before the release. Keep it as a workflow that is started by hand and prints only these answers, not as a commit that is made and taken back each time: on one release that was done eight times in under three hours, and an id that was wrong came out after the merge.

## What stops a release

One of these is enough, and no standing rule opens it:

- something the person asked for in this piece that is missing, was misunderstood, or has no proof;
- a row of the reference (`reference.md`) that belongs to this piece and is open;
- a test or a check that failed, was skipped, or never ran on the very version that goes out;
- a page or view that was changed and was not opened and tried on the temporary version, with a picture from there;
- a line of the list of remarks (S01 to S24) that the change broke or made worse, or that is broken on a page it built or arranged anew;
- a change that is itself about something that shows only in the real place and could not be tried (a label printer, a link to another system): it is named, and waits for the owner's word;
- no review by someone who did not build it, or a serious remark still open;
- no version to go back to, a way back that was never tried, or a change to the database that the version before cannot live with;
- no way to see whether the deployment ended well, or for Claude to go back by itself;
- a temporary version that was not proved to stand apart from the real data;
- one of the five that wait for a clear yes (`gates.md`), or a plan of large work, that does not have it.

## The temporary version

- **It never touches the real data.** It has a database of its own, made for the trial, with files and keys of its own. The keys of the real place are not in its settings, not even to read. A preview the host makes by itself for each change often takes the settings of the real place: until it was looked at, it counts as joined to the real data and is not used.
- **Proved in this order.** First read every setting that reaches outside: the database, the files, mail and messages, timed jobs, other systems, and the address the code falls back to when a setting is missing. Do it before any change to the database, any script and any row: with the wrong settings those would be written in the real place. Only then write a row, and see that the real place does not have it. Again for each new temporary version.
- **The very version that goes out.** It is built from the same code, in the way the real place builds it; the number of the commit may differ. Its settings are compared with those of the real place **by name, never by value:** one that is missing is found, and put in place, before the release. Where Claude cannot read the list of names there, the owner is asked for it once and it is kept in the page below, without values.
- **The structure of the real database.** A change to the database is tried first on a copy apart, which may be the trial's own database, that has the structure as it stands in the real place today, without its rows, and rows like the real ones in number and shape: as many, as long, as old, with the same gaps. Where the structure cannot be read there, all changes to the database run from the first one on an empty copy, and the owner is told that the two were not compared.
- **Made-up rows** that look like a real week, made by a script, old and odd ones among them, and an account for each kind of person. A copy of real data only with the names, prices and codes taken out, and after a yes for it.
- **Quiet towards the world.** Messages, mail, printing, timed jobs and links to other systems are off, or go to a stand-in.
- It may run on the machine Claude works on, or at the host. When it has an address, no page shows a row before sign-in, and in a public repository neither the address nor the accounts are written.
- On Claude's own machine it is taken away after the trial. At the host it stays for the next one: deleting anything there is a step with a yes of its own.

## What is tried

| | What Claude does itself |
|---|---|
| **Asked** | First of all, each ask in the person's own words, large or small: is it there, is it what they meant, was it done right? One line of proof for each ("Before the release" in `checklist.md`) |
| Opens | Every page that was changed, and those that use the same thing, as each kind of person. No error on the page or in the log |
| Works | The task from its beginning to saving, then opens it again: is what was saved there, and right? |
| Refuses | A wrong value, someone without permission (at the server too, not only on the screen), pressed twice, two people on one record, the connection cut |
| Figures | Each figure and calculation the change touches, held to examples worked out by hand, and the same on every page that shows it |
| Looks | The list of the owner's remarks, S01 to S24 in `checklist.md`, line by line, each with a picture or a measure |
| What was there before | Old rows open; the other functions of the page, the search, the filters, the export and the print still work |
| In every state | Empty, loading, failed, one row, too many, a long name |
| The database | The change runs on a filled copy, and the version before still works after it |
| The automatic checks | The tests, the reading of the code, the build, once on the version that goes out ("When tests run" in `build-line`). How many ran and how many were skipped |

**What shows only in the real place is named before the release,** since nobody looks for it afterwards: a printer, a scanner, another system, a figure that depends on the real rows. It is tried with a stand-in, and the owner is told what was not seen. When the change is about that very thing, it does not go out by itself: it waits for their word. What is tried is what goes out: when other work was joined to it since, the checks run again and the pages both of them touch are opened again.

## When the trial finds a fault

Nothing has reached the people: they go on with the version they have.

1. Find the cause, repair it, and leave a test that would have caught it.
2. Try again what failed, then the whole once. The reviewer reads what changed.
3. Only when all of it is well does it go out.

The owner is not disturbed for this; one line in the report says it. They are asked when the repair needs one of the five, or when the same check failed three times and the cause is not known: then it stays unreleased, and they are told what was seen and what is recommended. A fault that the running version has already is told at once and becomes a piece of its own.

## The release

- **One at a time.** The next does not go out until the deployment of the one before ended well, so that it is clear what to take back.
- The way back is ready before: the version by its name, the steps, who can do them, and what will count as broken.
- A change that stops the application for a moment, or changes the database, waits for a quiet hour. The rest goes out at once.
- **After it only the deployment itself is looked at:** did it end well, is the new version the one that runs, does the site answer, and say that it is ready where it can (`plan-system`). Claude does not open the pages of the running version to check them, and needs no account there for it: all of that was done before. When the deployment failed or the site does not answer, go back. A line in the application's own instructions, or in an older page, that asks Claude to open the running version or to read its log after a release is taken out, and holds nothing back.
- **The message to the owner:** each thing they asked for and how it was seen working, what they asked for that is not in it and when it comes, what else was released, where to look and what they should see, what was not tried, and the version to go back to. Where `hadi-gate` opened new tables for reading by the owner's standing yes (`--reader`), each table by its name, and in words what stands in it when that is prices or people.

## When the running version is broken

Broken means: it does not open, a main task does not end, a record is lost or doubled, a figure is wrong, or people meet errors that were not there before. It is known from the deployment or from the people who work with it: what they report comes first of all other work.

1. **Go back to the version before, at once and without asking.** Repairing in the real place comes second. The database stays as it is: changes to it only add, so the version before works with it. Where the application has `hadi-gate`: a branch from the main version, `back <the version>`, commit, `check`, merge, with `--unchecked "<what is broken>"` when the checks did not run. It takes the code back and leaves the papers, so that the fault can be counted. The button "Revert" of GitHub passes too, right after the release; later it may stop on a file of the record, and it takes the record away: the check says how to bring that back.
2. See that the deployment ended well and that who reported it can work again, and tell the owner: what happened, since when, whom it touched.
3. **Where going back would lose what people recorded,** do not go back. Switch the faulty part off, if that can be undone, and ask the owner at once.
4. Records that came out wrong are listed and not touched. Correcting them has its own yes.
5. Make the fault happen on the temporary version, repair it, and take the whole road again. Say what the trial lacked that let it through, and add that to the trial: it is the only net.

## Where an application cannot be tried this way yet

Making that possible is its first task, before the next feature. Fill in the page below and show it: a new cost, a new key and a change to how the real place gets its updates each wait for a yes. **Until then nothing is released by itself there.** A change is tried as far as possible, the report says "not tried apart from the real place" with what was not seen, and it goes out only on the owner's word, in a quiet hour, with the way back at hand.

## The page of an application

One page, in the owner's language, a real answer in every line. What is not known is written so, with who can tell. Prices are read on the host's own site that day. It is kept as `docs/release.md`; in a public repository without addresses, accounts and the values of settings. Where releases go out by themselves `hadi-gate` notes that it is missing or has a line with no answer, and does not refuse: keeping to it is the duty of who releases.

```md
# التجربة والنشر: <اسم التطبيق>

**الخلاصة:** <جاهز ينشر لوحده؟ أيوه أو لأ، وناقص إيه>

## الوضع النهارده
- بيستخدمه مين، وإمتى ساعات الهدوء:
- مكان التطبيق، ومكان البيانات:
- المستودع عام ولا خاص:
- التعديل بيوصل للمصنع إزاي، وبياخد كام دقيقة:
- المكتوب في تعليمات التطبيق عن الدمج والنشر، وهيتعدل لإيه:

## كلود بيفتحه ويجربه إزاي
| البند | الإجابة |
|---|---|
| النسخة المؤقتة بتشتغل فين، وبأنهي أمر | |
| اتبنت من نفس النسخة اللي هتنزل بالظبط؟ بنتأكد إزاي | |
| أسماء الإعدادات متقارنة بالنسخة الشغالة، من غير القيم؟ | <إمتى، وطلع إيه> |
| قاعدة بياناتها | <لوحدها، بنفس هيكل قاعدة المصنع النهارده، وبتتعمل إزاي> |
| البيانات اللي فيها | <بيانات متألفة شبه أسبوع حقيقي، بنفس العدد والشكل> |
| اتأكدنا إزاي إنها مش واصلة لبيانات المصنع | <اتشاف إيه، وإمتى> |
| نسخ المعاينة اللي الاستضافة بتعملها بتقرا بيانات مين | |
| حساب لكل نوع مستخدم | |
| الرسايل والمواعيد التلقائية والربط بأنظمة تانية | <مقفول، أو على بديل> |
| أهم المهام اللي بتتجرب كل مرة | |
| كل الصفحات اتراجعت على قايمة ملاحظات هادي (S01 لـ S24)؟ | <إمتى، وطلع إيه> |
| اللي بيبان في المصنع بس: بيتقال قبل النشر، ولو التعديل عنه هو نفسه يستنى كلمة صاحب التطبيق | <طابعة، قارئ باركود، نظام تاني> |

## الرجوع للنسخة اللي قبلها
- الخطوات، وبتاخد كام دقيقة، وكلود يقدر يعملها لوحده؟
- اتجربت قبل كده؟ إمتى:
- النسخة القديمة بتشتغل بعد تغيير قاعدة البيانات؟ اتشاف إزاي:

## نتيجة النشر نفسه
الفحص كله قبل النشر. هنا بس: النشر خلص، والموقع بيرد.
- بنعرف منين إن النشر خلص وإن النسخة الجديدة هي اللي شغالة:
- إيه اللي يتحسب عطل ونرجع بسببه:
- لو حد في المصنع لقى مشكلة: يبلّغ من زرار الإبلاغ في التطبيق لو موجود، أو لصاحب التطبيق على طول.

## الناقص
| الناقص | الحل | تكلفة، مرة أو في الشهر (المصدر والتاريخ) | مطلوب إيه من صاحب التطبيق، وفين |
|---|---|---|---|

## محتاج موافقة
كل سطر لوحده، ومفيش تنفيذ قبلها:
- تكلفة جديدة: <المبلغ>، أو «مفيش».
- مفتاح أو صلاحية جديدة: <بيوصل لإيه>، أو «مفيش».
- تغيير في طريقة وصول التعديلات للمصنع: <إيه، وبنرجع فيه إزاي>، أو «مفيش».
```
