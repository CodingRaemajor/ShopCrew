import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
require("@next/env").loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");
const databaseUrl = process.env.DATABASE_URL ?? "";
const remote = /^postgres(?:ql)?:\/\//.test(databaseUrl);

let schema = "prisma/schema.prisma";
if (remote) {
  const source = readFileSync(schema, "utf8");
  schema = "prisma/schema.postgres.prisma";
  writeFileSync(schema, source.replace('provider = "sqlite"', 'provider = "postgresql"'));
}

const command = process.argv.slice(2);
if (command.length === 0) {
  command.push("generate");
}

const env = remote
  ? process.env
  : { ...process.env, DATABASE_URL: databaseUrl || "file:./dev.db" };

const result = spawnSync(
  process.execPath,
  [require.resolve("prisma"), ...command, "--schema", schema],
  { stdio: "inherit", env }
);
process.exit(result.status ?? 1);
