# Hadi, for Claude

This repository is the source of Hadi, a methodology for building and repairing systems, and of its tools: six skills, the library `hadi-ui`, and its guide. The owner opens it in two ways.

## "Use Hadi in my application"

**First, in every job, a small one too: what is new.** From a copy of this repository fetched now:

```
node <this folder>/bin/hadi-news.mjs <the application's folder>
```

One line means that nothing is new: go on. Otherwise it says which version is the newest, whether something in it is urgent, how to move over, and, when there are any, faults of other applications to look for once. That is all an application needs. Nobody sends it a message, except for what is urgent, and it asks nobody whether to take it.

- **The rules** are today's text, from the next piece on. **The library** is a small change of its own, tested and released in the application like any other: after the job that was asked, or beside it.
- **A piece under way is finished first.** What is marked urgent (it lost data, showed a wrong figure, or let in who may not) does not wait for that, nor for the job.
- **`hadi-gate` is not renewed for this.** That waits for the owner.
- A line in an application's record that says its library is not to be renewed yet is older than the owner's word of 24 December 2026, that each application takes what is new by itself. Another version in the first two numbers may change what people see: then it is a piece with its plan.
- Without a shell: hold the version in `package.json` here against the file in the application's `vendor/`, and read "Urgent" and "How to move over" in `CHANGELOG.md` for the versions between.

**Then** read the skill that fits and follow it, with the files beside it. This repository is the only copy: the owner's account holds one skill, `hadi`, which has no rules of its own and sends here.

| The request | Read |
|---|---|
| "طبق هادي", a new application from its idea, or work on one that exists: the whole way, with its stations and gates. Also an application that comes in for repair: صلح التطبيق | `skills/hadi/SKILL.md`, first |
| The station of the flow, for a new application, module, feature or page: تطبيق جديد, صمم التطبيق, خطط الشاشات, ميزة جديدة. Also an application that has no `docs/design.md` | `skills/plan-app/SKILL.md` |
| What stands behind the screens: rules, language and framework, folders, data and its drawing (ERD), a link to another system, stock or money: صمم السيستم, الاستراكشر, لغة البرمجة, الداتابيز, ربط بنظام تاني | `skills/plan-system/SKILL.md` |
| Building an agreed plan task by task, carrying on earlier work, or finding the cause of a fault: ابدأ التنفيذ, قسم الشغل, كمل لوحدك, اعرف سبب العطل | `skills/build-line/SKILL.md` |
| The look alone: same look, modern look, a new screen | `skills/hadi-look/SKILL.md` |
| The order: رتب الشاشات, الفلو, زحمة, hard to read, empty space, a slow form, a review | `skills/arrange-screens/SKILL.md` |
| Reports, figures against a target | "Actual against plan" in `docs/guide.md`, then both skills where they touch the page |

"طبق هادي" is never the look alone: check the application first, ask which parts to apply unless the request names them, propose in each, and settle the flow and the stories before the look. The ready file is `packed/hadi-ui-<version>.tgz`: copy the newest into the application's `vendor/` folder and install it from there. The application's own rules (its CLAUDE.md, its review and release steps) stand above these.

## "Change Hadi"

- One source for colours and sizes: `src/foundation/tokens.mjs`. The library carries one style, Hadi's own; another belongs to the application that chose it, as a `look`, and is not added here (the gallery has one example). The arrangement of an application is chosen in the process, not fixed here. A layer uses only the layers before it: foundation, core, modules, templates.
- This repository is public. No company names, item codes, customer names or real figures anywhere, the gallery and the tests included.
- Every string has English and Arabic. Write start and end, never left and right.
- When a version goes out, what may go out alone, and every place to update with it: `RELEASING.md`.
- Before a version: `npm run format`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run gallery:build && npm run test:use && npm run test:look`, `npm run build && npm run test:beside && npm run docs`, then `npm pack --pack-destination packed`, and keep only the newest file there. Write the change in `CHANGELOG.md`; a middle number may change props and says how to move over. Once the version is on `main` and its checks pass, the check workflow makes its tag and a release that holds the packed file, so do not tag by hand.
- When a rule in `docs/guide.md` changes, change it in the skills too. The lists a skill takes whole from the guide stand between `<!-- guide: Heading -->` and `<!-- /guide -->`: `npm run docs` writes them, and `npm run check:rules` fails when a skill is behind or names a component the package does not have. The skills are changed here and nowhere else: no text of one is offered to the owner to save. Something that has no shape in "Which shape for what" gets its component and its rule here, not in one application.
