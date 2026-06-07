import { execSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";

function loadEnvFile(path) {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (!match) continue;
    const key = match[1].trim();
    const val = match[2].trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile(".env");
loadEnvFile(".env.local");

function cleanEnv(value) {
  if (!value) return undefined;
  return value.trim().replace(/^["']|["']$/g, "");
}

if (!process.env.DIRECT_URL && process.env.DATABASE_URL) {
  const db = cleanEnv(process.env.DATABASE_URL);
  process.env.DIRECT_URL = db.replace("-pooler.", ".").replace("-pooler", "");
}

execSync("npx prisma db push", { stdio: "inherit", env: process.env });
