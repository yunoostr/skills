---
name: diagnose
description: Diagnoses hard bugs and performance regressions from a loop that goes red on the bug, then fixes the root cause. Use when something is broken and reading the code doesn't show why, when a failure is intermittent, when something got slower, or when a fix didn't hold.
---

# Diagnose

Find the first place the system went wrong, and fix it there. Before any theory about the cause, build the **red loop**: one command that fails because of this bug and will pass once it's fixed. Take the test and run commands from the project's `AGENTS.md` or `CLAUDE.md`, and ask when they are missing.

## Steps

1. **Build the red loop.** Take the cheapest thing that reaches the bug: a failing test, a script that calls the code with a captured input, a request against a local server, a headless browser script. It asserts the symptom the user described, so "it didn't crash" is not enough. Done when you have run the command and shown its red output.
2. **Minimise.** Cut inputs, config, data and steps one at a time, rerun after each cut, and put back whatever turned the loop green. Done when removing any piece that is left turns it green.
3. **List the hypotheses**, three to five, most likely first, each with a prediction that could prove it wrong:

   ```
   H1. The cache key ignores the locale. If so, clearing the cache between the two requests turns the loop green.
   ```

   Show the list to the user, who may rule some out at once, and carry on without waiting. Done when every hypothesis has its prediction.
4. **Test them one at a time.** One probe per prediction, one change per run. Use a debugger when the environment has one, otherwise logs where two hypotheses would show different values, each line tagged with a prefix unique to this session, such as `[dbg-7f3a]`. Done when you can turn the loop red and green by toggling one cause.
5. **Write the regression test** before the fix: the minimised loop, moved into the project's test suite at the level where the bug happens. Done when it fails for the same reason as the loop. When no test can reach the bug, say why in the report and keep the loop as the proof.
6. **Fix the root cause**, as defined below, then search the code for the same fault elsewhere. Done when the regression test passes and the loop from step 1, with the full scenario, is green.
7. **Clean up** the probes and throwaway scripts, and run the project's tests. Done when `grep -rn "dbg-7f3a" .` prints nothing and the tests pass. Report the loop command, the cause, the fix, the test and anything left open, then tell the user to type `/commit`, with the cause in the message body.

## The root cause

Ask whether the state that triggered the symptom is legitimate. If it is, handle it where the code broke. If it should never exist, a check there only hides the bug, so go back to what produced it. The same goes for a retry, a swallowed error, a clamped value or a longer timeout.

```js
// Symptom: renderInvoice throws because invoice.customer is undefined.

// Guard: no more crash, and the invoice goes out with no name on it.
if (!invoice.customer) return "";

// Root cause: the import job saved the invoice even when saving its customer failed.
await db.transaction(async (tx) => {
	const customer = await saveCustomer(tx, row);
	await saveInvoice(tx, row, customer.id);
});
```

## Slow instead of broken

The red loop measures a number (a duration, a query count, peak memory) and fails above a threshold. Record the baseline over several runs first, so that noise can't pass for a fix. Probes are a profiler or a query plan more often than logs, and when it used to be fast, `git bisect run <loop>` finds the commit.

## Intermittent failures

The loop runs the trigger many times and fails if any run does. Add load, narrow the timing window or inject a delay until it fails often enough to tell a fix from luck, then run it many more times than it took to fail before you call it green.

## When fixes keep failing

Two fixes that rest on the same assumption and both leave the loop red point at the assumption. Write it down in one sentence, find an observation that would come out differently if it were false, and make it before writing a third fix.

## When there is no red loop

Say what you tried and ask for what is missing: access to where it happens, a log, trace or dump, or an ok to add temporary instrumentation there. Hypotheses wait for the loop.

## Guardrails

Never add probes or replay requests against a shared or production system without the user's explicit ok: show what will run first. Replace tokens, passwords and personal data with `<redacted>` in every output and captured input you show or save.
