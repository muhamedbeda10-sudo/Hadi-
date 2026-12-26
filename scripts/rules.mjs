// Keeps the skills in step with the guide. A skill repeats some of the guide's rules so that it works alone;
// those lists are copied from the guide here and never typed twice.
//   node scripts/rules.mjs           writes the guide's lists into the skills (npm run docs does it)
//   node scripts/rules.mjs --check   fails when a skill is behind the guide, when the guide or a skill names something the package does not have,
//                                    or when a page of a skill is too long to be read whole
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { PIECES } from "../bin/hadi-check.mjs";

const at = (p) => new URL(`../${p}`, import.meta.url);
const read = (p) => readFileSync(at(p), "utf8");
const check = process.argv.includes("--check");
const guide = read("docs/guide.md");
const folders = readdirSync(at("skills"));
// SKILL.md and the files it sends to.
const skills = folders.flatMap((d) =>
  readdirSync(at(`skills/${d}`))
    .filter((f) => f.endsWith(".md"))
    .map((f) => `skills/${d}/${f}`),
);

/** The numbered list of one part of the guide. */
function list(heading) {
  const part = guide.split(/\n(?=## )/).find((p) => p.startsWith(`## ${heading}\n`));
  if (!part) throw new Error(`The guide has no part "${heading}"`);
  const lines = part.split("\n").filter((l) => /^\d+\. /.test(l));
  if (!lines.length) throw new Error(`The guide's "${heading}" has no numbered list`);
  return lines.join("\n");
}

// 1. The lists a skill takes from the guide stand between <!-- guide: Heading --> and <!-- /guide -->.
const behind = [];
for (const file of skills) {
  const was = read(file);
  const now = was.replace(
    /<!-- guide: (.+?) -->\n[\s\S]*?<!-- \/guide -->/g,
    (_, heading) => `<!-- guide: ${heading} -->\n${list(heading)}\n<!-- /guide -->`,
  );
  if (now === was) continue;
  if (check) behind.push(file);
  else writeFileSync(at(file), now);
}

// 2. A component named in the guide or in a skill is one the package has.
const sources = (dir) =>
  readdirSync(at(dir), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sources(`${dir}/${e.name}`) : /\.(tsx?|mjs)$/.test(e.name) ? [read(`${dir}/${e.name}`)] : [],
  );
const has = new Set(
  sources("src").flatMap((s) => [...s.matchAll(/export (?:function|const|interface|type) (\w+)/g)].map((m) => m[1])),
);
const unknown = [];
for (const file of ["docs/guide.md", ...skills]) {
  const named = new Set(
    [...read(file).matchAll(/`([A-Z][a-z]+(?:[A-Z][a-z]+)*)(?: \w+="[^"`]*")?`/g)].map((m) => m[1]),
  );
  for (const name of named)
    if (!has.has(name)) unknown.push(`${file} names \`${name}\`, which the package does not have`);
}

// The check counts the pieces of the guide's list: the same ones, in the same order, and each names what is looked for.
const told = list("What every application takes").split("\n"),
  apart = [
    ...PIECES.flatMap(([name, parts], i) =>
      !told[i]?.startsWith(`${i + 1}. **${name}`)
        ? [`hadi-check has "${name}" as piece ${i + 1}, and the guide's list has not`]
        : parts
            .filter((p) => !p.split(".").every((x) => told[i].includes(`\`${x}`)))
            .map((p) => `piece ${i + 1} of the guide does not name ${p}, which hadi-check looks for`),
    ),
    ...(told.length > PIECES.length ? [`the guide's list has ${told.length} pieces, hadi-check ${PIECES.length}`] : []),
  ];

// 3. A page that is longer is cut when it is opened again, and what was cut is not known to be missing.
const PAGE = 25_000;
const long = skills
  .map((file) => [file, read(file).length])
  .filter(([, size]) => size > PAGE)
  .map(([file, size]) => `${file} has ${size} characters, over ${PAGE}: give a part of it a page of its own beside it`);

const faults = [...behind.map((f) => `${f} is behind the guide: run npm run docs`), ...unknown, ...apart, ...long];
if (faults.length) {
  console.error(faults.join("\n"));
  process.exit(1);
}
console.log(
  check ? `${folders.length} skills are in step with the guide` : `${folders.length} skills written from the guide`,
);
