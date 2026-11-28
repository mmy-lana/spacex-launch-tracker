import assert from "node:assert/strict";
import { test } from "node:test";
import { formatPayloadMass, formatSpaceDate, padZero } from "../src/lib/utils.ts";

test("padZero pads to the requested width", () => {
  assert.equal(padZero(5), "05");
  assert.equal(padZero(12), "12");
  assert.equal(padZero(7, 3), "007");
});

test("formatSpaceDate renders the documented UTC shape", () => {
  assert.equal(formatSpaceDate("2031-02-11T09:05:00.000Z"), "11 FEB 2031 | 09:05 UTC");
});

test("formatSpaceDate is timezone independent", () => {
  const original = process.env.TZ;
  try {
    process.env.TZ = "Pacific/Kiritimati";
    assert.equal(formatSpaceDate("2031-12-31T23:30:00.000Z"), "31 DEC 2031 | 23:30 UTC");
    process.env.TZ = "Pacific/Midway";
    assert.equal(formatSpaceDate("2031-12-31T23:30:00.000Z"), "31 DEC 2031 | 23:30 UTC");
  } finally {
    process.env.TZ = original;
  }
});

test("formatSpaceDate refuses to invent a date", () => {
  assert.equal(formatSpaceDate(null), "TBD");
  assert.equal(formatSpaceDate(undefined), "TBD");
  assert.equal(formatSpaceDate(""), "TBD");
  assert.equal(formatSpaceDate("nope"), "INVALID DATE");
});

test("formatPayloadMass reports both units and never fakes a zero", () => {
  assert.equal(formatPayloadMass(549054), "549,054 kg (1,210,455 lbs)");
  assert.equal(formatPayloadMass(0), "Payload Mass Unknown");
  assert.equal(formatPayloadMass(null), "Payload Mass Unknown");
  assert.equal(formatPayloadMass(undefined), "Payload Mass Unknown");
});
