import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath:
    "/Users/rxx/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell",
});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto("http://localhost:5173/", { waitUntil: "networkidle" });
await page.waitForTimeout(600);
console.log("tabs:", await page.locator("[data-active]").count());
await page.screenshot({ path: "/tmp/tabs-home.png" });
await page.goto("http://localhost:5173/nope", { waitUntil: "networkidle" });
await page.waitForTimeout(400);
console.log("after 404 tabs:", await page.locator("[data-active]").count());
console.log("errors:", errors.slice(0, 3));
await browser.close();
