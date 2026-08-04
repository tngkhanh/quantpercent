/**
 * Export the published catalogue as JSON for the backend seeder.
 *
 * The config files are TypeScript with helpers and derived values, so the
 * backend evaluates nothing itself — it reads this resolved snapshot.
 *
 * Run: npx tsx scripts/export-catalogue.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { MODELS } from "../config/models";
import { STRATEGIES } from "../config/strategies";

const outDir = path.join(process.cwd(), "config");
const outFile = path.join(outDir, "catalogue.json");

mkdirSync(outDir, { recursive: true });
writeFileSync(
  outFile,
  JSON.stringify(
    {
      exported_at: new Date().toISOString(),
      models: MODELS,
      strategies: STRATEGIES,
    },
    null,
    1
  ) + "\n",
  "utf8"
);

console.log(
  `exported ${MODELS.length} models and ${STRATEGIES.length} strategies to ${outFile}`
);
