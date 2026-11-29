// Writes robots.txt into the landing site's export (`build:landing`). The
// landing pages are public; the confirm page only makes sense from an emailed
// link, so search engines are asked to skip it. `public/` is shared with the
// full app, whose pages carry `noindex` instead, so the file is written here.
//
// Usage: node scripts/write-landing-robots.mts [output folder, default dist]
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const outputFolder = process.argv[2] ?? "dist";
writeFileSync(
  join(outputFolder, "robots.txt"),
  "User-agent: *\nDisallow: /confirm\n",
);
