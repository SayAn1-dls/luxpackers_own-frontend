// Fails if any private value could reach a visitor or the Git repository.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const values = existsSync(".env.local")
  ? Object.entries(process.loadEnvFile ? (process.loadEnvFile(".env.local"), process.env) : {})
      .filter(([k, v]) => /^(SUPABASE_(DB_PASSWORD|PUBLISHABLE_KEY|SECRET_KEY)|IP_HASH_SECRET|CRON_SECRET|WHATSAPP_TOKEN|GOOGLE_CLIENT_SECRET)$/.test(k) && v)
  : [];
const shapes = [/sb_secret_[A-Za-z0-9_-]{10,}/, /sb_publishable_[A-Za-z0-9_-]{10,}/, /eyJ[A-Za-z0-9_-]{20,}\.eyJ[A-Za-z0-9_-]{20,}\./, /GOCSPX-[A-Za-z0-9_-]{10,}/, /\bEAA[A-Za-z0-9]{40,}/];
const walk = (dir) => existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]) : [];
const repo = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" }).split("\n").filter((f) => f && existsSync(f));
const browser = walk(".next/static");
const pages = walk(".next/server/app").filter((f) => /\.(html|rsc|body)$/.test(f));
let bad = 0;
for (const file of [...repo, ...browser, ...pages]) {
  if (/\.(webp|png|woff2)$/.test(file)) continue;
  const text = readFileSync(file, "utf8");
  const hit = values.find(([, v]) => text.includes(v))?.[0] ?? shapes.find((s) => s.test(text));
  if (hit) { bad++; console.error(`LEAK ${file}: ${hit}`); }
}
if (repo.some((f) => /(^|\/)\.env(?!\.example)/.test(f))) { bad++; console.error("LEAK: an .env file would be committed"); }
console.log(`${repo.length} repository files, ${browser.length} browser files and ${pages.length} pages checked against ${values.length} private values.`);
if (bad) process.exit(1);
if (!browser.length) { console.error("Run `npm run build` first so browser files can be checked."); process.exit(1); }
console.log("No private values found.");
