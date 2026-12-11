// Fails when a rule in AGENTS.md claims a tier it can't back. A rule is a row of a
// Markdown table whose header has a "Tier" column; the column after it names the evidence.
// - `code`: names its enforcer as a backticked file path that exists (a check, test, or config).
// - `founder`: names the founder's own words: a date (YYYY-MM-DD) and where they said it,
//   a PR or issue (#123, owner/repo#123, or a URL), a commit SHA, or a backticked file path.
// - `default`: an inherited default; needs no evidence.
// Every backticked path in the evidence must exist, so a renamed source fails too.
// Run from the repo root: `node tools/rule-tiers/check-rule-tiers.mjs`.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const RULES_PATH = "AGENTS.md";
const TIERS = ["code", "founder", "default"];

/** The cells of a Markdown table line, trimmed, without the outer pipes. */
function cells(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

/** Every rule row of every table with a "Tier" column: `{ line, rule, tier, evidence }`. */
export function ruleRows(markdown) {
  const lines = markdown.split("\n");
  const rows = [];
  for (let i = 0; i < lines.length; i++) {
    const header = cells(lines[i]);
    const tierColumn = header.findIndex((cell) => /^tier$/i.test(cell));
    if (!lines[i].trim().startsWith("|") || tierColumn < 0) continue;
    i += 2; // the header and its separator line
    for (; i < lines.length && lines[i].trim().startsWith("|"); i++) {
      const row = cells(lines[i]);
      rows.push({
        line: i + 1,
        rule: row[0] ?? "",
        tier: (row[tierColumn] ?? "").replaceAll("`", ""),
        evidence: row[tierColumn + 1] ?? "",
      });
    }
  }
  return rows;
}

/** Backticked tokens that look like repo paths: no spaces, and a slash or a file extension. */
export function citedPaths(evidence) {
  return [...evidence.matchAll(/`([^`\s]+)`/g)]
    .map((match) => match[1])
    .filter(
      (token) => !token.startsWith("@") && /\/|^\.?[\w.-]+\.\w+$/.test(token),
    );
}

const DATE = /\b\d{4}-\d{2}-\d{2}\b/;
const PLACE = /#\d+|https?:\/\/\S+|\b[0-9a-f]{7,40}\b/;

/** One message per rule whose tier its evidence doesn't back; `exists` checks a repo path. */
export function checkRules(markdown, exists) {
  const rows = ruleRows(markdown);
  if (rows.length === 0) {
    return [
      `${RULES_PATH}: no rule table found (a table with a "Tier" column)`,
    ];
  }
  const problems = [];
  for (const { line, rule, tier, evidence } of rows) {
    const where = `${RULES_PATH}:${line} "${rule.slice(0, 60)}"`;
    if (!TIERS.includes(tier)) {
      problems.push(
        `${where}: tier "${tier}" is not one of ${TIERS.join(", ")}`,
      );
      continue;
    }
    const paths = citedPaths(evidence);
    const missing = paths.filter((path) => !exists(path));
    for (const path of missing) {
      problems.push(`${where}: cites \`${path}\`, which does not exist`);
    }
    const found = paths.filter((path) => exists(path));
    if (tier === "code" && found.length === 0) {
      problems.push(
        `${where}: a \`code\` rule names its enforcer as a backticked path (a check, test, or config); otherwise mark it \`default\``,
      );
    }
    if (
      tier === "founder" &&
      !(DATE.test(evidence) && (PLACE.test(evidence) || found.length > 0))
    ) {
      problems.push(
        `${where}: a \`founder\` rule names the date and where the founder said it (a PR, issue, commit, or review file); otherwise mark it \`default\``,
      );
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = process.cwd();
  const problems = checkRules(
    readFileSync(join(root, RULES_PATH), "utf8"),
    (path) => existsSync(join(root, path)),
  );
  if (problems.length > 0) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  console.log(
    `Rule tiers: every code and founder rule in ${RULES_PATH} names its evidence.`,
  );
}
