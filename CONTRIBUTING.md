# Contributing

Rule updates are the main contribution. To update a threshold:

1. Add a **new dated rule** in `src/rules.mjs` — never rewrite a past rule's numbers. Set the old rule's `validTo` and the new rule's `validFrom`.
2. Cite the source: official help page if one exists (`type: "official"`), otherwise a dated secondary source (`type: "secondary"`).
3. Set `checkedOn` to the date you read the source.
4. Run `npm test` — dataset validity, staleness and evaluator tests must pass.

Code contributions: zero dependencies, Node >= 18, tests for every behaviour change. UI strings go in `src/i18n.mjs` for EN, HI and MR together (parity is tested).
