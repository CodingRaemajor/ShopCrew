async function checkAuthOnVercel() {
  const BASE_URL = "https://shopcrew-tradebridge.vercel.app";

  console.log("Testing Customer Login on Vercel...");
  try {
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "customer@metroretail.com",
        password: "password123",
      }),
    });

    const loginText = await loginRes.text();
    console.log(`Customer Login Status: ${loginRes.status}`);
    console.log("Customer Login Response:", loginText);

    const cookie = loginRes.headers.get("set-cookie") || "";
    if (loginRes.status === 200 && cookie) {
      console.log("Customer logged in successfully! Testing authenticated pages on Vercel...");
      const routes = [
        "/customer/dashboard",
        "/customer/jobs",
        "/customer/providers",
        "/customer/invoices",
        "/customer/agreements",
        "/customer/facilities",
        "/customer/settings",
        "/api/jobs",
        "/api/customer/equipment",
      ];
      for (const r of routes) {
        const pageRes = await fetch(`${BASE_URL}${r}`, { headers: { Cookie: cookie } });
        const pageText = await pageRes.text();
        console.log(`Route ${r} -> ${pageRes.status} (${pageText.length} bytes)`);
        if (pageRes.status >= 400 || pageText.includes("Internal Server Error") || pageText.includes("Application error")) {
          console.error(`🚨 ERROR on ${r}:`, pageText.slice(0, 300));
        }
      }
    } else {
      console.error("🚨 Login failed on Vercel!", loginRes.status, loginText);
    }
  } catch (err) {
    console.error("🚨 Fetch exception on Vercel:", err);
  }

  console.log("\nTesting Admin Login on Vercel...");
  try {
    const adminLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@apexservice.com",
        password: "password123",
      }),
    });

    const adminLoginText = await adminLoginRes.text();
    console.log(`Admin Login Status: ${adminLoginRes.status}`);
    console.log("Admin Login Response:", adminLoginText);

    const adminCookie = adminLoginRes.headers.get("set-cookie") || "";
    if (adminLoginRes.status === 200 && adminCookie) {
      console.log("Admin logged in successfully! Testing admin pages on Vercel...");
      const adminRoutes = [
        "/admin/dashboard",
        "/admin/leads",
        "/admin/jobs",
        "/admin/customers",
        "/admin/services",
        "/admin/agreements",
        "/api/admin/demand",
      ];
      for (const r of adminRoutes) {
        const pageRes = await fetch(`${BASE_URL}${r}`, { headers: { Cookie: adminCookie } });
        const pageText = await pageRes.text();
        console.log(`Route ${r} -> ${pageRes.status} (${pageText.length} bytes)`);
        if (pageRes.status >= 400 || pageText.includes("Internal Server Error") || pageText.includes("Application error")) {
          console.error(`🚨 ERROR on ${r}:`, pageText.slice(0, 300));
        }
      }
    } else {
      console.error("🚨 Admin login failed on Vercel!", adminLoginRes.status, adminLoginText);
    }
  } catch (err) {
    console.error("🚨 Fetch exception on Vercel:", err);
  }
}

checkAuthOnVercel();
