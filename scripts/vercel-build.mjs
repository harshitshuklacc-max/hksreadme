import { execSync } from "node:child_process";

function cleanEnv(value) {
  if (!value) return undefined;
  return value.trim().replace(/^["']|["']$/g, "");
}

function resolveDirectUrl() {
  const direct = cleanEnv(process.env.DIRECT_URL);
  if (direct) return direct;

  const database = cleanEnv(process.env.DATABASE_URL);
  if (!database) return undefined;

  // Neon pooler → direct URL for prisma db push
  return database.replace("-pooler.", ".").replace("-pooler", "");
}

console.log("→ prisma generate");
execSync("npx prisma generate", { stdio: "inherit" });

const databaseUrl = cleanEnv(process.env.DATABASE_URL);
if (databaseUrl) {
  process.env.DATABASE_URL = databaseUrl;
  const directUrl = resolveDirectUrl();
  if (directUrl) {
    process.env.DIRECT_URL = directUrl;
    console.log("→ prisma db push (using Neon direct connection)");
    try {
      execSync("npx prisma db push --skip-generate --accept-data-loss", {
        stdio: "inherit",
        env: process.env,
      });
      console.log("✓ Database tables ready");
    } catch (err) {
      console.error("✗ prisma db push failed — admin login will not work until DATABASE_URL is fixed.");
      console.error("  Use Neon DIRECT connection string or set both DATABASE_URL (pooled) and DIRECT_URL (direct).");
      process.exit(1);
    }
  }
} else {
  console.warn("⚠ DATABASE_URL not set — skipping db push. Set it in Vercel before deploying.");
}

console.log("→ next build");
execSync("npx next build", { stdio: "inherit" });
