// Adulthood, Reviewed in One Sentence — entry program.
// Writes one sentence, a one-star store review of being an adult, to entry.txt.
// The line holds the review voice throughout, escalates in three beats
// (no instructions, mystery $47 subscription, knees out-forecasting the
// forecast), and lands its punchline on the final words with a callback.
// Node 22, stdlib-only, deterministic: same bytes on every run.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "One-star review: adulthood arrived with no instructions, a $47 subscription I never signed up for, and knees that forecast rain better than the forecast.";

const outputDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const entryPath = join(outputDir, "entry.txt");

mkdirSync(outputDir, { recursive: true });
writeFileSync(entryPath, ENTRY, "utf8");
