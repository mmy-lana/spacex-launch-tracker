import assert from "node:assert/strict";
import { test } from "node:test";
import { getLaunchDisplayStatus, LAUNCH_STATUS_GRACE_MS } from "../src/lib/launch-status.ts";

const NOW = Date.parse("2031-04-01T12:00:00.000Z");
const at = (offsetMs: number) => new Date(NOW + offsetMs).toISOString();
const HOUR = 60 * 60 * 1000;

test("a future date is upcoming even when the upstream flag says otherwise", () => {
  assert.equal(
    getLaunchDisplayStatus({ date_utc: at(6 * HOUR), upcoming: false, success: null }, NOW),
    "upcoming",
  );
});

test("a launch inside the grace window is still upcoming", () => {
  assert.equal(
    getLaunchDisplayStatus({ date_utc: at(-HOUR), upcoming: true, success: null }, NOW),
    "upcoming",
  );
});

test("the grace window boundary flips to the flown state", () => {
  const justInside = getLaunchDisplayStatus(
    { date_utc: at(-LAUNCH_STATUS_GRACE_MS + 1000), upcoming: true, success: true },
    NOW,
  );
  const justOutside = getLaunchDisplayStatus(
    { date_utc: at(-LAUNCH_STATUS_GRACE_MS - 1000), upcoming: true, success: true },
    NOW,
  );
  assert.equal(justInside, "upcoming");
  assert.equal(justOutside, "success");
});

test("a stale upcoming flag on a flown mission is overridden", () => {
  assert.equal(
    getLaunchDisplayStatus({ date_utc: at(-72 * HOUR), upcoming: true, success: true }, NOW),
    "success",
  );
  assert.equal(
    getLaunchDisplayStatus({ date_utc: at(-72 * HOUR), upcoming: true, success: false }, NOW),
    "failure",
  );
});

test("a flown mission with an unknown outcome reports tbd, not success", () => {
  assert.equal(
    getLaunchDisplayStatus({ date_utc: at(-72 * HOUR), upcoming: false, success: null }, NOW),
    "tbd",
  );
});

test("an unparseable date falls back to the upstream flag", () => {
  assert.equal(
    getLaunchDisplayStatus({ date_utc: "not-a-date", upcoming: true, success: null }, NOW),
    "upcoming",
  );
  assert.equal(
    getLaunchDisplayStatus({ date_utc: "", upcoming: false, success: true }, NOW),
    "success",
  );
  assert.equal(
    getLaunchDisplayStatus({ date_utc: "", upcoming: false, success: null }, NOW),
    "tbd",
  );
});

test("the derivation is independent of the host timezone", () => {
  const iso = at(-30 * HOUR);
  const original = process.env.TZ;
  try {
    for (const zone of ["UTC", "America/Los_Angeles", "Asia/Tokyo", "Australia/Sydney"]) {
      process.env.TZ = zone;
      assert.equal(
        getLaunchDisplayStatus({ date_utc: iso, upcoming: true, success: false }, NOW),
        "failure",
        `timezone ${zone}`,
      );
    }
  } finally {
    process.env.TZ = original;
  }
});
