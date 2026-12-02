import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

function resolveDatabaseUrl(): string {
  const databaseUrl = process.env.DATABASE_URL;

  // Use external / cloud database (e.g. Postgres, Neon, Supabase) when configured.
  if (
    databaseUrl &&
    (/^postgres(?:ql)?:\/\//.test(databaseUrl) ||
      (!databaseUrl.includes("dev.db") && !databaseUrl.startsWith("file:")))
  ) {
    return databaseUrl;
  }

  // On read-only serverless runtimes (Vercel / AWS Lambda), copy the bundled SQLite DB
  // into /tmp so read and write operations work without a hosted Postgres instance.
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const tmpDbPath = path.join("/tmp", "dev.db");
    const candidateSources = [
      path.join(process.cwd(), "prisma", "dev.db"),
      path.join("/var/task", "prisma", "dev.db"),
      path.resolve("./prisma/dev.db"),
      path.join(process.cwd(), ".next", "server", "prisma", "dev.db"),
      path.join(__dirname, "..", "..", "prisma", "dev.db"),
    ];

    try {
      const sourceFound = candidateSources.find((p) => fs.existsSync(p));
      if (sourceFound) {
        const needsCopy = !fs.existsSync(tmpDbPath) || fs.statSync(tmpDbPath).size === 0;
        if (needsCopy) {
          fs.copyFileSync(sourceFound, tmpDbPath);
          try {
            fs.chmodSync(tmpDbPath, 0o666);
          } catch {}
        }
      }

      const fileUrl = `file:${tmpDbPath}`;
      process.env.DATABASE_URL = fileUrl;
      return fileUrl;
    } catch (err) {
      console.warn("Could not prepare /tmp SQLite database:", err);
    }
  }

  return databaseUrl || "file:./dev.db";
}

const resolvedUrl = resolveDatabaseUrl();

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: { db: { url: resolvedUrl } },
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
