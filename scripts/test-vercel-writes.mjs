async function testWrites() {
  const BASE_URL = "https://shopcrew-tradebridge.vercel.app";

  console.log("1. Authenticating as Customer...");
  const custRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "customer@metroretail.com", password: "password123" }),
  });
  const custCookie = custRes.headers.get("set-cookie") || "";
  console.log("Customer logged in:", custRes.status);

  console.log("\n2. Authenticating as Admin...");
  const adminRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@apexservice.com", password: "password123" }),
  });
  const adminCookie = adminRes.headers.get("set-cookie") || "";
  console.log("Admin logged in:", adminRes.status);

  // Test Customer: Create a test job
  console.log("\n3. Testing Job Creation (Customer POST /api/jobs)...");
  let testJobId = null;
  try {
    const createJobRes = await fetch(`${BASE_URL}/api/jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: custCookie },
      body: JSON.stringify({
        title: "Test Automated Verification Job",
        tradeCategory: "HVAC & Refrigeration",
        urgency: "STANDARD",
        description: "Automated test verifying database write on Vercel serverless environment.",
        budgetMin: 300,
        budgetMax: 600,
        accessNotes: "Testing access",
      }),
    });
    const createJobData = await createJobRes.json();
    console.log("Create job status:", createJobRes.status);
    if (!createJobRes.ok) {
      console.error("🚨 Create job error:", createJobData);
    } else {
      testJobId = createJobData.job?.id;
      console.log("✓ Job created successfully! ID:", testJobId);
    }
  } catch (err) {
    console.error("🚨 Create job failed with exception:", err);
  }

  // Test Admin: Submit a quote on the new job
  if (testJobId) {
    console.log(`\n4. Testing Quote Submission on Job ${testJobId} (Admin POST /api/quotes)...`);
    let testQuoteId = null;
    try {
      const quoteRes = await fetch(`${BASE_URL}/api/quotes`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({
          jobId: testJobId,
          laborCost: 250,
          partsEstimate: 100,
          earliestEta: [60, 90].map(minutes => new Date(Date.now() + minutes * 60000).toISOString()).join("/"),
          warrantyNotes: "90-day parts and labor warranty",
          notes: "Testing diagnostic scope",
        }),
      });
      const quoteData = await quoteRes.json();
      console.log("Quote submission status:", quoteRes.status);
      if (!quoteRes.ok) {
        console.error("🚨 Submit quote error:", quoteData);
      } else {
        testQuoteId = quoteData.quote?.id;
        console.log("✓ Quote submitted successfully! ID:", testQuoteId);
      }
    } catch (err) {
      console.error("🚨 Submit quote exception:", err);
    }

    // Test Customer: Accept the quote
    if (testQuoteId) {
      console.log(`\n5. Testing Quote Acceptance (Customer POST /api/quotes/${testQuoteId}/accept)...`);
      try {
        const acceptRes = await fetch(`${BASE_URL}/api/quotes/${testQuoteId}/accept`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Cookie: custCookie },
        });
        const acceptData = await acceptRes.json();
        console.log("Accept quote status:", acceptRes.status);
        if (!acceptRes.ok) {
          console.error("🚨 Accept quote error:", acceptData);
        } else {
          console.log("✓ Quote accepted and arrival scheduled.", acceptData.success);
        }
      } catch (err) {
        console.error("🚨 Accept quote exception:", err);
      }
    }

    // The assigned contractor must record arrival and completion before customer inspection.
    for (const status of ["IN_PROGRESS", "COMPLETED"]) {
      const progress = await fetch(`${BASE_URL}/api/jobs/${testJobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({ status }),
      });
      if (!progress.ok) throw new Error("Dispatch transition failed: " + status);
    }
    // Test customer inspection
    console.log(`\n6. Testing Digital Customer Sign-Off (Customer PATCH /api/jobs/${testJobId})...`);
    try {
      const signOffRes = await fetch(`${BASE_URL}/api/jobs/${testJobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: custCookie },
        body: JSON.stringify({ customerSignOff: true }),
      });
      const signOffData = await signOffRes.json();
      console.log("Customer Sign-off status:", signOffRes.status);
      if (!signOffRes.ok) {
        console.error("🚨 Customer sign-off error:", signOffData);
      } else {
        console.log("✓ Customer inspection recorded.");
      }
    } catch (err) {
      console.error("🚨 Customer sign-off exception:", err);
    }
  }

  // Test Customer: Add equipment asset
  console.log("\n7. Testing Add Equipment Asset (Customer POST /api/customer/equipment)...");
  try {
    // Get location id first
    const locRes = await fetch(`${BASE_URL}/api/customer/locations`, { headers: { Cookie: custCookie } });
    const { locations } = await locRes.json();
    if (locations && locations.length > 0) {
      const eqRes = await fetch(`${BASE_URL}/api/customer/equipment`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: custCookie },
        body: JSON.stringify({
          storeLocationId: locations[0].id,
          name: "Test Rooftop Exhaust Fan #4",
          category: "HVAC & Refrigeration",
          installYear: 2021,
          healthScore: 89,
          notes: "Automated test asset registration.",
        }),
      });
      const eqData = await eqRes.json();
      console.log("Add equipment status:", eqRes.status);
      if (!eqRes.ok) {
        console.error("🚨 Add equipment error:", eqData);
      } else {
        console.log("✓ Equipment added successfully! ID:", eqData.equipment?.id);
      }
    }
  } catch (err) {
    console.error("🚨 Add equipment exception:", err);
  }

  console.log("\n=================================");
  console.log("ALL VERCEL DATABASE WRITE TESTS COMPLETE!");
  console.log("=================================");
}

testWrites().catch(console.error);
