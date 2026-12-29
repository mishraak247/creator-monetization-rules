# Rule format

Each rule in `src/rules.mjs`: `id`, `platform`, `program`, `validFrom`/`validTo`
(ISO dates or null), `all` requirements (every one must pass), `anyOf`
requirements (at least one must pass), optional `inviteOnly`,
`unavailableCountries`, `payoutThreshold`, `source {type, name, url}`,
`checkedOn`, `note`.

Verdicts: ELIGIBLE, NOT_YET (exact missing amounts), INVITE_ONLY,
UNAVAILABLE, UNKNOWN (metric not provided — never treated as zero),
NOT_IN_EFFECT (rule not active on the as-of date).

A rule whose `checkedOn` is over 90 days old is stale: re-read its source,
update `checkedOn`, or add a superseding dated rule.
