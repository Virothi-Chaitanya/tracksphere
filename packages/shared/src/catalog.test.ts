import test from "node:test";
import assert from "node:assert/strict";
import {
  ALL_FEATURES_FREE,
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

test("all TrackSphere features are completely free with zero paid add-ons", () => {
  assert.equal(ALL_FEATURES_FREE, true);
  assert.equal(PLANS.length, 1);
  assert.equal(PLANS[0].id, "free");
  assert.equal(PLANS[0].monthlyInr, 0);
  assert.equal(ADDONS.length, 0);
  assert.equal(calculatePlanPrice(349, false), 0);
  assert.equal(calculateMonthlyEquivalent(699, true), 0);
  assert.equal(isAddonRedundantForPlan("advanced-ai", "free"), true);
});

test("privacy, pause, revoke, SOS, and deletion are always free", () => {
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
