# Smell baseline

Code smells that apply even when a repo documents nothing. Each one is a judgement call, never a hard violation, and a written rule of the repo overrides it. Name the smell, quote the hunk, and give the fix.

| Smell | What it looks like | Fix |
|---|---|---|
| Mysterious name | A function, variable or type whose name doesn't say what it does or holds. | Rename it. When no honest name comes, the design is unclear. |
| Duplicated code | The same logic in more than one hunk or file of the change. | Extract the shared shape and call it from both. |
| Feature envy | A function that reads another object's data more than its own. | Move it next to the data it uses. |
| Data clumps | The same few fields or parameters always travel together. | Bundle them into one type and pass that. |
| Primitive obsession | A string or number standing in for a domain concept. | Give the concept its own small type. |
| Repeated switches | The same `switch` or `if` cascade on the same value in several places. | One map, or one function, that every site shares. |
| Shotgun surgery | One logical change forces edits scattered across many files. | Gather what changes together into one module. |
| Divergent change | One file edited for several unrelated reasons. | Split it so each part changes for one reason. |
| Speculative generality | Abstractions, parameters or hooks for needs the spec doesn't have. | Delete them, and inline until a real need shows up. |
| Message chains | Long `a.b().c().d()` walks the caller shouldn't depend on. | Hide the walk behind one function on the first object. |
| Middle man | A function or class that mostly passes calls on. | Remove it and call the real target. |
| Refused bequest | A subclass or implementer that ignores most of what it inherits. | Drop the inheritance and compose instead. |
