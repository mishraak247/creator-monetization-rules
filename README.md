# Creator Monetization Rules

**Which creator pay programs can you join — today, and after the bar moves?**
Effective-dated, source-cited eligibility rules for YouTube, Facebook, Instagram, X and TikTok, with an offline as-of evaluator. EN/HI/MR · MIT · zero dependencies.

[![CI](https://github.com/mishraak247/creator-monetization-rules/actions/workflows/ci.yml/badge.svg)](https://github.com/mishraak247/creator-monetization-rules/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Live demo:** https://mishraak247.github.io/creator-monetization-rules/ — drag the date across 1 Feb 2027 and watch the same channel flip from ELIGIBLE to NOT YET.

## Why

On **1 February 2027** YouTube doubles its Partner Program entry bar for new applicants: 8,000 watch hours (was 4,000) or 20M Shorts views (was 10M), per [YouTube Help](https://support.google.com/youtube/answer/12843009). Existing partners keep their status but must accept new terms by 31 Jan 2027. Facebook Content Monetization is invite-only with no published threshold — yet guides keep inventing numbers for it. Thresholds are *temporal data*: a rule without a valid-from/valid-to date and a source is a rumour.

This repo treats monetization rules as data:

- Every rule has `validFrom` / `validTo`, a named source (official vs secondary, labelled), and a `checkedOn` date.
- The evaluator answers **as of any date**: ELIGIBLE, NOT_YET (with exact missing amounts), INVITE_ONLY (refuses to invent a threshold), UNAVAILABLE (e.g. TikTok in India), or UNKNOWN (a metric you didn't provide is never treated as zero).
- A staleness gate flags any rule whose source check is over 90 days old.

## Quickstart

```bash
node src/cli.mjs examples/channel.json --as-of 2026-12-29
```

```text
YouTube — Partner Program — ads & Premium (entry, current bar): ELIGIBLE
Facebook — Content Monetization: INVITE_ONLY
Instagram — Subscriptions: NOT_YET
  needs 8,800 more followers (have 1200, need 10000)
TikTok — Creator Rewards Program: UNAVAILABLE

Next rule change: 2027-02-01 (34 days away)
```

Run the same command with `--as-of 2027-02-01` and YouTube flips to NOT_YET, missing 3,500 watch hours. Exit code 0 if eligible for anything, 1 if not, 2 on usage error.

## Library

```js
import { evaluate, nextRuleChange, staleRules } from "creator-monetization-rules";

evaluate(
  { subscribers: 1200, watchHours365: 4500, shortsViews90: 2000000 },
  { asOf: "2027-01-31", country: "IN" },
);
nextRuleChange({ asOf: "2026-12-29" }); // { date: "2027-02-01", daysAway: 34, ... }
staleRules({ today: "2027-06-01" });    // every rule, until re-checked
```

Metrics: `subscribers`, `followers`, `watchHours365`, `shortsViews90`, `verifiedFollowers`, `impressions90`, `views30`, `premium` (boolean). Omit any you don't know — you get UNKNOWN, not a guess.

## Rules included (v0.1.0, checked 29 Dec 2026)

| Platform | Program | Bar |
|---|---|---|
| YouTube | Fan funding | 500 subs + 3,000 h / 3M Shorts views |
| YouTube | Ads & Premium, until 31 Jan 2027 | 1,000 subs + 4,000 h / 10M Shorts views |
| YouTube | Ads & Premium, from 1 Feb 2027 | 1,000 subs + 8,000 h / 20M Shorts views |
| YouTube | Shorts pool floor, from 1 Feb 2027 | 10M Shorts views / 90 days to earn that month |
| Facebook | Content Monetization | Invite only — no published threshold |
| Facebook | Stars | 500 followers |
| Instagram | Gifts / Subscriptions | 500 / 10,000 followers |
| X | Original Content Rewards | Premium + 500 verified followers + 500k verified impressions / 90 days |
| TikTok | Creator Rewards | 10,000 followers + 100k views / 30 days (unavailable in India) |

YouTube rules cite YouTube Help directly. Others cite dated secondary sources and are labelled `secondary` in the data — re-checking them against official pages is roadmap issue #1. Eligibility also depends on policies, country and account standing; this tool checks the published numeric bars only. It is not affiliated with any platform.

## Tests

```bash
npm test   # 13 tests: the Jan31/Feb1 flip, invite-only refusal, UNKNOWN handling,
           # staleness gate, dataset validity, 300-case monotonicity property, i18n parity
```

## Contributing

Rule updates are pull requests against `src/rules.mjs`: add a new dated rule (never rewrite history), cite the source, set `checkedOn`. See [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), [SECURITY.md](SECURITY.md).

## Roadmap

- Re-verify secondary-sourced rules against official help pages
- More programs (Snapchat, Twitch, Spotify) with official sources
- Pace planner: daily pace needed before a rule change, with rolling-window expiry
- Rule-change diff report between two dates

MIT © Harsh Mishra
