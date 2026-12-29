#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { evaluate, nextRuleChange, staleRules } from "./core.mjs";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : dflt;
};
if (!file) {
  console.error("Usage: creator-monetization-rules <metrics.json> [--as-of YYYY-MM-DD] [--country IN]");
  process.exit(2);
}
const metrics = JSON.parse(readFileSync(file, "utf8"));
const asOf = opt("as-of", new Date().toISOString().slice(0, 10));
const country = opt("country", metrics.country);
const results = evaluate(metrics, { asOf, country });
for (const r of results) {
  if (r.verdict === "NOT_IN_EFFECT") continue;
  console.log(`${r.platform} — ${r.program}: ${r.verdict}`);
  if (r.verdict !== "ELIGIBLE") {
    for (const c of r.checks ?? []) {
      if (c.status === "unmet" && c !== r.closestAny && r.closestAny && !["subscribers","followers","verifiedFollowers","impressions90","views30","premium"].includes(c.metric)) continue;
      if (c.status === "unmet") console.log(`  needs ${c.missing.toLocaleString("en-IN")} more ${c.metric} (have ${c.value}, need ${c.min})`);
      if (c.status === "unknown") console.log(`  ${c.metric}: not provided (need ${c.min})`);
    }
  }
}
const next = nextRuleChange({ asOf });
if (next) console.log(`\nNext rule change: ${next.date} (${next.daysAway} days away)`);
const stale = staleRules({ today: asOf });
if (stale.length) console.log(`Stale rules (>90 days since source check): ${stale.map((s) => s.id).join(", ")}`);
process.exit(results.some((r) => r.verdict === "ELIGIBLE") ? 0 : 1);
