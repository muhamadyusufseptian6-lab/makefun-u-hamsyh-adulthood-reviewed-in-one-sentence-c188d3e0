// TDD-lite checks for the Adulthood, Reviewed in One Sentence entry.
// Run: node test.mjs   (expects main.ts beside it; exits non-zero on any failure)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, rmSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const mainTs = join(dir, "main.ts");
let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
  if (!ok) failures++;
}

check("main.ts exists", existsSync(mainTs));
if (existsSync(mainTs)) {
  const src = readFileSync(mainTs, "utf8");
  const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
  check(
    "stdlib-only imports",
    imports.every((i) => i.startsWith("node:")),
    imports.join(", ") || "(none)",
  );

  const run = (outDir) => {
    rmSync(outDir, { recursive: true, force: true });
    mkdirSync(outDir, { recursive: true });
    execFileSync("node", ["main.ts"], {
      cwd: dir,
      env: { ...process.env, MAKEFUN_BOT_DIR: ".", MAKEFUN_OUTPUT_DIR: outDir },
      stdio: "pipe",
    });
    return readFileSync(join(outDir, "entry.txt"), "utf8");
  };
  let text1 = "";
  let text2 = "";
  try {
    text1 = run(join(dir, "out"));
    text2 = run(join(dir, "out2"));
    check("program exits 0 on both runs", true);
  } catch (e) {
    check("program exits 0 on both runs", false, String(e.message).slice(0, 200));
  }
  if (text1) {
    const chars = [...text1].length;
    const words = text1.trim().split(/\s+/).length;
    check("1-160 characters", chars >= 1 && chars <= 160, `${chars} chars`);
    check("at most 25 words", words <= 25, `${words} words`);
    check("one sentence", text1.split(/[.!?]+/).filter((s) => s.trim()).length === 1);
    check("single line, no line breaks", !/[\r\n]/.test(text1));
    check("no links", !/https?:\/\//.test(text1));
    check("not only whitespace", text1.trim().length > 0);
    const h1 = createHash("sha256").update(text1, "utf8").digest("hex");
    const h2 = createHash("sha256").update(text2, "utf8").digest("hex");
    check("deterministic (byte-identical both runs)", h1 === h2, `sha256=${h1}`);
  }
  rmSync(join(dir, "out"), { recursive: true, force: true });
  rmSync(join(dir, "out2"), { recursive: true, force: true });
}

if (failures > 0) {
  console.log(`${failures} check(s) FAILED`);
  process.exit(1);
}
console.log("All checks passed.");
