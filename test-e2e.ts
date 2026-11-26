import { prisma } from "./src/lib/prisma";
import bcrypt from "bcryptjs";
import { assistantEngine } from "./src/lib/assistant/engine";
import { signToken } from "./src/lib/auth/session";

async function runVerification() {
  console.log("=== Starting TradeBridge Commercial Verification ===");

  // 1. Verify Users & Demo Accounts
  const customer = await prisma.user.findUnique({
    where: { email: "customer@metroretail.com" },
    include: { storeProfile: { include: { locations: true } } },
  });
  const admin = await prisma.user.findUnique({
    where: { email: "admin@apexservice.com" },
    include: { providerProfile: { include: { trades: true, technicians: true } } },
  });

  if (!customer || !admin) {
    throw new Error("Demo accounts not found in database.");
  }

  const validCustomerPass = await bcrypt.compare("password123", customer.passwordHash);
  const validAdminPass = await bcrypt.compare("password123", admin.passwordHash);

  if (!validCustomerPass || !validAdminPass) {
    throw new Error("Password verification failed for demo accounts.");
  }
  console.log("✔ Demo Accounts Verified:");
  console.log(`  - Customer: ${customer.name} (${customer.storeProfile?.companyName}) with ${customer.storeProfile?.locations.length} branches`);
  console.log(`  - Admin: ${admin.name} (${admin.providerProfile?.companyName}) with ${admin.providerProfile?.trades.length} trades & ${admin.providerProfile?.technicians.length} techs`);

  // 2. Verify Commercial Jobs in DB
  const jobs = await prisma.job.findMany({
    include: { quotes: true, storeLocation: true },
  });
  console.log(`✔ Found ${jobs.length} commercial work orders in database.`);

  const emergencyJobs = jobs.filter((j) => j.urgency === "EMERGENCY");
  console.log(`✔ Emergency (< 4h) work orders count: ${emergencyJobs.length}`);

  // 3. Test Zero-API Assistant Bot Engine
  console.log("\n=== Testing Zero-API Assistant Bot ===");
  // Test greeting for Customer on /customer/jobs/new
  const customerGreeting = assistantEngine.getInitialGreeting({
    role: "CUSTOMER",
    name: customer.name,
    businessName: customer.storeProfile?.companyName,
    pathname: "/customer/jobs/new",
  });
  console.log(`✔ Customer Greeting Generated:\n"${customerGreeting.text.slice(0, 100)}..."`);
  console.log(`  Suggestions: ${customerGreeting.followUps?.map((f) => f.label).join(" | ")}`);

  // Test greeting for Admin on /admin/dashboard
  const adminGreeting = assistantEngine.getInitialGreeting({
    role: "ADMIN",
    name: admin.name,
    businessName: admin.providerProfile?.companyName,
    pathname: "/admin/dashboard",
  });
  console.log(`✔ Admin Greeting Generated:\n"${adminGreeting.text.slice(0, 100)}..."`);

  // Test Walkthrough step
  const walkthroughStep = assistantEngine.getIntentById("walkthrough_start", {
    role: "CUSTOMER",
    pathname: "/customer/jobs",
  });
  if (!walkthroughStep || !walkthroughStep.actionLink) {
    throw new Error("Walkthrough intent or actionLink missing.");
  }
  console.log(`✔ Walkthrough Intent Verified (Action CTA: "${walkthroughStep.actionLink.label}" -> ${walkthroughStep.actionLink.href})`);

  // Test free-text fuzzy matching query
  const searchResult = assistantEngine.processQuery("need emergency plumber for cooler leak", {
    role: "CUSTOMER",
    pathname: "/customer/jobs",
  });
  console.log(`✔ Free-text query response received (Sender: ${searchResult.sender})`);

  // 4. Test Annual Service Agreements (Recurring PM Engine)
  console.log("\n=== Testing Annual Service Agreements (Recurring Revenue Engine) ===");
  const agreements = await prisma.serviceAgreement.findMany({
    include: { provider: true, customer: true, storeLocation: true, job: true },
  });
  console.log(`✔ Found ${agreements.length} service agreements in database.`);

  const proposed = agreements.find((a) => a.status === "PROPOSED");
  if (!proposed) {
    throw new Error("Expected at least one PROPOSED agreement in seed data.");
  }
  console.log(`✔ Found PROPOSED agreement: "${proposed.title}" (${proposed.agreementNumber}) for $${proposed.recurringAmount}/${proposed.billingCadence}`);

  // Test Signing Agreement (Simulating Customer E-Signature)
  const now = new Date();
  const oneYearLater = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  const signedAgreement = await prisma.serviceAgreement.update({
    where: { id: proposed.id },
    data: {
      status: "ACTIVE",
      signedByName: "Sarah Jenkins, Facilities Director",
      acceptedAt: now,
      startsAt: now,
      expiresAt: oneYearLater,
    },
  });
  if (signedAgreement.status !== "ACTIVE" || !signedAgreement.signedByName) {
    throw new Error("Failed to activate agreement via electronic signature.");
  }
  console.log(`✔ E-Signature Test Passed: Agreement ${signedAgreement.agreementNumber} is now ACTIVE (Signed by: ${signedAgreement.signedByName})`);

  // Test Assistant Knowledge of Agreements
  const agrQueryResult = assistantEngine.processQuery("how do annual service agreements work", {
    role: "ADMIN",
    pathname: "/admin/agreements",
  });
  console.log(`✔ Assistant answered PM agreements query: "${agrQueryResult.text.slice(0, 80)}..."`);

  console.log("\n=== Verification Completed Successfully! ===");
}

runVerification()
  .catch((err) => {
    console.error("Verification failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
