import { PrismaClient } from "@prisma/client";

const databaseUrl = process.env.DATABASE_URL;
if ((process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) &&
    !/^postgres(?:ql)?:\/\//.test(databaseUrl ?? "")) {
  throw new Error("Serverless deployments require a shared PostgreSQL DATABASE_URL.");
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: { db: { url: databaseUrl || "file:./dev.db" } },
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
