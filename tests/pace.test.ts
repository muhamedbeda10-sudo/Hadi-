import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
// @ts-expect-error a script without types
import { median, pace, repairs } from "../bin/hadi-pace.mjs";

const at = (time: string) => `2026-12-27T${time}:00Z`;
const pr = (
  number: number,
  opened: string,
  merged: string | null,
  commits: [string, string, number?][],
  body = "",
) => ({
  number,
  title: `Change ${number}`,
  body,
  created_at: at(opened),
  merged_at: merged && at(merged),
  commits: commits.map(([sha, time, parents = 1]) => ({ sha, date: at(time), parents })),
});

describe("hadi-pace", () => {
  it("takes the middle one, and the mean of two", () => {
    expect(median([])).toBeNull();
    expect(median([30, 10, 20])).toBe(20);
    expect(median([10, 40, 20, 30])).toBe(25);
  });

  it("reads what a change mends from its own line, and nothing else", () => {
    expect(repairs("Words about #9.\n\nRepairs: #12, #14\n")).toEqual([12, 14]);
    expect(repairs("**Repairs:** #3")).toEqual([3]);
    expect(repairs("Repairs: none")).toEqual([]);
    expect(repairs("It repairs: #5 maybe")).toEqual([]);
    expect(repairs(null)).toEqual([]);
  });

  it("counts from a change's own first commit, not from one that an earlier change brought or that only joins", () => {
    const told = pace([
      pr(2, "10:30", "11:00", [
        ["a", "09:00"],
        ["m", "10:20", 2],
        ["b", "10:40"],
      ]),
      pr(1, "09:10", "09:30", [["a", "09:00"]]),
    ]);
    expect(
      told.rows.map((r: { number: number; fromCommit: number; fromOpening: number }) => [
        r.number,
        r.fromCommit,
        r.fromOpening,
      ]),
    ).toEqual([
      [1, 30, 20],
      [2, 20, 30],
    ]);
    expect(told.medianFromCommit).toBe(25);
  });

  it("leaves out what was not merged, and says which one was mended later", () => {
    const told = pace(
      [
        pr(1, "09:00", "09:10", [["a", "09:00"]], "Repairs: none"),
        pr(2, "10:00", null, [["b", "10:00"]], "Repairs: #1"),
        pr(3, "11:00", "11:20", [["c", "11:05"]], "Repairs: #1"),
      ],
      { a: 2, c: 1 },
    );
    expect(told.count).toBe(2);
    expect(told.red).toBe(3);
    expect(told.mendedLater).toBe(1);
    expect(told.rows.find((r: { number: number }) => r.number === 1)?.mendedLater).toBe(true);
  });

  it("refuses what is no repository and no day, without asking GitHub", () => {
    const run = (...args: string[]) =>
      spawnSync(process.execPath, ["bin/hadi-pace.mjs", ...args], { encoding: "utf8" });
    expect(run().status).toBe(2);
    expect(run("one/two", "--since", "yesterday").stderr).toContain("YYYY-MM-DD");
  });
});
