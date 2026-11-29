import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { landingHead } from "../src/landing/landing-head";
import { finishLandingExport } from "./finish-landing-export";

const { home, about } = landingHead;
// The head the landing page shell writes on every page.
const shellHead = `<head><title>${home.title}</title><meta name="description" content="${home.description}"/></head>`;

let folder: string;
const read = (page: string) => readFileSync(join(folder, page), "utf8");

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "landing-export-"));
  for (const page of ["index", "about", "confirm", "+not-found"]) {
    writeFileSync(join(folder, `${page}.html`), `<html>${shellHead}</html>`);
  }
});

afterEach(() => rmSync(folder, { recursive: true }));

describe("finishLandingExport", () => {
  it("gives About its own title and description", () => {
    finishLandingExport(folder);
    expect(read("about.html")).toContain(`<title>${about.title}</title>`);
    expect(read("about.html")).toContain(`content="${about.description}"`);
    expect(read("index.html")).toContain(`<title>${home.title}</title>`);
  });

  it("keeps search engines off the confirm and not-found pages only", () => {
    finishLandingExport(folder);
    expect(read("confirm.html")).toContain('name="robots" content="noindex"');
    expect(read("+not-found.html")).toContain('content="noindex"');
    expect(read("index.html")).not.toContain("noindex");
    expect(read("about.html")).not.toContain("noindex");
    expect(read("robots.txt")).toBe("User-agent: *\nDisallow: /confirm\n");
  });

  it("fails when a page no longer has the shell's head", () => {
    writeFileSync(join(folder, "about.html"), "<html><head></head></html>");
    expect(() => finishLandingExport(folder)).toThrow(/missing/);
  });

  it("fails when a page is missing", () => {
    rmSync(join(folder, "confirm.html"));
    expect(() => finishLandingExport(folder)).toThrow();
  });
});
