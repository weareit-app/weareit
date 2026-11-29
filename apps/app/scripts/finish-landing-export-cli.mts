// The landing build's last step (`build:landing`): runs
// `finishLandingExport` (finish-landing-export.ts) on the export folder.
//
// Usage: node --import tsx scripts/finish-landing-export-cli.mts [output folder, default dist]
import { finishLandingExport } from "./finish-landing-export";

finishLandingExport(process.argv[2] ?? "dist");
