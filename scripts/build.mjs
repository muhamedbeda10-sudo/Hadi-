// Builds dist/: one JavaScript file per source file, types, styles in two forms, fonts and tokens.
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { DENSITY, LOOK, SHARED } from "../src/foundation/tokens.mjs";

const root = fileURLToPath(new URL("..", import.meta.url)),
  at = (p) => root + p;
rmSync(at("dist"), { recursive: true, force: true });
mkdirSync(at("dist"));
execFileSync(process.execPath, [at("scripts/tokens.mjs")]);
const pkg = JSON.parse(readFileSync(at("package.json"), "utf8")),
  outside = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)];
const modules = readdirSync(at("src/modules"))
  .filter((f) => f.endsWith(".tsx") && f !== "shared.tsx")
  .map((f) => f.slice(0, -4));
const entry = {
  index: at("src/index.ts"),
  templates: at("src/templates/index.ts"),
  ...Object.fromEntries(modules.map((m) => [m, at(`src/modules/${m}.tsx`)])),
  scene: at("src/scene/index.ts"),
  "scenes/racks": at("src/scene/racks.ts"),
  "scenes/transformers": at("src/scene/transformers.ts"),
};
await build({
  root,
  configFile: false,
  logLevel: "warn",
  plugins: [react()],
  build: {
    outDir: "dist",
    emptyOutDir: false,
    minify: false,
    sourcemap: false,
    target: "es2022",
    lib: {
      formats: ["es"],
      entry,
    },
    rollupOptions: {
      external: (id) => outside.some((d) => id === d || id.startsWith(`${d}/`)),
      // One file for each of ours: a bundler shares out files, never parts of one, so in one file every page carried what any page uses.
      output: {
        banner: '"use client";',
        preserveModules: true,
        preserveModulesRoot: at("src"),
        entryFileNames: ({ name }) => (name in entry ? `${name}.js` : `parts/${name.replaceAll("/", "-")}.js`),
      },
    },
  },
});
// Not through npx: on Windows that is a script the system does not start this way.
execFileSync(process.execPath, [at("node_modules/typescript/bin/tsc"), "-p", at("tsconfig.build.json")], {
  stdio: "inherit",
  cwd: root,
});
copyFileSync(at("src/foundation/tokens.d.mts"), at("dist/types/foundation/tokens.d.mts"));

const css = [
  "src/styles/tokens.css",
  "src/styles/core.css",
  "src/styles/more.css",
  "src/modules/modules.css",
  "src/templates/templates.css",
  "src/styles/modern.css",
  "src/styles/depth.css",
  "src/styles/smart.css",
  "src/styles/draw.css",
  "src/styles/entrance.css",
  "src/styles/tiles.css",
]
  .map((f) => readFileSync(at(f), "utf8"))
  .join("\n");
writeFileSync(at("dist/styles.unlayered.css"), css);
writeFileSync(at("dist/styles.css"), `@layer hadi{\n${css}\n}\n`);
// For new pages beside old ones that carry another Hadi stylesheet: nothing outside class="hd-scope" is touched. The provider stands inside that element.
writeFileSync(at("dist/styles.scoped.css"), `@layer hadi{@scope (.hd-scope){\n${css}\n}}\n`);
// For an application that has screens of its own: the tokens and the components, and nothing that touches a plain element.
// The page itself carries class="hd-root"; its dark theme is data-theme="dark" or a class "dark" on that same element. Paper is always light.
const plain =
  /^\.hd-root(:lang\(ar\)| \*|\{--hd-font-arabic| :where\(| :focus-visible| kbd|\[dir="rtl"\]\{line-height)|^span\[data-tone\]|^html:has/;
const adopt = [
  "src/styles/tokens.css",
  "src/styles/core.css",
  "src/styles/more.css",
  "src/styles/modern.css",
  "src/styles/depth.css",
  "src/styles/smart.css",
  "src/styles/draw.css",
  "src/styles/entrance.css",
  "src/styles/tiles.css",
]
  .map((f) => readFileSync(at(f), "utf8"))
  .join("\n")
  .split("\n")
  .filter((l) => !plain.test(l))
  .join("\n")
  .replaceAll('[data-theme="dark"]', ':is([data-theme="dark"],.dark)');
writeFileSync(
  at("dist/adopt.css"),
  `.hd-root{--hd-font-arabic:"IBM Plex Sans Arabic";--hd-tail:ui-sans-serif,system-ui,"Segoe UI",Tahoma,Arial,sans-serif}\n${adopt}`,
);
writeFileSync(
  at("dist/tokens.json"),
  JSON.stringify({ version: pkg.version, shared: SHARED, density: DENSITY, look: LOOK }, null, 2),
);

// The pictures among the signs: every stylesheet here names them beside itself.
cpSync(at("src/styles/signs"), at("dist/signs"), { recursive: true });

// Fonts travel with the package, so a factory without internet still sees them.
mkdirSync(at("dist/fonts"));
let fonts = "/* Archivo (Latin), IBM Plex Sans Arabic. SIL Open Font License, see fonts/. */\n";
const face = (family, file, weight, from, more = "") => {
  const name = file.split("/").pop();
  copyFileSync(at(`node_modules/${file}`), at(`dist/fonts/${name}`));
  fonts += `@font-face{font-family:"${family}";font-style:normal;font-display:swap;font-weight:${weight};${more}src:url("./fonts/${name}") format("woff2");unicode-range:${from}}\n`;
};
const latin =
    "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
  ext = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C0",
  arabic =
    "U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0898-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC";
face(
  "Archivo Variable",
  "@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2",
  "100 900",
  latin,
  "font-stretch:62% 125%;",
);
face(
  "Archivo Variable",
  "@fontsource-variable/archivo/files/archivo-latin-ext-wdth-normal.woff2",
  "100 900",
  ext,
  "font-stretch:62% 125%;",
);
for (const w of [400, 500, 600, 700])
  face(
    "IBM Plex Sans Arabic",
    `@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-${w}-normal.woff2`,
    w,
    arabic,
  );
for (const [n, d] of [
  ["archivo", "@fontsource-variable/archivo"],
  ["ibm-plex-sans-arabic", "@fontsource/ibm-plex-sans-arabic"],
])
  copyFileSync(at(`node_modules/${d}/LICENSE`), at(`dist/fonts/LICENSE-${n}.txt`));
writeFileSync(at("dist/fonts.css"), fonts);
for (const e of Object.values(pkg.exports))
  for (const f of typeof e === "string" ? [e] : Object.values(e))
    if (!existsSync(at(f))) throw new Error(`package.json names ${f}, which was not built`);
console.log(readdirSync(at("dist")).join("  "));
