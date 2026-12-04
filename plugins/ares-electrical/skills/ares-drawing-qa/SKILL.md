---
name: ares-drawing-qa
description: Use when the user wants a DWG checked before issue or handover. Covers quality control against CAD standards in ARES (layers, text styles, dimensions, overrides, unused items, stray objects) and finding issues before fixing any.
---

# Drawing quality check

Follow **ares-dwg-automation**. Check first, report, and **fix only what the user approves**.

## 1. Agree the rule set
Start from `checklist.md` (default checks) and adapt it to the user's standard: layer names, text styles, dimension styles. Use the user's own standard when one is provided.

## 2. Run the checks (read-only)
For each check, record the result (pass / warn / fail / not run), the count, and up to 10 example handles or locations. Follow the notes at the end of `checklist.md` on how to run each check reliably. Do the visual review (check 15) last, after the rule-based checks, and look for problems the rules missed.

## 3. Report
| # | Check | Result | Count | Examples | Suggested fix | Auto-fixable |
|---|---|---|---|---|---|---|

List failures first. Keep the wording neutral and specific.

## 4. Fix on approval
- Fix only the checks the user selects, one check at a time, then re-run that check to confirm.
- Read back every change: a property change can report failure in its result without raising an error. If changing an entity's layer through its properties fails, use the change-properties command or a short LISP routine, and verify again.
- Never "fix" dimension overrides by deleting them without showing the measured vs overridden values first. Overrides are sometimes intentional.

## 5. Summary
Give a before/after count per check and the remaining items for manual review. Offer to save the rule set for reuse.
