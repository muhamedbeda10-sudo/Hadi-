# An application that still runs hadi-gate

Part of the skill `hadi`. Read only where the application holds `.github/hadi-gate.mjs`, before the first line of code. Hadi asks for that check no longer, and it is put into no other application.

The copy there goes on until it is switched off by the owner's word. It goes by the pages of its own version and not by these, and it wants its steps from before the first line of code. Find the version in a full copy of Hadi (`git fetch --unshallow --tags` where it is not):

```
h=$(git hash-object <application>/.github/hadi-gate.mjs)
for t in $(git tag); do [ "$(git rev-parse -q --verify $t:bin/hadi-gate.mjs)" = "$h" ] && echo $t; done
git log --all --format=%h --find-object=$h -- bin/hadi-gate.mjs   # when no tag is printed: the last line
```

Any of the tags will do: `git show <tag>:skills/hadi/gates.md`, the pages it names, and the task files of `skills/build-line/SKILL.md`, all from that tag. Nothing found: the head of the copy lists its commands. Where the application holds only a few lines that call the shared check, ask the same of `bin/hadi-gate-shared.mjs`.

Up to 0.17.7 such a copy waits for the owner's comment on GitHub for a delete, a permission, a step with no way back and a rule: there it stays needed, although the owner's standing yes (`gates.md`) asks for none: the copy does not know it, and nobody writes that comment in the owner's place. Switching it off is itself a permission, and the copy asks for one last such comment. With it go the check that GitHub requires, which the owner takes off, and what `--stop` wrote in `.claude/settings.json`.
