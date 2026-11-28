/**
 * Chromium resolution + launch helpers shared by the verification probes.
 *
 * The QA box only carries Playwright's headless shell, so the resolver looks in
 * the locations Playwright actually uses (newest build first) and honours
 * `CHROME_BIN` when a full Chrome is supplied for manual runs.
 */
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";

const EXECUTABLE_CANDIDATES = [
  ["chrome-headless-shell-mac-arm64", "chrome-headless-shell"],
  ["chrome-mac-arm64", "Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"],
  ["chrome-mac-arm64", "Chromium.app/Contents/MacOS/Chromium"],
  ["chrome-headless-shell-mac-x64", "chrome-headless-shell"],
  ["chrome-mac-x64", "Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"],
  ["chrome-linux64", "chrome-headless-shell"],
  ["chrome-linux64", "chrome"],
];

function candidateRoots() {
  return [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    join(homedir(), "Library/Caches/ms-playwright"),
    join(homedir(), ".cache/ms-playwright"),
  ].filter(Boolean);
}

/** Resolves the Chromium executable that Playwright should launch. */
export function resolveChromium() {
  const pinned = process.env.CHROME_BIN;
  if (pinned && existsSync(pinned)) return pinned;

  for (const root of candidateRoots()) {
    if (!existsSync(root)) continue;
    const builds = readdirSync(root)
      .filter((entry) => entry.startsWith("chromium-"))
      .sort((a, b) => Number(b.split("-")[1] || 0) - Number(a.split("-")[1] || 0));
    for (const build of builds) {
      for (const [platform, executable] of EXECUTABLE_CANDIDATES) {
        const path = join(root, build, platform, executable);
        if (existsSync(path)) return path;
      }
    }
  }

  throw new Error(
    "No Chromium build found. Set PLAYWRIGHT_BROWSERS_PATH or CHROME_BIN, or run `npx playwright install chromium`.",
  );
}

/** Launches a headless browser with deterministic rendering settings. */
export async function launchBrowser() {
  return chromium.launch({
    executablePath: resolveChromium(),
    args: ["--disable-gpu", "--no-sandbox", "--force-color-profile=srgb"],
  });
}

export const VIEWPORTS = [320, 360, 390, 414, 768, 1024, 1280, 1440, 1920];

export const MOBILE_VIEWPORT = { width: 390, height: 844 };
