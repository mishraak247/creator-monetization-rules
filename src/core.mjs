// Evaluator for effective-dated monetization rules.
// Verdicts: ELIGIBLE, NOT_YET, INVITE_ONLY, UNAVAILABLE, UNKNOWN.
// A missing metric is UNKNOWN, never treated as zero or as passed.
import { RULES } from "./rules.mjs";

export { RULES };

const DAY = 86400000;
export const parseDate = (s) => {
  const d = new Date(`${s}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) throw new Error(`bad date: ${s}`);
  return d;
};
export const daysBetween = (a, b) => Math.round((parseDate(b) - parseDate(a)) / DAY);

export function ruleActiveOn(rule, asOf) {
  if (rule.validFrom && asOf < rule.validFrom) return false;
  if (rule.validTo && asOf > rule.validTo) return false;
  return true;
}

function checkReq(req, metrics) {
  const value = metrics[req.metric];
  if (value === undefined || value === null) {
    return { ...req, value: null, status: "unknown", missing: null };
  }
  const v = req.boolean ? (value ? 1 : 0) : Number(value);
  return {
    ...req,
    value: v,
    status: v >= req.min ? "met" : "unmet",
    missing: v >= req.min ? 0 : req.min - v,
  };
}

export function evaluateRule(rule, metrics = {}, { asOf, country } = {}) {
  const base = { id: rule.id, platform: rule.platform, program: rule.program, asOf };
  if (!ruleActiveOn(rule, asOf)) return { ...base, verdict: "NOT_IN_EFFECT", checks: [] };
  if (country && rule.unavailableCountries?.includes(country)) {
    return { ...base, verdict: "UNAVAILABLE", checks: [], note: rule.note };
  }
  if (rule.inviteOnly) return { ...base, verdict: "INVITE_ONLY", checks: [], note: rule.note };

  const allChecks = (rule.all ?? []).map((r) => checkReq(r, metrics));
  const anyChecks = (rule.anyOf ?? []).map((r) => checkReq(r, metrics));
  const checks = [...allChecks, ...anyChecks];

  const allMet = allChecks.every((c) => c.status === "met");
  const allKnown = allChecks.every((c) => c.status !== "unknown");
  const anyMet = anyChecks.length === 0 || anyChecks.some((c) => c.status === "met");
  const anyKnown = anyChecks.length === 0 || anyChecks.some((c) => c.status !== "unknown");

  let verdict;
  if (allMet && anyMet) verdict = "ELIGIBLE";
  else if ((allKnown && !allMet) || (anyKnown && !anyMet && anyChecks.every((c) => c.status !== "unknown")) || (allChecks.some((c) => c.status === "unmet"))) verdict = "NOT_YET";
  else verdict = "UNKNOWN";
  // If an all-requirement is unmet we know NOT_YET even if others are unknown.
  if (verdict === "UNKNOWN" && allChecks.some((c) => c.status === "unmet")) verdict = "NOT_YET";

  const closestAny = anyChecks.length
    ? anyChecks.reduce((a, b) => ((b.missing ?? Infinity) / b.min < (a.missing ?? Infinity) / a.min ? b : a))
    : null;
  return { ...base, verdict, checks, closestAny, note: rule.note, source: rule.source, checkedOn: rule.checkedOn };
}

export function evaluate(metrics = {}, { asOf = new Date().toISOString().slice(0, 10), country, rules = RULES } = {}) {
  parseDate(asOf);
  return rules.map((r) => evaluateRule(r, metrics, { asOf, country }));
}

// Rules whose source check is older than maxAgeDays — CI/report staleness gate.
export function staleRules({ today = new Date().toISOString().slice(0, 10), maxAgeDays = 90, rules = RULES } = {}) {
  return rules
    .map((r) => ({ id: r.id, checkedOn: r.checkedOn, ageDays: daysBetween(r.checkedOn, today) }))
    .filter((r) => r.ageDays > maxAgeDays);
}

// Next date on which any rule starts or ends, with days remaining from asOf.
export function nextRuleChange({ asOf = new Date().toISOString().slice(0, 10), rules = RULES } = {}) {
  const dates = [];
  for (const r of rules) {
    if (r.validFrom && r.validFrom > asOf) dates.push({ date: r.validFrom, id: r.id, kind: "starts" });
    if (r.validTo && r.validTo >= asOf) {
      const end = new Date(parseDate(r.validTo).getTime() + DAY).toISOString().slice(0, 10);
      if (end > asOf) dates.push({ date: end, id: r.id, kind: "ends" });
    }
  }
  dates.sort((a, b) => a.date.localeCompare(b.date));
  if (!dates.length) return null;
  return { ...dates[0], daysAway: daysBetween(asOf, dates[0].date), changes: dates.filter((d) => d.date === dates[0].date) };
}

export function validateRules(rules = RULES) {
  const errors = [];
  const ids = new Set();
  for (const r of rules) {
    if (ids.has(r.id)) errors.push(`duplicate id ${r.id}`);
    ids.add(r.id);
    if (!r.source?.url || !r.source?.name) errors.push(`${r.id}: missing source`);
    if (!r.checkedOn) errors.push(`${r.id}: missing checkedOn`);
    if (r.validFrom && r.validTo && r.validFrom > r.validTo) errors.push(`${r.id}: validFrom after validTo`);
    if (!r.inviteOnly && !(r.all?.length || r.anyOf?.length)) errors.push(`${r.id}: no requirements and not inviteOnly`);
    for (const req of [...(r.all ?? []), ...(r.anyOf ?? [])]) {
      if (!(req.min > 0)) errors.push(`${r.id}: bad min for ${req.metric}`);
    }
  }
  return errors;
}
