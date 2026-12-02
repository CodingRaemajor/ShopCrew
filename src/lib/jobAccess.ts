import type { Prisma } from "@prisma/client";
import type { SessionPayload } from "@/lib/auth/session";

export function wonBy(userId: string): Prisma.JobWhereInput {
  return { quotes: { some: { status: "ACCEPTED", provider: { userId } } } };
}

export function participant(session: SessionPayload): Prisma.JobWhereInput {
  return session.role === "CUSTOMER" ? { customerId: session.userId } : wonBy(session.userId);
}

export function invoiceOwner(session: SessionPayload): Prisma.InvoiceWhereInput {
  return session.role === "CUSTOMER" ? { customerId: session.userId } : { provider: { userId: session.userId } };
}

export const providerSummary = {
  id: true, companyName: true, isVerified: true, rating: true, totalReviews: true,
  licenseNumber: true, insuranceCarrier: true, city: true, state: true, zipCode: true,
} as const;

export const invoiceDetails = {
  provider: { select: providerSummary },
  job: { select: { id: true, title: true, tradeCategory: true, storeLocation: {
    select: { name: true, address: true, city: true, state: true },
  } } },
  customer: { select: { name: true, storeProfile: {
    select: { companyName: true, address: true, city: true, state: true, taxId: true },
  } } },
} as const;
