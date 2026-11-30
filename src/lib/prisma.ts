import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

function getDatabaseUrl(): string | undefined {
  // If user configured a cloud database (e.g. Postgres, Supabase, Neon)
  if (
    process.env.DATABASE_URL &&
    !process.env.DATABASE_URL.includes("dev.db") &&
    !process.env.DATABASE_URL.startsWith("file:")
  ) {
    return process.env.DATABASE_URL;
  }

  // Vercel / AWS Lambda Serverless environment fix:
  // The deployed root directory (/var/task) is read-only.
  // SQLite must be located in /tmp to allow write operations (e.g. accepting quotes, declining agreements, creating jobs).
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
      let sourceFound: string | null = null;
      for (const p of candidateSources) {
        if (fs.existsSync(p)) {
          sourceFound = p;
          break;
        }
      }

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
      console.warn("Could not copy SQLite database to /tmp:", err);
    }
  }

  return process.env.DATABASE_URL || "file:./dev.db";
}

const dbUrl = getDatabaseUrl();

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: dbUrl ? { db: { url: dbUrl } } : undefined,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
