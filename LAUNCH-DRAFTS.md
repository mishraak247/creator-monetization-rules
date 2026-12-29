# Launch drafts — for Harsh's approval, never auto-post

## X / LinkedIn
On 1 Feb 2027 YouTube doubles its Partner Program bar: 8,000 watch hours instead of 4,000. I built an offline checker where you drag the date across 1 Feb and watch the same channel flip from ELIGIBLE to NOT YET. Rules are dated + sourced; invite-only programs refuse to invent a threshold. MIT, EN/HI/MR. [demo link]

## Reddit r/coolgithubprojects / r/SideProject
Title: I turned creator monetization thresholds into effective-dated data — evaluate eligibility as of any date
Body: YouTube's entry bar doubles 1 Feb 2027, Facebook's is invite-only, TikTok is banned in my country. Every guide I found mixed current and future numbers. So: rules as JSON with validFrom/validTo, source + checked date per rule, an evaluator that says UNKNOWN instead of guessing, and a staleness gate that flags rules not re-checked in 90 days. Zero dependencies, tests include the exact Jan 31/Feb 1 flip.

## dev.to / Hashnode outline
1. Thresholds are temporal data. 2. The Feb 2027 YouTube change as a case study. 3. Invite-only = refusal design. 4. Staleness as a CI gate. 5. What I'd add next (pace planner with rolling-window expiry).

## Product Hunt
Tagline: Which creator pay programs can you join — today, and after the bar moves?
Gallery: demo screenshot 31 Jan vs 1 Feb; CLI output; rules table.

## Show HN
Briefing only — Harsh hand-writes the HN text.
