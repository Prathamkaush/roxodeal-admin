const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const output = path.resolve("admin/artifacts/product-details");
fs.mkdirSync(output, { recursive: true });
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="220"><rect width="300" height="220" fill="#dcecf5"/><text x="30" y="110" font-size="24" fill="#123e60">Wholesale product</text></svg>';
function fixture() {
  const sellers = Array.from({ length: 12 }, (_, i) => ({
    id: "s" + i,
    userId: "u" + i,
    company: "Supplier " + i,
    name: "Seller " + i,
    city: "Delhi",
    state: "Delhi",
    address: "Industrial Area",
    pincode: "110001",
    gst: "GST123",
    pan: "PAN123",
    years: 5,
    category: "Raw Textiles",
    kyc: i < 10 ? "Approved" : "Not Submitted",
    credits: 0,
    plan: "free",
    active: true,
    email: "seller" + i + "@example.com",
    phone: "+91999999999" + i,
    profileImage:
      i === 0 ? "http://localhost:4000/api/files/public/logo.webp" : null,
  }));
  const products = Array.from({ length: 12 }, (_, i) => ({
    id: "p" + i,
    sellerId: "s" + (i % 12),
    name: "Cotton fabric " + i,
    description: "Quality cotton fabric available in bulk.",
    category: "Raw Textiles",
    price: 120,
    moq: 100,
    unit: "piece",
    status: "Active",
    image: "http://localhost:4000/api/files/public/one.webp",
    images: Array.from(
      { length: i === 0 ? 5 : 1 },
      (_, j) =>
        "http://localhost:4000/api/files/public/" +
        (j === 0 ? "one" : j) +
        ".webp",
    ),
    specifications: {},
  }));
  return {
    sellers,
    products,
    plans: [{ id: "free", name: "Free", listings: 50, credits: 0, price: 0 }],
    categories: [{ id: "c1", name: "Raw Textiles" }],
    leads: [],
    claims: [],
    saved: [],
    profile: {
      name: "Test",
      company: "Test Company",
      email: "seller0@example.com",
      phone: "+919999999990",
      city: "Delhi",
      state: "Delhi",
      address: "Industrial Area",
    },
    activity: [],
    cms: {},
    notifications: [],
    payments: [],
    documents: [],
    enquiries: [],
    protections: [],
    buyers: [],
  };
}
(async () => {
  const browser = await chromium.launch({
    executablePath:
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    headless: true,
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
    });
    const state = fixture();
    state.products[0].price = 654;
    state.products[0].maximumPrice = 999;
    state.products[0].subcategory = "Door hardware";
    state.products[0].specifications = {
      Material: "Stainless steel",
      Finish: "Satin",
    };
    state.products[1].status = "Inactive";
    state.products[1].sellerId = "s0";
    state.products[2].status = "Deleted";
    state.products[2].sellerId = "s0";
    const route = async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.startsWith("/api/files/public/"))
        return route.fulfill({ contentType: "image/svg+xml", body: svg });
      return route.fulfill({ json: state });
    };
    await context.route("**/api/**", route);
    await context.addInitScript(() =>
      sessionStorage.setItem(
        "roxodeal-session",
        JSON.stringify({
          accessToken: "test",
          user: { id: "admin", role: "ADMIN", name: "Admin" },
        }),
      ),
    );
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const base = process.env.PREVIEW_URL || "http://127.0.0.1:3012";
    await page.goto(base + "/admin/products");
    const title = page.getByRole("link", {
      name: "Cotton fabric 0",
      exact: true,
    });
    await title.waitFor();
    assert.equal(await title.getAttribute("href"), "/admin/products/p0");
    await title.click();
    await page.waitForURL("**/admin/products/p0");
    await page
      .getByRole("heading", { name: "Cotton fabric 0", exact: true })
      .waitFor();
    await page
      .getByRole("heading", { name: "Description", exact: true })
      .waitFor();
    assert.equal(
      await page.getByText("Door hardware", { exact: true }).count(),
      1,
    );
    assert.equal(
      await page.getByText("Stainless steel", { exact: true }).count(),
      1,
    );
    assert.ok(
      (await page.locator(".rx-admin-product-price").innerText()).includes(
        "654",
      ),
    );
    assert.equal(
      await page.locator(".rx-admin-product-thumbnails button").count(),
      5,
    );
    await page
      .getByRole("button", { name: "View product image 5", exact: true })
      .click();
    assert.ok(
      (
        await page.locator(".rx-admin-product-image img").getAttribute("src")
      ).endsWith("/4.webp"),
    );
    assert.equal(
      await page
        .getByRole("link", { name: "View seller details", exact: true })
        .getAttribute("href"),
      "/admin/sellers/s0",
    );
    assert.equal(
      await page
        .getByRole("link", { name: "View public listing", exact: true })
        .getAttribute("target"),
      "_blank",
    );
    await page.screenshot({
      path: path.join(output, "desktop.png"),
      fullPage: true,
    });
    await page.reload();
    await page
      .getByRole("heading", { name: "Cotton fabric 0", exact: true })
      .waitFor();
    await page.goto(base + "/products/p0");
    await page.waitForURL("**/admin/products/p0");
    await page
      .getByRole("heading", { name: "Cotton fabric 0", exact: true })
      .waitFor();
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "Mobile details should not overflow",
    );
    await page.screenshot({
      path: path.join(output, "mobile.png"),
      fullPage: true,
    });
    await page.goto(base + "/admin/products/p1");
    await page
      .getByRole("heading", { name: "Cotton fabric 1", exact: true })
      .waitFor();
    assert.equal(
      await page
        .locator(".rx-admin-product-summary")
        .getByText("Inactive", { exact: true })
        .count(),
      1,
    );
    assert.equal(
      await page
        .getByRole("link", { name: "View public listing", exact: true })
        .count(),
      0,
    );
    await page.goto(base + "/admin/products/p2");
    await page
      .getByRole("heading", { name: "Cotton fabric 2", exact: true })
      .waitFor();
    assert.equal(
      await page
        .locator(".rx-admin-product-summary")
        .getByText("Deleted", { exact: true })
        .count(),
      1,
    );
    await page
      .getByText("This product was deleted by its seller.", { exact: false })
      .waitFor();
    assert.equal(
      await page
        .getByRole("link", { name: "View public listing", exact: true })
        .count(),
      0,
    );
    await page
      .getByRole("link", { name: "View seller details", exact: true })
      .click();
    await page
      .getByRole("heading", { name: "Business profile", exact: true })
      .waitFor();
    await page
      .getByRole("link", { name: "Cotton fabric 2", exact: true })
      .click();
    await page.waitForURL("**/admin/products/p2");
    await page.goto(base + "/admin/products/not-a-real-product");
    await page
      .getByRole("heading", { name: "Product not found", exact: true })
      .waitFor();
    await page
      .getByRole("link", { name: "Back to products", exact: true })
      .click();
    await page.waitForURL("**/admin/products");
    const anonymous = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
    });
    await anonymous.route("**/api/**", route);
    const signedOut = await anonymous.newPage();
    await signedOut.goto(base + "/products/p0");
    await signedOut.waitForURL("**/admin/products/p0");
    await signedOut
      .getByRole("heading", { name: "Sign in to Roxodeal admin", exact: true })
      .waitFor();
    assert.equal(
      await signedOut.locator(".rx-admin-product-overview").count(),
      0,
      "Product details stay behind the admin sign-in gate",
    );
    await anonymous.close();
    assert.equal(errors.length, 0, errors.join("\n"));
    console.log(
      "Passed: corrected list links, admin detail route, legacy redirect, reload, five-image gallery, specifications/pricing/seller links, inactive/deleted records, seller product links, mobile overflow, missing product, and sign-in gate.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
