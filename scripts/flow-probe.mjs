/**
 * Flow probe: drives the interactions a user actually performs against a
 * production build wired to the local fixture API.
 *
 *   node scripts/flow-probe.mjs
 *
 * Report: /tmp/spacex-launch-tracker-flow-report.json
 */
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { startFixture } from "./fixture-api.mjs";
import { launchBrowser, MOBILE_VIEWPORT } from "./browser.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPORT_PATH = "/tmp/spacex-launch-tracker-flow-report.json";

const checks = [];
function check(name, ok, detail = "") {
  checks.push({ name, ok, detail });
  if (!ok) console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
}

async function freePort() {
  return new Promise((resolve) => {
    const srv = createServer();
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function waitForHttp(url, timeoutMs = 120_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { redirect: "manual" });
      if (res.status < 500) return;
    } catch {
      /* keep waiting */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`no answer from ${url}`);
}

/**
 * The home route is statically prerendered with ISR, so the build has to see a
 * reachable feed before the countdown flow can be exercised at all.
 */
async function buildAgainst(env) {
  const child = spawn(join(ROOT, "node_modules/.bin/next"), ["build"], {
    cwd: ROOT,
    env: { ...process.env, ...env },
    stdio: "ignore",
  });
  const code = await new Promise((resolve) => child.once("exit", resolve));
  if (code !== 0) throw new Error(`next build failed with exit code ${code}`);
}

async function startApp(env) {
  const port = await freePort();
  const child = spawn(join(ROOT, "node_modules/.bin/next"), ["start", "-p", String(port), "-H", "127.0.0.1"], {
    cwd: ROOT,
    env: { ...process.env, ...env },
    stdio: "ignore",
  });
  const base = `http://127.0.0.1:${port}`;
  await waitForHttp(base);
  return {
    base,
    close: () =>
      new Promise((resolve) => {
        if (child.exitCode !== null) return resolve();
        child.once("exit", () => resolve());
        child.kill("SIGTERM");
      }),
  };
}

const resultCount = async (page) => {
  const text = await page.locator("text=/SHOWING \\d+ MISSIONS/").first().textContent();
  return Number(text.match(/SHOWING (\d+) MISSIONS/)?.[1] ?? -1);
};

async function main() {
  const fixture = await startFixture({ mode: "ok" });
  const fixtureUrl = `http://127.0.0.1:${fixture.port}/v4`;
  console.log("building against the fixture…");
  await buildAgainst({ SPACEX_API_URL: fixtureUrl });
  const app = await startApp({ SPACEX_API_URL: fixtureUrl });
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  try {
    // ---- manifest: data, filtering, sorting
    await page.goto(`${app.base}/launches`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("text=/SHOWING \\d+ MISSIONS/", { timeout: 30_000 });
    await page.waitForFunction(
      () => /SHOWING [1-9]\d* MISSIONS/.test(document.body.textContent ?? ""),
      null,
      { timeout: 30_000 },
    );
    check("manifest lists every fixture mission", (await resultCount(page)) === 6, String(await resultCount(page)));

    const search = page.getByLabel("Search missions");
    await search.fill("aurora");
    await page.waitForFunction(() => /SHOWING 1 MISSIONS/.test(document.body.textContent ?? ""), null, { timeout: 10_000 }).catch(() => {});
    check("search narrows the manifest", (await resultCount(page)) === 1, String(await resultCount(page)));

    await page.getByRole("button", { name: "Clear Search" }).click();
    await page.waitForFunction(() => /SHOWING 6 MISSIONS/.test(document.body.textContent ?? ""), null, { timeout: 10_000 }).catch(() => {});
    check("clear search restores the list", (await resultCount(page)) === 6, String(await resultCount(page)));

    const upcomingFilter = page.getByRole("button", { name: "Upcoming" });
    await upcomingFilter.click();
    check("active filter exposes aria-pressed", (await upcomingFilter.getAttribute("aria-pressed")) === "true", "");
    await page.waitForFunction(() => /SHOWING 2 MISSIONS/.test(document.body.textContent ?? ""), null, { timeout: 10_000 }).catch(() => {});
    const upcomingCount = await resultCount(page);
    check("upcoming filter keeps only future missions", upcomingCount === 2, String(upcomingCount));

    const failedFilter = page.getByRole("button", { name: "Failed" });
    await failedFilter.click();
    check("filters are mutually exclusive", (await failedFilter.getAttribute("aria-pressed")) === "true" && (await upcomingFilter.getAttribute("aria-pressed")) === "false", "");
    await page.waitForFunction(() => /SHOWING 1 MISSIONS/.test(document.body.textContent ?? ""), null, { timeout: 10_000 }).catch(() => {});
    check("failed filter finds the failed mission", (await resultCount(page)) === 1, String(await resultCount(page)));
    check("that mission is Kepler Pathfinder", await page.getByText("Kepler Pathfinder").first().isVisible(), "");

    await page.getByRole("button", { name: "All" }).click();
    await page.getByRole("button", { name: /OLDEST FIRST|NEWEST FIRST/ }).click();
    await page.waitForTimeout(200);
    const firstBeforeSort = await page.locator("main h2").first().textContent();
    await page.getByRole("button", { name: /OLDEST FIRST|NEWEST FIRST/ }).click();
    await page.waitForTimeout(300);
    const firstAfterSort = await page.locator("main h2").first().textContent();
    check("sort toggle reorders the grid", firstBeforeSort !== firstAfterSort, `${firstBeforeSort} → ${firstAfterSort}`);

    // ---- stale upstream state (BUG-002) on a real card
    const staleCard = page.locator("div.rounded-xl", { hasText: "Nusantara Comsat" }).first();
    const staleText = (await staleCard.textContent()) ?? "";
    check("a flown mission is not labelled upcoming", /SUCCESSFUL/.test(staleText) && !/UPCOMING/.test(staleText), staleText.slice(0, 70));

    // ---- navigation into a flight and back
    const auroraCard = page.locator("div.rounded-xl", { hasText: "Aurora Relay 1" }).first();
    await auroraCard.getByRole("link", { name: "Full Flight Details →" }).click();
    await page.waitForURL(/\/launches\/\d+/, { timeout: 20_000 });
    check("card opens the flight page", page.url().endsWith("/launches/101"), page.url());
    const detailText = (await page.locator("main").textContent()) ?? "";
    check("detail names the mission", /Aurora Relay 1/.test(detailText), detailText.slice(0, 60));
    check("detail shows this mission's own vehicle", /Callisto Alpha/.test(detailText), "");
    await page.getByRole("link", { name: "← Back to Manifest" }).click();
    await page.waitForURL(/\/launches$/, { timeout: 20_000 });
    check("back link returns to the manifest", /\/launches$/.test(page.url()), page.url());

    // ---- honest fallbacks on the detail route
    await page.goto(`${app.base}/launches/96`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("main", { timeout: 20_000 });
    const noRocket = (await page.locator("main").textContent()) ?? "";
    check("mission without a rocket id says so", /NO VEHICLE SPECIFICATIONS ON RECORD FOR THIS MISSION/.test(noRocket), noRocket.slice(0, 80));
    check("missing details are not invented", /No mission notes|No extended/i.test(noRocket) || !/details/i.test(noRocket), "");

    const missing = await page.goto(`${app.base}/launches/424242`, { waitUntil: "domcontentloaded" });
    check("unknown flight answers 404", missing?.status() === 404, String(missing?.status()));

    // ---- keyboard: skip link comes first and moves focus
    await page.goto(`${app.base}/launches`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("main", { timeout: 20_000 });
    await page.keyboard.press("Tab");
    const firstFocus = await page.evaluate(() => ({
      text: (document.activeElement?.textContent ?? "").trim(),
      href: document.activeElement?.getAttribute?.("href") ?? "",
    }));
    check("first tab stop is the skip link", /Skip to mission content/i.test(firstFocus.text), JSON.stringify(firstFocus));
    await page.keyboard.press("Enter");
    await page.waitForTimeout(300);
    const focusAfterSkip = await page.evaluate(() => document.activeElement?.id ?? "");
    check("skip link moves focus into main", focusAfterSkip === "main", focusAfterSkip);

    // ---- the countdown actually ticks
    await page.goto(`${app.base}/`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("main", { timeout: 20_000 });
    const readSeconds = () =>
      page.evaluate(() => {
        const text = document.querySelector("main section")?.textContent ?? "";
        return Array.from(text.matchAll(/\d{2}/g)).map((match) => match[0]).join("-");
      });
    const before = await readSeconds();
    await page.waitForTimeout(1600);
    const after = await readSeconds();
    check("countdown ticks every second", before !== "" && after !== "" && before !== after, `${before} → ${after}`);

    // ---- mobile: single-column grid, nav reachable
    const mobile = await browser.newPage({ viewport: MOBILE_VIEWPORT, isMobile: true, hasTouch: true });
    await mobile.goto(`${app.base}/launches`, { waitUntil: "domcontentloaded" });
    await mobile.waitForSelector("main", { timeout: 20_000 });
    const columns = await mobile.evaluate(() => {
      const grid = document.querySelector("main .grid");
      if (!grid) return 0;
      return getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    });
    check("mobile manifest is a single column", columns === 1, String(columns));
    await mobile.getByRole("navigation").getByRole("link", { name: "Manifest" }).click();
    await mobile.waitForURL(/\/launches$/, { timeout: 20_000 });
    check("mobile nav reaches the manifest", /\/launches$/.test(mobile.url()), mobile.url());
    await mobile.goto(`${app.base}/launches/101`, { waitUntil: "domcontentloaded" });
    await mobile.waitForSelector("main", { timeout: 20_000 });
    const mobileOverflow = await mobile.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    check("mobile detail has no horizontal overflow", mobileOverflow === 0, `${mobileOverflow}px`);
    await mobile.close();
  } finally {
    await page.close();
    await browser.close();
    await app.close();
    await fixture.close();
  }

  const passed = checks.filter((c) => c.ok).length;
  writeFileSync(REPORT_PATH, JSON.stringify(checks, null, 2));
  console.log(`\n${passed}/${checks.length} flow checks passed`);
  console.log(`report ${REPORT_PATH}`);
  if (passed !== checks.length) process.exitCode = 1;
}

await main();
