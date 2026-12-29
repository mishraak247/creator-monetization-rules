import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluate, evaluateRule, staleRules, nextRuleChange, validateRules, RULES } from "../src/core.mjs";
import { STRINGS } from "../src/i18n.mjs";

const byId = (rs, id) => rs.find((r) => r.id === id);
const channel = { subscribers: 1200, watchHours365: 4500, shortsViews90: 2000000, followers: 1200 };

test("known value: eligible under current YouTube bar on 31 Jan 2027", () => {
  const r = evaluate(channel, { asOf: "2027-01-31", country: "IN" });
  assert.equal(byId(r, "youtube-full-ads-until-2027-01-31").verdict, "ELIGIBLE");
  assert.equal(byId(r, "youtube-full-ads-from-2027-02-01").verdict, "NOT_IN_EFFECT");
});

test("the flip: same channel is NOT_YET on 1 Feb 2027, missing 3500 hours", () => {
  const r = evaluate(channel, { asOf: "2027-02-01", country: "IN" });
  const full = byId(r, "youtube-full-ads-from-2027-02-01");
  assert.equal(full.verdict, "NOT_YET");
  assert.equal(full.checks.find((c) => c.metric === "watchHours365").missing, 3500);
  assert.equal(byId(r, "youtube-full-ads-until-2027-01-31").verdict, "NOT_IN_EFFECT");
});

test("fan funding unchanged across the flip", () => {
  for (const d of ["2027-01-31", "2027-02-01"]) {
    assert.equal(byId(evaluate(channel, { asOf: d }), "youtube-fan-funding").verdict, "ELIGIBLE");
  }
});

test("invite-only refuses a numeric verdict even with huge metrics", () => {
  const r = evaluate({ followers: 10000000 }, { asOf: "2026-12-29" });
  assert.equal(byId(r, "facebook-content-monetization").verdict, "INVITE_ONLY");
});

test("missing metric is UNKNOWN, never zero", () => {
  const r = evaluate({ subscribers: 5000 }, { asOf: "2026-12-29" });
  assert.equal(byId(r, "youtube-full-ads-until-2027-01-31").verdict, "UNKNOWN");
});

test("unmet all-requirement is NOT_YET even with unknown others", () => {
  const r = evaluate({ subscribers: 10 }, { asOf: "2026-12-29" });
  assert.equal(byId(r, "youtube-full-ads-until-2027-01-31").verdict, "NOT_YET");
});

test("TikTok unavailable in India, evaluated elsewhere", () => {
  const m = { followers: 20000, views30: 200000 };
  assert.equal(byId(evaluate(m, { asOf: "2026-12-29", country: "IN" }), "tiktok-creator-rewards").verdict, "UNAVAILABLE");
  assert.equal(byId(evaluate(m, { asOf: "2026-12-29", country: "US" }), "tiktok-creator-rewards").verdict, "ELIGIBLE");
});

test("X requires premium boolean", () => {
  const m = { verifiedFollowers: 900, impressions90: 900000, premium: false };
  assert.equal(byId(evaluate(m, { asOf: "2026-12-29" }), "x-original-content-rewards").verdict, "NOT_YET");
  assert.equal(byId(evaluate({ ...m, premium: true }, { asOf: "2026-12-29" }), "x-original-content-rewards").verdict, "ELIGIBLE");
});

test("next rule change from 29 Dec 2026 is 1 Feb 2027, 34 days away", () => {
  const n = nextRuleChange({ asOf: "2026-12-29" });
  assert.equal(n.date, "2027-02-01");
  assert.equal(n.daysAway, 34);
});

test("staleness gate flags rules checked over 90 days ago", () => {
  assert.equal(staleRules({ today: "2026-12-29" }).length, 0);
  assert.equal(staleRules({ today: "2027-06-01" }).length, RULES.length);
});

test("dataset validity: sources, dates, requirements", () => {
  assert.deepEqual(validateRules(), []);
  for (const r of RULES) assert.match(r.source.url, /^https:\/\//);
});

test("property: more watch hours never worsens the YouTube verdict (300 seeded cases)", () => {
  const rank = { NOT_YET: 0, UNKNOWN: 1, ELIGIBLE: 2 };
  let seed = 42;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 300; i++) {
    const subs = Math.floor(rnd() * 3000);
    const h1 = Math.floor(rnd() * 9000);
    const h2 = h1 + Math.floor(rnd() * 5000);
    const v = (h) => byId(evaluate({ subscribers: subs, watchHours365: h, shortsViews90: 0 }, { asOf: "2027-02-01" }), "youtube-full-ads-from-2027-02-01").verdict;
    assert.ok(rank[v(h2)] >= rank[v(h1)], `subs=${subs} h=${h1}->${h2}`);
  }
});

test("i18n parity EN/HI/MR", () => {
  const keys = Object.keys(STRINGS.en).sort();
  for (const lang of ["hi", "mr"]) assert.deepEqual(Object.keys(STRINGS[lang]).sort(), keys);
});
