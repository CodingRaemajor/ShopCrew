import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
require("@next/env").loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");
const remote = /^postgres(?:ql)?:\/\//.test(process.env.DATABASE_URL ?? "");
if ((process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) && !remote) {
  throw new Error("Set DATABASE_URL to a shared PostgreSQL database before building.");
}
let schema = "prisma/schema.prisma";
if (remote) {
  const source = readFileSync(schema, "utf8");
  schema = "prisma/schema.postgres.prisma";
  writeFileSync(schema, source.replace('provider = "sqlite"', 'provider = "postgresql"'));
}
const command = process.argv.slice(2);
const result = spawnSync(process.execPath, [require.resolve("prisma"), ...command, "--schema", schema], { stdio: "inherit" });
process.exit(result.status ?? 1);
