---
name: tdd
description: Test-driven development, one failing test and then the code that passes it, at seams agreed with the user. Use when someone asks for TDD or test-first work, or when fixing a bug that a test can reproduce.
---

# TDD

Build the behavior one **slice** at a time: one test that fails (**red**), the least code that makes it pass (**green**), then the next. Tests go only at **seams** the user agreed to, a seam being a public interface where behavior can be observed without reaching inside.

## Steps

1. **Learn how the repo tests.** Read `AGENTS.md` or `CLAUDE.md`, the test scripts, the CI config and two tests near the code you will touch. Use the same runner, file layout, naming and helpers. With no test runner at all, propose one and wait for an ok before installing it. Done when the existing tests have run and you know which already fail.
2. **Agree on the seams.** Show them with the behaviors you will check at each, and what stays untested:

   ```
   Seam: POST /coupons/apply
   - a valid code lowers the total
   - an expired code is refused and the total stays the same
   Not tested: the admin screen that creates codes
   ```

   Prefer an existing seam, and the highest one that stays fast. Done when the user says ok, or when their request or the spec already names the interface and the behaviors. A seam you discover later goes through the same ok.
3. **Red.** Write one test for the next behavior and run it. Done when it fails on its assertion, or on the missing function you are about to write. A test that passes right away, or fails on a typo or a broken setup, is not red: fix the test first.
4. **Green.** Write only the code this test needs, leaving later behaviors to their own tests. When the test is right and fails, change the code, not the assertion. Done when the new test and the ones that passed before all pass.
5. **Tidy, then repeat.** Clean up what this slice made awkward, with the tests untouched and still green. Go back to step 3 with the behavior that what you just learned makes next. Done when every agreed behavior has a test that you saw red, then green.
6. **Report** each test with the failure it gave before the code, the final run's command and result, and any behavior left unchecked.

For a bug, the first red test reproduces it as the user met it. When no seam can reproduce it without a large harness, production data or timing luck, say so and agree on another check (a script, a manual run) in place of a test that proves nothing.

## A good test

It names a behavior (`an expired coupon is refused`), drives the code through the seam with concrete input, and checks what a caller can observe: a return value, an error, state read back through the same interface, what an outside service received.

Ask two things of it. If the behavior broke, would it fail? If the internals were rewritten with the same results, would it still pass? Both answers must be yes.

Mock only what you don't control: a third-party API, the clock, randomness. Your own modules run for real, and so does the database when the repo has a test one.

## Anti-patterns

**Coupled to the implementation**: it mocks your own modules, calls private functions, counts internal calls or reads the table behind the interface, so a refactor breaks it.

```js
// coupled
await createUser({ name: 'Ada' })
assert.equal((await db.query('select * from users')).length, 1)

// behavior
const { id } = await createUser({ name: 'Ada' })
assert.equal((await getUser(id)).name, 'Ada')
```

**Tautological**: the expected value is computed the way the code computes it, so the two can't disagree. Take it from the spec or a worked example.

```js
// tautological
assert.equal(total(items), items.reduce((sum, item) => sum + item.price, 0))

// independent
assert.equal(total([{ price: 10 }, { price: 5 }]), 15)
```

**All the tests first**: a batch written before any code tests the shape you imagined, and the first thing you learn while coding makes half of it wrong. Write the next test after the last one is green.
