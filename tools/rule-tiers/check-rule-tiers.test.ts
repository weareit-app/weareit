import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkRules, citedPaths, ruleRows } from "./check-rule-tiers.mjs";

const existing = new Set([".dependency-cruiser.cjs", "docs/spec/CONFLICTS.md"]);
const exists = (path: string) => existing.has(path);

function table(...rows: string[]) {
  return [
    "## Decisions",
    "",
    "| Rule | Tier | Evidence |",
    "| --- | --- | --- |",
    ...rows,
    "",
    "Prose after the table.",
  ].join("\n");
}

describe("ruleRows", () => {
  it("reads each row of a table with a Tier column, with its line number", () => {
    expect(ruleRows(table("| A rule. | `code` | `x.cjs` |"))).toEqual([
      { line: 5, rule: "A rule.", tier: "code", evidence: "`x.cjs`" },
    ]);
  });

  it("skips tables without a Tier column", () => {
    expect(ruleRows("| A | B |\n| --- | --- |\n| 1 | 2 |")).toEqual([]);
  });
});

describe("citedPaths", () => {
  it("keeps backticked paths and drops commands, rule names, and package names", () => {
    expect(
      citedPaths(
        "`.dependency-cruiser.cjs` (`no-circular`), run by `pnpm run lint:deps`; `@it/api-contract/signup`; `docs/a.md`",
      ),
    ).toEqual([".dependency-cruiser.cjs", "docs/a.md"]);
  });
});

describe("checkRules", () => {
  it("passes a code rule naming an existing enforcer, a founder rule with a date and a source, and a default with nothing", () => {
    const markdown = table(
      "| Boundaries hold. | code | `.dependency-cruiser.cjs` |",
      "| Use oRPC. | founder | 2026-10-16, `docs/spec/CONFLICTS.md` row C1 |",
      "| Use Kysely. | founder | 2026-10-16, weareit-app/weareit#147 |",
      "| Use TanStack Query. | default | |",
    );
    expect(checkRules(markdown, exists)).toEqual([]);
  });

  it("fails a code rule that names no enforcer", () => {
    const problems = checkRules(
      table("| Boundaries hold. | code | enforced somewhere |"),
      exists,
    );
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("AGENTS.md:5");
    expect(problems[0]).toContain("mark it `default`");
  });

  it("fails a founder rule with a source but no date, or a date but no source", () => {
    expect(
      checkRules(
        table(
          "| Use oRPC. | founder | `docs/spec/CONFLICTS.md` |",
          "| Use Kysely. | founder | the founder, 2026-10-16 |",
        ),
        exists,
      ),
    ).toHaveLength(2);
  });

  it("fails a cited path that does not exist, even on a default", () => {
    const problems = checkRules(
      table("| Licensing. | default | `docs/gone.md` |"),
      exists,
    );
    expect(problems).toEqual([
      expect.stringContaining("`docs/gone.md`, which does not exist"),
    ]);
  });

  it("fails an unknown tier and a missing rule table", () => {
    expect(
      checkRules(table("| A rule. | decided | 2026-10-16 #1 |"), exists)[0],
    ).toContain('tier "decided"');
    expect(checkRules("# No rules here", exists)[0]).toContain("no rule table");
  });

  it("passes the repo's AGENTS.md", () => {
    expect(checkRules(readFileSync("AGENTS.md", "utf8"), existsSync)).toEqual(
      [],
    );
  });
});
