# Shared rule cases

[`rule-cases.json`](rule-cases.json) is a list of worked examples for the scoring rules: health
numbers, the daily contest, the streak and profile validation. Each case gives the inputs and the
exact result.

Two test suites read this one file:

| Reader | Test |
| --- | --- |
| Kotlin rules in `:core` | [`SharedRuleCasesTest`](../core/src/test/kotlin/com/jumincho/beatingyesterday/core/spec/SharedRuleCasesTest.kt) |
| TypeScript port in the web demo | [`rules.test.ts`](../site/src/rules/rules.test.ts) |

If either implementation drifts from the other, its tests fail. To change a rule, change both
implementations and the expected values here in the same commit.

## Adding a case

Add an object with a `name`, its inputs and an `expected` block to the matching list, then run
both suites:

```bash
./gradlew :core:test
cd site && npm test
```

Dates are ISO strings such as `2026-12-11`. In a scoreboard case, `days` maps each date to its
`intakeKcal`, `focusSeconds` and `tasksCompleted`. A missing value means nothing was logged for
that metric on that day.
