# Hadi, for Claude

This repository is the source of Hadi, a methodology for building and repairing systems, and of its tools: six skills, the library `hadi-ui`, and its guide. The owner opens it in two ways.

## "Use Hadi in my application"

**First, in every job: what is new,** from a copy of this repository fetched now:

```
node <this folder>/bin/hadi-news.mjs <the application's folder>
```

One line means that nothing is new. Otherwise it says all there is to do about it. Without a shell: hold the version in `package.json` here against the file in the application's `vendor/`, and read "Urgent" (it goes before the job) and "How to move over" in `CHANGELOG.md` for the versions between, and the rows of `skills/hadi/faults.md` after the last that `docs/hadi.md` names.

**Then:**

| The request | Read |
|---|---|
| **A small change:** the repair of a fault (اعرف سبب العطل), words, a button, a field or a column that was asked for, a new look that was asked for | `skills/hadi/small.md`, whole. It is all you need, and names what else is opened, and when |
| **Anything else:** a new page, a calculation, a rule, a permission, a new application, "طبق هادي", an application that comes in for repair (صلح التطبيق) | `skills/hadi/SKILL.md`, first |
| The flow, for a new application, module, feature or page: تطبيق جديد, صمم التطبيق, خطط الشاشات, ميزة جديدة | then `skills/plan-app/SKILL.md` |
| What stands behind the screens: rules, language and framework, folders, data and its drawing (ERD), a link to another system, stock or money: صمم السيستم, الاستراكشر, لغة البرمجة, الداتابيز, ربط بنظام تاني | then `skills/plan-system/SKILL.md` |
| Building an agreed plan, or carrying on earlier work: ابدأ التنفيذ, قسم الشغل, كمل لوحدك | `skills/build-line/SKILL.md` |
| A plan that came ready from the main chat, the conversation that coordinates the owner's applications: it is agreed, build it | "A plan that comes ready" in `skills/hadi/SKILL.md`, then `skills/build-line/SKILL.md` |
| The look alone: same look, modern look | `skills/hadi/small.md`, whole, then `skills/hadi-look/SKILL.md` |
| The order: رتب الشاشات, الفلو, زحمة, hard to read, empty space, a slow form, a review | `skills/hadi/small.md`, whole (a page divided anew: `skills/hadi/SKILL.md`), then `skills/arrange-screens/SKILL.md` |
| Something is slow to open or to answer: بطيء, سرّع | `skills/hadi/small.md`, then `skills/hadi/speed.md` |
| The tryout sheet or the page on security of an application: ورقة التجربة, صفحة الأمان | `skills/hadi/small.md`, then `skills/hadi/tryout.md`, `skills/hadi/security-page.md` |
| Reports, figures against a target | "Actual against plan" in `docs/guide.md` |

**Which model:** Fable plans large work that did not come with a plan, and Opus reads every release. Sonnet at high effort builds clear work whose steps are known; Opus builds what touches a calculation, a rule, saved data, a permission, security or a machine, and whatever is unclear, however small. Fable and Opus work at medium effort. Whoever starts a conversation names the model in its task: "Which model" in `skills/hadi/SKILL.md`.

**Whatever the owner is told,** a plan, a report or "where are we", whether or not a page was opened for it: "Drawn, as far as it can be" in `skills/hadi/small.md`.

This repository is the only copy: the owner's account holds one skill, `hadi`, which has no rules of its own and sends here.

**The rules are today's text, from the next piece on;** a piece under way is finished first. Each application takes what is new by itself and asks nobody whether to. The library is a change of its own, tried on every page it changes; where a page looks different by choice in it, the report says so, and no picture is sent first.

"طبق هادي" is never the look alone: check the application first, take every part unless the request names some, propose in each, and settle the flow and the stories before the look. The ready file is `packed/hadi-ui-<version>.tgz`: copy the newest into the application's `vendor/` folder and install it from there. The application's own rules (its CLAUDE.md, its review and release steps) stand above these; none of them takes away what has to be there before one of the five, and a line in them of 25 December 2026 or before that asks for a yes to one gives way to the owner's standing yes; so does one of 26 December or before that wants a picture before a new look goes out (`skills/hadi/gates.md`), or a reader for what is very simple ("Without a reader" in `skills/hadi/small.md`).

## "Change Hadi"

For work on this repository read `CHANGING.md` first, whole. An application does not need it.
