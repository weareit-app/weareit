// The landing build's last step (`build:landing`), on the exported HTML:
// - About gets its own title and description in place of Home's.
// - The confirm and not-found pages ask search engines not to index them:
//   one only makes sense from an emailed link, the other is a dead end.
// - robots.txt asks search engines to skip /confirm. `public/` is shared with
//   the full app, whose pages carry `noindex` instead, so it's written here.
// It fails if a page isn't where it should be or no longer has Home's head,
// so a change to the page shell can't silently skip it.
//
// The landing build runs it through `finish-landing-export-cli.mts`.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { landingHead } from "../src/landing/landing-head";

export function finishLandingExport(outputFolder: string) {
  const editPage = (page: string, edit: (html: string) => string) => {
    const path = join(outputFolder, page);
    const html = readFileSync(path, "utf8");
    const edited = edit(html);
    if (edited === html) throw new Error(`${path}: nothing to change`);
    writeFileSync(path, edited);
  };

  const { home, about } = landingHead;
  editPage("about.html", (html) =>
    replaceOnce(
      replaceOnce(
        html,
        `<title>${home.title}</title>`,
        `<title>${about.title}</title>`,
      ),
      `content="${home.description}"`,
      `content="${about.description}"`,
    ),
  );
  for (const page of ["confirm.html", "+not-found.html"]) {
    editPage(page, (html) =>
      replaceOnce(
        html,
        "</head>",
        '<meta name="robots" content="noindex"/></head>',
      ),
    );
  }
  writeFileSync(
    join(outputFolder, "robots.txt"),
    "User-agent: *\nDisallow: /confirm\n",
  );
}

function replaceOnce(html: string, from: string, to: string) {
  if (!html.includes(from)) throw new Error(`missing: ${from}`);
  return html.replace(from, to);
}
