import test from "node:test";
import assert from "node:assert/strict";
import {
  PLANS,
  ADDONS,
  calculatePlanPrice,
  calculateMonthlyEquivalent,
  canRevokeOrPause,
  isAddonRedundantForPlan,
  isPairingCodeValid,
  getPlanById,
} from "./catalog.ts";
import { COMPATIBILITY_MATRIX } from "./compatibility.ts";

test("catalog exposes exact INR pricing tiers", () => {
  assert.deepEqual(
    PLANS.map((p) => [p.id, p.monthlyInr]),
    [
      ["free", 0],
      ["basic", 149],
      ["premium", 349],
      ["ultra", 699],
      ["business", 1499],
    ]
  );
});

test("annual billing applies 20% discount correctly", () => {
  assert.equal(calculatePlanPrice(349, false), 349);
  assert.equal(calculatePlanPrice(349, true), Math.round(349 * 12 * 0.8));
  assert.equal(calculateMonthlyEquivalent(699, true), Math.round(699 * 0.8));
  assert.equal(calculatePlanPrice(0, true), 0);
});

test("ultra plan prevents double-charging for included add-ons", () => {
  assert.equal(isAddonRedundantForPlan("advanced-ai", "ultra"), true);
  assert.equal(isAddonRedundantForPlan("extended-history", "ultra"), true);
  assert.equal(isAddonRedundantForPlan("advanced-ai", "premium"), false);
  assert.equal(ADDONS.some((a) => a.id === "white-label" && a.monthlyInr === 4999), true);
});

test("privacy, pause, revoke, SOS, and deletion are never paywalled", () => {
  for (const control of ["pause_sharing", "revoke_access", "unpair_device", "export_data", "delete_account", "essential_sos", "account_recovery"]) {
    assert.equal(canRevokeOrPause(control), true);
  }
  assert.equal(canRevokeOrPause("route_replay"), false);
});

test("pairing codes reject malformed or expired tokens", () => {
  const now = Date.parse("2026-12-31T12:00:00Z");
  assert.equal(isPairingCodeValid("482910", "2026-12-31T12:05:00Z", now), true);
  assert.equal(isPairingCodeValid("482910", "2026-12-31T11:59:59Z", now), false);
  assert.equal(isPairingCodeValid("12ab56", "2026-12-31T12:05:00Z", now), false);
  assert.equal(isPairingCodeValid("12345", "2026-12-31T12:05:00Z", now), false);
});

test("compatibility matrix includes managed and approval states honestly", () => {
  assert.equal(COMPATIBILITY_MATRIX.some((c) => c.id === "remote-screen" && c.state === "device_approval_required"), true);
  assert.equal(COMPATIBILITY_MATRIX.some((c) => c.id === "managed-wipe" && c.state === "managed_device_required"), true);
  assert.equal(getPlanById("unknown").id, "free");
});
