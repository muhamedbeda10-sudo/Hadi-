# Hadi, for Claude

This repository is the source of Hadi, a methodology for building and repairing systems, and of its tools: six skills, the library `hadi-ui`, and its guide. The owner opens it in two ways.

## "Use Hadi in my application"

**First, in every job, a small one too: what is new.** From a copy of this repository fetched now:

```
node <this folder>/bin/hadi-news.mjs <the application's folder>
```

One line means that nothing is new: go on. Otherwise it says what is new and all there is to do about it. Nobody sends an application a message, except for what is urgent, and it asks nobody whether to take what is new. Without a shell: hold the version in `package.json` here against the file in the application's `vendor/`, and read "Urgent" (it goes before the job) and "How to move over" in `CHANGELOG.md` for the versions between, and the rows of `skills/hadi/faults.md` after the last that `docs/hadi.md` names.

**The rules are today's text, from the next piece on.** A piece under way is finished first, on the ones it began with. The library is a change of its own, tried on every page it changes; where a page looks different by choice in it, the owner sees a picture first, unless "How to move over" says that they were shown it; what is urgent does not wait for that; it has a plan where it would divide a page anew. `hadi-gate` is not renewed for this: that waits for the owner. A line in an application's record that says its library is not to be renewed yet is older than the owner's word of 24 December 2026, that each application takes what is new by itself.

**Then** read the skill that fits and follow it, with the files beside it. This repository is the only copy: the owner's account holds one skill, `hadi`, which has no rules of its own and sends here.

| The request | Read |
|---|---|
| **Any change, in any application:** a button, a wording, a fault and its cause (اعرف سبب العطل), a page, a new application, "طبق هادي", an application that comes in for repair (صلح التطبيق) | `skills/hadi/SKILL.md`, first: the five steps every change takes. It names what else is read, and when |
| The flow, for a new application, module, feature or page: تطبيق جديد, صمم التطبيق, خطط الشاشات, ميزة جديدة. Also an application that has no `docs/design.md` | `skills/plan-app/SKILL.md` |
| What stands behind the screens: rules, language and framework, folders, data and its drawing (ERD), a link to another system, stock or money: صمم السيستم, الاستراكشر, لغة البرمجة, الداتابيز, ربط بنظام تاني | `skills/plan-system/SKILL.md` |
| Building an agreed plan task by task, or carrying on earlier work: ابدأ التنفيذ, قسم الشغل, كمل لوحدك | `skills/build-line/SKILL.md` |
| The look alone: same look, modern look, a new screen | `skills/hadi-look/SKILL.md` |
| The order: رتب الشاشات, الفلو, زحمة, hard to read, empty space, a slow form, a review | `skills/arrange-screens/SKILL.md` |
| Reports, figures against a target | "Actual against plan" in `docs/guide.md`, then both skills where they touch the page |

"طبق هادي" is never the look alone: check the application first, take every part unless the request names some, propose in each, and settle the flow and the stories before the look. The ready file is `packed/hadi-ui-<version>.tgz`: copy the newest into the application's `vendor/` folder and install it from there. The application's own rules (its CLAUDE.md, its review and release steps) stand above these.

## "Change Hadi"

For work on this repository read `CHANGING.md` first, whole. An application does not need it.
