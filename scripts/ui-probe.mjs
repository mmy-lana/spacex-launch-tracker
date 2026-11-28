/**
 * UI regression probe: axe + layout + contrast + metadata + honest-degradation
 * checks against a production build pointed at the local fixture API.
 *
 *   node scripts/ui-probe.mjs
 *
 * Report: /tmp/spacex-launch-tracker-ui-report.json
 */
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { startFixture } from "./fixture-api.mjs";
import { launchBrowser, VIEWPORTS } from "./browser.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const AXE = readFileSync(join(ROOT, "node_modules/axe-core/axe.min.js"), "utf8");
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"];
const REPORT_PATH = "/tmp/spacex-launch-tracker-ui-report.json";

const results = [];
function check(state, name, ok, detail = "") {
  results.push({ state, name, ok, detail });
  if (!ok) console.log(`  ✗ [${state}] ${name}${detail ? ` — ${detail}` : ""}`);
}

async function freePort() {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.on("error", reject);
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
      if (res.status < 500) return true;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`server did not answer at ${url}`);
}

/**
 * Builds the app with the fixture as its upstream.
 *
 * The home route is statically prerendered (ISR, 1 h), so auditing it requires
 * a build made while the feed is reachable — otherwise the audit would only
 * ever see the build-time outage page.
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
  const child = spawn(
    join(ROOT, "node_modules/.bin/next"),
    ["start", "-p", String(port), "-H", "127.0.0.1"],
    { cwd: ROOT, env: { ...process.env, ...env }, stdio: "ignore" },
  );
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

/**
 * Navigates and waits for the document plus client-side data, without relying
 * on `networkidle` (a single keep-alive socket can keep it pending forever).
 */
async function open(page, url) {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForSelector("main", { timeout: 30_000 }).catch(() => {});
  await page.waitForTimeout(350);
}

const CONTRAST_AUDIT = () => {
  const parse = (value) => {
    const match = String(value).match(/rgba?\(([^)]+)\)/);
    if (!match) return null;
    const parts = match[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    if (parts.length < 3 || parts.some(Number.isNaN)) return null;
    return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
  };
  const luminance = ({ r, g, b }) => {
    const channel = (v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  };
  const ratio = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const over = (fg, bg) => ({
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  });
  const solid = { r: 10, g: 14, b: 21, a: 1 }; // graphite-950, the page canvas

  const backgroundOf = (element) => {
    const layers = [];
    let node = element;
    while (node && node.nodeType === 1) {
      const style = getComputedStyle(node);
      const color = parse(style.backgroundColor);
      // Gradients are approximated by the nearest solid ancestor, which is
      // conservative here because both stops sit in the same neutral ramp.
      if (color && color.a > 0) layers.push(color);
      node = node.parentElement;
    }
    return layers.reverse().reduce((acc, layer) => over(layer, acc), solid);
  };

  const offenders = [];
  let checked = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.textContent.trim();
    if (!text) continue;
    const parent = node.parentElement;
    if (!parent) continue;
    if (parent.closest('[aria-hidden="true"], .sr-only, [hidden]')) continue;
    const rect = parent.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) continue;
    const style = getComputedStyle(parent);
    if (style.visibility === "hidden" || style.display === "none" || Number(style.opacity) === 0) continue;
    const fg = parse(style.color);
    if (!fg) continue;
    const size = parseFloat(style.fontSize);
    const bold = Number(style.fontWeight) >= 700;
    const large = size >= 24 || (bold && size >= 18.66);
    const background = backgroundOf(parent);
    const effectiveFg = fg.a < 1 ? over(fg, background) : fg;
    const value = ratio(effectiveFg, background);
    checked += 1;
    const minimum = large ? 3 : 4.5;
    if (value + 1e-6 < minimum) {
      offenders.push({
        text: text.slice(0, 48),
        ratio: Number(value.toFixed(2)),
        minimum,
        selector: `${parent.tagName.toLowerCase()}.${(parent.className || "").toString().split(" ").slice(0, 3).join(".")}`,
      });
    }
  }
  offenders.sort((a, b) => a.ratio - b.ratio);
  return { checked, offenders: offenders.slice(0, 8), worst: offenders[0]?.ratio ?? null };
};

const LAYOUT_AUDIT = () => {
  const isInlineLink = (el) => {
    if (el.tagName !== "A") return false;
    const prose = el.closest("p, li, dd, blockquote");
    return Boolean(prose) && getComputedStyle(el).display === "inline";
  };
  const interactive = Array.from(
    document.querySelectorAll('a[href], button, [role="button"], input, select, textarea, [tabindex]:not([tabindex="-1"])'),
  ).filter((el) => {
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && getComputedStyle(el).visibility !== "hidden";
  });

  const small = interactive
    .map((el) => {
      const rect = el.getBoundingClientRect();
      return {
        tag: el.tagName,
        label: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        inline: isInlineLink(el),
      };
    })
    .filter((item) => !item.inline && (item.width < 24 || item.height < 24));

  const unnamed = interactive.filter((el) => {
    const name =
      el.getAttribute("aria-label") ||
      el.getAttribute("aria-labelledby") ||
      el.getAttribute("title") ||
      el.textContent.trim() ||
      (el.tagName === "INPUT" ? el.getAttribute("placeholder") : "");
    if (name && name.trim()) return false;
    const labelled = el.id && document.querySelector(`label[for="${el.id}"]`);
    return !labelled;
  }).map((el) => el.tagName);

  return {
    overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    small,
    unnamed,
    h1Count: document.querySelectorAll("h1").length,
    landmarks: {
      header: document.querySelectorAll("header").length,
      main: document.querySelectorAll("main").length,
      footer: document.querySelectorAll("footer").length,
      nav: document.querySelectorAll("nav").length,
    },
  };
};

const FOCUS_AUDIT = () => {
  const focusables = Array.from(
    document.querySelectorAll('a[href], button, input, [tabindex]:not([tabindex="-1"])'),
  ).slice(0, 6);
  const report = [];
  for (const el of focusables) {
    el.focus();
    const style = getComputedStyle(el);
    const outline = parseFloat(style.outlineWidth) || 0;
    const shadow = style.boxShadow && style.boxShadow !== "none" ? 2 : 0;
    report.push({
      tag: el.tagName,
      label: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 24),
      width: Math.max(outline, shadow),
    });
  }
  return report;
};

async function auditState(page, state, url) {
  const consoleErrors = [];
  const onConsole = (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  };
  page.on("console", onConsole);
  await open(page, url);
  const response = await page.waitForLoadState("load").then(() => page.evaluate(() => document.readyState));
  void response;
  check(state, "document reached interactive state", response === "complete" || response === "interactive", String(response));

  await page.addScriptTag({ content: AXE });
  const axe = await page.evaluate(async (tags) => {
    const result = await window.axe.run(document, {
      runOnly: { type: "tag", values: tags },
      resultTypes: ["violations"],
    });
    return result.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.length,
      target: violation.nodes[0]?.target?.join(" ") ?? "",
    }));
  }, AXE_TAGS);
  check(state, "axe violations = 0", axe.length === 0, axe.map((v) => `${v.id}(${v.nodes})`).join(", "));

  const layout = await page.evaluate(LAYOUT_AUDIT);
  check(state, "no horizontal overflow", layout.overflow === 0, `${layout.overflow}px`);
  check(state, "targets ≥ 24×24", layout.small.length === 0, JSON.stringify(layout.small.slice(0, 3)));
  check(state, "controls are named", layout.unnamed.length === 0, layout.unnamed.join(","));
  check(state, "exactly one h1", layout.h1Count === 1, String(layout.h1Count));
  check(
    state,
    "landmarks present",
    layout.landmarks.main === 1 && layout.landmarks.header === 1,
    JSON.stringify(layout.landmarks),
  );

  const contrast = await page.evaluate(CONTRAST_AUDIT);
  check(state, "text contrast ≥ AA", contrast.offenders.length === 0, JSON.stringify(contrast.offenders.slice(0, 3)));

  const focus = await page.evaluate(FOCUS_AUDIT);
  check(
    state,
    "focus ring ≥ 2px",
    focus.every((item) => item.width >= 2),
    JSON.stringify(focus.filter((item) => item.width < 2).slice(0, 3)),
  );

  check(state, "no console errors", consoleErrors.length === 0, consoleErrors.slice(0, 2).join(" | "));
  page.off("console", onConsole);

  return { axe, layout, contrast, focus, consoleErrors };
}

async function main() {
  console.log("starting fixture API (ok mode) + production server…");
  const fixture = await startFixture({ mode: "ok" });
  const fixtureUrl = `http://127.0.0.1:${fixture.port}/v4`;
  console.log("building against the fixture…");
  await buildAgainst({ SPACEX_API_URL: fixtureUrl });
  const app = await startApp({ SPACEX_API_URL: fixtureUrl });
  const browser = await launchBrowser();
  const summaries = {};

  try {
    // ---- per-viewport rendering audits
    for (const width of VIEWPORTS) {
      const page = await browser.newPage({ viewport: { width, height: width < 768 ? 844 : 900 } });
      const states = [
        ["home/" + width, `${app.base}/`],
        ["manifest/" + width, `${app.base}/launches`],
        ["detail/" + width, `${app.base}/launches/101`],
      ];
      for (const [state, url] of states) {
        summaries[state] = await auditState(page, state, url);
      }
      await page.close();
    }

    // ---- document metadata, static files and response headers
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await open(page, `${app.base}/`);
    const meta = await page.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "",
      ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute("content") ?? "",
      icon: document.querySelector('link[rel="icon"]')?.getAttribute("href") ?? "",
      lang: document.documentElement.lang,
      themeColor: document.querySelector('meta[name="theme-color"]')?.getAttribute("content") ?? "",
    }));
    check("document", "title is set", meta.title.length > 0, meta.title);
    check("document", "description 50–200 chars", meta.description.length >= 50 && meta.description.length <= 200, String(meta.description.length));
    check("document", "canonical link", meta.canonical.length > 0, meta.canonical);
    check("document", "og:title", meta.ogTitle.length > 0, meta.ogTitle);
    check("document", "lang declared", meta.lang.length >= 2, meta.lang);

    const iconPath = meta.icon || "/favicon.ico";
    const iconRes = await fetch(new URL(iconPath, app.base));
    const iconType = iconRes.headers.get("content-type") ?? "";
    check("document", "favicon fetches", iconRes.ok, `${iconRes.status} ${iconType}`);
    check("document", "favicon has an image type", /image\//.test(iconType), iconType);

    const homeHeaders = await fetch(`${app.base}/`);
    const headerMap = Object.fromEntries(homeHeaders.headers.entries());
    for (const header of [
      "content-security-policy",
      "x-content-type-options",
      "x-frame-options",
      "referrer-policy",
      "permissions-policy",
    ]) {
      check("headers", `${header} present`, Boolean(headerMap[header]), headerMap[header] ?? "missing");
    }
    check("headers", "X-Powered-By removed", !headerMap["x-powered-by"], headerMap["x-powered-by"] ?? "");

    const robots = await fetch(`${app.base}/robots.txt`);
    const robotsBody = await robots.text();
    check("seo", "robots.txt served", robots.ok && robotsBody.includes("Sitemap:"), `${robots.status}`);
    const sitemap = await fetch(`${app.base}/sitemap.xml`);
    const sitemapBody = await sitemap.text();
    check("seo", "sitemap.xml served", sitemap.ok && sitemapBody.includes("<urlset"), `${sitemap.status}`);

    const missing = await fetch(`${app.base}/launches/9999`, { redirect: "manual" });
    check("route", "unknown flight answers 404", missing.status === 404, String(missing.status));

    // ---- countdown truthfulness (UI-002) on the hero
    await open(page, `${app.base}/`);
    const hero = await page.evaluate(() => {
      const text = document.querySelector("main section")?.textContent ?? "";
      return {
        next: /NEXT MISSION/.test(text),
        units: ["Days", "Hours", "Mins", "Secs"].filter((unit) => text.includes(unit)),
        live: /LIVE LAUNCH IN PROGRESS/.test(text),
        flight: /FLIGHT #\d+/.test(text),
      };
    });
    check("countdown", "hero labels the future launch NEXT MISSION", hero.next && !hero.live, JSON.stringify(hero));
    check("countdown", "countdown renders four units", hero.units.length === 4, hero.units.join(","));
    check("countdown", "hero carries the flight number", hero.flight, "");

    // A launch three days past its date but flagged `upcoming: true` upstream
    // must not be labelled upcoming anywhere in the app (BUG-002).
    await open(page, `${app.base}/launches`);
    await page.waitForFunction(() => document.body.textContent.includes("Nusantara"), null, { timeout: 20_000 });
    const stale = await page.evaluate(() => {
      const card = Array.from(document.querySelectorAll("div")).find((el) =>
        el.textContent?.includes("Nusantara Comsat") && el.querySelector("span"),
      );
      return { text: (card?.closest("div.rounded-xl") ?? card)?.textContent?.slice(0, 160) ?? "" };
    });
    check("status", "stale upstream `upcoming` flag is overridden", !/Nusantara Comsat[\s\S]{0,80}UPCOMING/.test(stale.text), stale.text.slice(0, 80));

    await page.close();
    await app.close();

    // ---- honest degradation: point a fresh server at a port with no listener
    console.log("starting production server with a dead upstream…");
    const deadPort = await freePort();
    const outageApp = await startApp({ SPACEX_API_URL: `http://127.0.0.1:${deadPort}/v4` });
    try {
      const outage = await auditForOutage(browser, outageApp.base);
      for (const [name, ok, detail] of outage) check("outage", name, ok, detail);
    } finally {
      await outageApp.close();
    }
    await fixture.close();

    // ---- REL-001/REL-002: a hanging upstream must not stall the API route
    console.log("starting fixture API (hang mode) + production server…");
    const hangFixture = await startFixture({ mode: "hang" });
    const hangApp = await startApp({ SPACEX_API_URL: `http://127.0.0.1:${hangFixture.port}/v4` });
    try {
      const startedAt = Date.now();
      const res = await fetch(`${hangApp.base}/api/launches`);
      const elapsed = Date.now() - startedAt;
      check("rel-001", "hanging upstream answers < 8s", elapsed < 8000, `${elapsed}ms`);
      check("rel-001", "hanging upstream returns 503 (not fake data)", res.status === 503, String(res.status));
      const body = await res.text();
      check("rel-001", "503 body explains the outage", /unreachable/i.test(body), body.slice(0, 80));
    } finally {
      await hangApp.close();
      await hangFixture.close();
    }
  } finally {
    await browser.close();
    await app.close().catch(() => {});
    await fixture.close().catch(() => {});
  }

  const passed = results.filter((r) => r.ok).length;
  writeFileSync(REPORT_PATH, JSON.stringify({ results, summaries }, null, 2));
  const failures = results.filter((r) => !r.ok);
  console.log(`\n${passed}/${results.length} UI checks passed · ${VIEWPORTS.length} viewports · 3 routes each`);
  console.log(`report ${REPORT_PATH}`);
  if (failures.length) {
    console.log(`\n${failures.length} failing checks:`);
    for (const failure of failures.slice(0, 25)) {
      console.log(`  ✗ [${failure.state}] ${failure.name} — ${failure.detail}`);
    }
    process.exitCode = 1;
  }
}

async function auditForOutage(browser, base) {
  const findings = [];
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  // `/` is statically prerendered with ISR, so an upstream outage is answered
  // by the cached page, not by a live failure. Only uncached surfaces are
  // asserted here; the `/api/launches` route is covered by the hang-mode phase.
  await open(page, `${base}/`);
  const homeText = await page.evaluate(() => document.body.textContent ?? "");
  findings.push([
    "home still renders for an outage (cached/ISR)",
    homeText.length > 200 && (await page.locator("main").count()) === 1,
    homeText.slice(0, 60),
  ]);

  await open(page, `${base}/launches`);
  await page
    .waitForSelector("text=MANIFEST UNAVAILABLE", { timeout: 30_000 })
    .catch(() => {});
  const manifestText = await page.evaluate(() => document.body.textContent ?? "");
  findings.push(["manifest shows an error state, not an empty list", /MANIFEST UNAVAILABLE/i.test(manifestText), manifestText.slice(0, 80)]);
  findings.push(["manifest offers a retry", (await page.getByRole("button", { name: /retry/i }).count()) > 0, ""]);

  // A flight that was never fetched, so the data cache cannot answer for it.
  await open(page, `${base}/launches/12345`);
  const detailText = await page.evaluate(() => document.body.textContent ?? "");
  findings.push([
    "detail does not claim the flight is missing",
    /UPSTREAM DATA UNAVAILABLE/i.test(detailText) && /not/i.test(detailText),
    detailText.slice(0, 80),
  ]);

  await page.close();
  return findings;
}

await main();
