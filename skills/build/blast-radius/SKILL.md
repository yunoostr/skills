---
name: blast-radius
description: "Blast radius of a change: finds who calls and reads what changes, then proves with a run the one fact that makes it safe. Use when a change that looks small is about to be committed or merged but touches something other code or stored data relies on, or when someone asks what a change could break."
---

# Blast radius

Find what a change breaks outside its own diff, before it lands. A convincing argument reads the same whether it is true or false, so the verdict rests on a **run**: a test, a script or a query that executes the real code and would fail if you were wrong.

## Steps

1. **List what changes.** Read the diff (`git diff --merge-base <base>`, `gh pr diff <n>`, or the edit about to be made). Name every symbol, field, default, error, order or format that behaves differently afterwards, including what the diff implies without spelling out: a function that now returns early also stops doing what came after. Done when each has its before and after in one line.
2. **Find every caller and reader**, with all that the project offers: text search, find references, and the type checker on a copy where you rename or retype the symbol so that each use turns into an error. Then work through "Where search stops" below. Done when every hit is marked affected or not affected, with its `file:line`, and every search that found nothing is written down.
3. **Check the tests.** Find the ones that exercise each affected caller and run them with the project's command, from its `AGENTS.md` or `CLAUDE.md` (ask when neither says). A test that mocks the changed code covers nothing. Done when you can list the covered paths and the missed ones.
4. **State the fact.** One sentence the change is safe because of, precise enough to be false: "every caller already handles an empty list", "no stored row has a null `locale`". If it takes several, keep each one separate. Done when the fact, once true, clears every affected caller.
5. **Prove it with a run.** Write the smallest test, script or query that checks the fact against the real code or data, and run it. Then make sure it can fail: run it on an input or a version of the code where the fact is false, and watch it go red. Queries only read, and one against production waits for the user's ok. Done when you have the command and both outputs.
6. **Report** in the template below. A fact the run disproved is the finding: say what breaks. A fact you could not run is **unproven**: say what blocked the run, and leave the verdict at that.

Leave the working tree as you found it, and offer a proof worth keeping as a test.

## Where search stops

Search the name as a string too, then follow what carries no name at all:

- **Built or looked up names**: `obj[key]`, reflection, dependency injection, routes, event names, templates.
- **Data already written**: database rows, caches, queued messages, files and browser storage in the old shape.
- **The other side of a boundary**: the JSON an API returns, older mobile or CLI clients still installed, a webhook consumer, another service or language reading the same bytes.
- **Everything that is not source code**: config, environment variables, feature flags, CI, scripts, dashboards and docs.
- **Code you call**: read the library's source at the installed version, local patches included, instead of trusting its name or your memory.
- **Time**: what runs at startup, on retry, at teardown or concurrently, and old and new versions running side by side during a deploy.

## Report

```markdown
**Change:** <what behaves differently, before and after>

**Checked:**
- `<file>:<line>`: <not affected because... | affected: what happens>
- <search or source that found nothing>

**Tests:** <what covers it, and the paths nothing covers>

**Risk:** <how it breaks, for whom, how likely, how bad. Or "None found.">

**Safe because:** <the fact>. <Proven | Disproven | Unproven: why>
`<command>`
<its output, and the failing output from the check that it can fail>
```

For instance, a one-line change that makes `parsePrice("")` return `null` instead of `0`:

```markdown
**Safe because:** no caller can pass `parsePrice` an empty string. Disproven
`node --test cart.test.js`, with a new case importing a CSV row with no price
`TypeError: Cannot read properties of null (reading 'toFixed')` at `export.js:41`
```
