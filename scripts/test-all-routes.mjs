const PORT = process.env.PORT || 3000;
const BASE_URL = `http://localhost:${PORT}`;

async function main() {
  console.log(`Starting automated full-suite route testing against ${BASE_URL}...`);

  let failures = [];
  let successes = [];

  // Helper to test a route
  async function testRoute(name, url, options = {}) {
    try {
      const res = await fetch(`${BASE_URL}${url}`, options);
      const text = await res.text();
      const status = res.status;

      if (status >= 200 && status < 400) {
        // Also check if text has unhandled runtime error
        if (text.includes("Internal Server Error") || text.includes("Unhandled Runtime Error") || text.includes("Application error")) {
          console.error(`❌ [FAIL] ${name} (${url}) -> Status ${status} but contains error text in body`);
          failures.push({ name, url, error: "Contains error in body" });
        } else {
          console.log(`✓ [PASS] ${name} (${url}) -> ${status}`);
          successes.push({ name, url, status });
        }
      } else {
        console.error(`❌ [FAIL] ${name} (${url}) -> Status ${status}`);
        failures.push({ name, url, status, body: text.slice(0, 300) });
      }
      return { status, text, headers: res.headers };
    } catch (err) {
      console.error(`❌ [FAIL] ${name} (${url}) -> Network/Fetch error:`, err.message);
      failures.push({ name, url, error: err.message });
      return null;
    }
  }

  // 1. Test Public Routes
  console.log("\n--- Testing Public Routes ---");
  await testRoute("Landing Page", "/");
  await testRoute("Login Page", "/login");
  await testRoute("Register Page", "/register");
  await testRoute("Stats API", "/api/stats");

  // 2. Login as Customer
  console.log("\n--- Logging in as Customer ---");
  const custLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "customer@metroretail.com",
      password: "password123",
    }),
  });

  const custCookies = custLoginRes.headers.get("set-cookie") || "";
  console.log(`Customer Login Status: ${custLoginRes.status}`);

  if (!custCookies) {
    console.error("❌ Failed to obtain customer session cookie!");
  }

  const custHeaders = { Cookie: custCookies };

  // 3. Test Customer Routes
  console.log("\n--- Testing Customer Routes ---");
  await testRoute("Customer Dashboard", "/customer/dashboard", { headers: custHeaders });
  await testRoute("Customer Jobs", "/customer/jobs", { headers: custHeaders });
  await testRoute("Customer New Job", "/customer/jobs/new", { headers: custHeaders });
  await testRoute("Customer Providers", "/customer/providers", { headers: custHeaders });
  await testRoute("Customer Invoices", "/customer/invoices", { headers: custHeaders });
  await testRoute("Customer Agreements", "/customer/agreements", { headers: custHeaders });
  await testRoute("Customer Facilities & Equipment", "/customer/facilities", { headers: custHeaders });
  await testRoute("Customer Settings", "/customer/settings", { headers: custHeaders });

  // Customer APIs
  await testRoute("API Auth Me", "/api/auth/me", { headers: custHeaders });
  await testRoute("API Jobs", "/api/jobs", { headers: custHeaders });
  await testRoute("API Customer Equipment", "/api/customer/equipment", { headers: custHeaders });
  await testRoute("API Customer Locations", "/api/customer/locations", { headers: custHeaders });
  await testRoute("API Invoices", "/api/invoices", { headers: custHeaders });
  await testRoute("API Agreements", "/api/agreements", { headers: custHeaders });
  await testRoute("API Providers", "/api/providers", { headers: custHeaders });

  // Test dynamic job details and invoice details
  const jobsRes = await fetch(`${BASE_URL}/api/jobs`, { headers: custHeaders });
  if (jobsRes.ok) {
    const { jobs } = await jobsRes.json();
    for (const j of (jobs || []).slice(0, 3)) {
      await testRoute(`Job Detail (${j.status})`, `/customer/jobs/${j.id}`, { headers: custHeaders });
    }
  }

  const invRes = await fetch(`${BASE_URL}/api/invoices`, { headers: custHeaders });
  if (invRes.ok) {
    const { invoices } = await invRes.json();
    for (const inv of (invoices || []).slice(0, 2)) {
      await testRoute(`Invoice Detail (#${inv.invoiceNumber})`, `/customer/invoices/${inv.id}`, { headers: custHeaders });
    }
  }

  // 4. Login as Admin / Contractor
  console.log("\n--- Logging in as Admin / Contractor ---");
  const adminLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@apexservice.com",
      password: "password123",
    }),
  });

  const adminCookies = adminLoginRes.headers.get("set-cookie") || "";
  console.log(`Admin Login Status: ${adminLoginRes.status}`);
  const adminHeaders = { Cookie: adminCookies };

  // 5. Test Admin Routes
  console.log("\n--- Testing Admin Routes ---");
  await testRoute("Admin Dashboard", "/admin/dashboard", { headers: adminHeaders });
  await testRoute("Admin Leads", "/admin/leads", { headers: adminHeaders });
  await testRoute("Admin Jobs", "/admin/jobs", { headers: adminHeaders });
  await testRoute("Admin Customers", "/admin/customers", { headers: adminHeaders });
  await testRoute("Admin Services", "/admin/services", { headers: adminHeaders });
  await testRoute("Admin Agreements", "/admin/agreements", { headers: adminHeaders });

  // Admin APIs
  await testRoute("API Admin Demand", "/api/admin/demand", { headers: adminHeaders });
  await testRoute("API Admin Customers", "/api/admin/customers", { headers: adminHeaders });

  console.log("\n=================================");
  console.log(`TOTAL PASSED: ${successes.length}`);
  console.log(`TOTAL FAILED: ${failures.length}`);
  console.log("=================================\n");

  if (failures.length > 0) {
    console.error("FAILURES DETAIL:", JSON.stringify(failures, null, 2));
    process.exit(1);
  } else {
    console.log("🎉 ALL ROUTES TESTED AND WORKING PERFECTLY!");
    process.exit(0);
  }
}

main().catch((err) => {
  console.error("Fatal test runner error:", err);
  process.exit(1);
});
