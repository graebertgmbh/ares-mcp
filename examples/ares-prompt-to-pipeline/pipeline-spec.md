# Pipeline spec: title block update

Captured from the interactive run and confirmed by the user before the script was written.

## Inputs
| Input | Kind | Example | Rule |
|---|---|---|---|
| `rev` | parameter | `D` | 1 or 2 letters (A–Z) |
| `date` | parameter | `2026-12-04` | `YYYY-MM-DD`, month 01–12, day 01–31 |
| `approver` | parameter | `R. Smith` | not empty |
| `dryrun` | parameter | `nil` / `T` | `T` = report only, change nothing |
| `logfile` | parameter | `nil` | CSV log path; `nil` = `tb-log.csv` next to the drawing |
| Drawing | the open, active drawing | `NONAME_9.dwg` | one drawing per run |

## Decisions (become code)
- Title block = references of block `TITLEBLOCK` (constant `*tb-block*` at the top of the script).
- Attribute mapping: `REVISION` ← rev, `DATE` ← date, `APPROVED` ← approver. `TITLE` and `DRAWN` are never touched.
- Every `TITLEBLOCK` reference is updated, wherever it sits (layout or model space). In the test drawing there is one, on layout `Sheet1`.
- No save: the script edits the open drawing; saving stays with the user.

## Steps
1. Check parameters (format rules above). Invalid → log `failed`, change nothing.
2. Check starting state: block `TITLEBLOCK` is defined and has at least one reference; each reference has the three tags. Missing → log `skipped` / `failed` with the reason, change nothing.
3. Per reference: compare current values with the new ones. All equal → `skipped (already up to date)`. Otherwise write the changed attributes (entity-level `entmod`, no `(command)`), or in a dry run only report them (`would change`).
4. Assert: read the attributes back; any mismatch → `failed`.
5. Append one CSV row per reference to the log: time, drawing, layout, handle, mode, status, detail.

## Checks (from the interactive run)
- Read-back of `REVISION`, `DATE`, `APPROVED` on each `TITLEBLOCK` reference equals the parameters.
- `TITLE` and `DRAWN` unchanged (`Office layout`, `J. Doe` in the test drawing).
- Second run with the same values: status `skipped`, no change.

## Test drawing: starting state (NONAME_9.dwg)
| Handle | Layout | TITLE | DRAWN | APPROVED | DATE | REVISION |
|---|---|---|---|---|---|---|
| 118 | Sheet1 | Office layout | J. Doe | (empty) | 2026-11-01 | B |

## Expected result after `(tb-update "D" "2026-12-04" "R. Smith" nil nil)`
| Handle | Layout | TITLE | DRAWN | APPROVED | DATE | REVISION |
|---|---|---|---|---|---|---|
| 118 | Sheet1 | Office layout | J. Doe | R. Smith | 2026-12-04 | D |

This pair (start state, expected result) is the smoke test to re-run after an ARES update.

## Script kind
LISP file (`update-title-block.lsp`), loaded once in ARES and run per open drawing. Chosen by the user.
