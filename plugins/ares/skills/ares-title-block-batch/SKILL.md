---
name: ares-title-block-batch
description: Use when the user wants title block or drawing-header information (revision, date, approver, project name, sheet number) changed or filled in consistently across one or many DWG drawings in ARES, e.g. for a new issue or revision of a drawing set.
---

# Update title blocks across a drawing set

Follow **ares-dwg-automation**, especially its batch-processing pattern.

## 1. Identify the title block
- Find the title block in the first drawing: a block reference, usually in paper-space layouts. Note its block name and attribute tags (e.g. `REV`, `DATE`, `DRAWN`, `APPROVED`, `SHEET`).
- Entity listings may cover model space only. If you find no title block there, search the whole drawing for block references of that name (e.g. a LISP selection over all spaces), then read the attributes by the block reference's handle. Set the values by tag on that block reference where the tools allow it, so each attribute is edited in place.
- If several layouts each have one, process all of them unless told otherwise.
- If the drawing has no attribute-based title block (plain text only), say so. Don't edit loose text without approval.

## 2. Define the change as a table
| Tag | New value | Rule |
|---|---|---|
| REV | C | fixed |
| DATE | today | format as used in the existing drawings (e.g. 2026-12-02 or 02.12.2026) |
| SHEET | 3/12 | derived per drawing |

Confirm the table with the user. Keep the drawing's existing date format.

## 3. Pilot on one drawing
Apply the change to one drawing, read the attributes back, and show before/after. Wait for approval.

Check the pilot before going on:
- Read every attribute back, before and after, and confirm the tags you didn't change kept their values.
- Render the layout and look at it (if the tools can only render the current view, make the layout current first): the new values must fit their fields, and the title block must sit on the sheet without overlapping viewports. Report problems that were already there; don't fix them unasked.

## 4. Run the batch
If only one drawing is open and the user asked about a folder, the pilot is the whole job here: describe the batch below and offer to run it once the drawings are open.

- Process the remaining drawings one by one. Save a copy to the agreed output folder by default; overwrite originals only if explicitly allowed.
- Keep a log with one row per drawing (a CSV next to the saved copies): file, layouts, block found (yes/no), tags changed, status (done / skipped / failed), reason.
- Skip, don't guess, when the title block or a tag is missing.
- You can't open drawings yourself: ask the user to open each drawing in turn (or several at once, then switch between the open drawings). Saving needs the user's consent per drawing. For large sets, suggest scripting the loop (**ares-prompt-to-pipeline**).

## 5. Report
Give the log table, the count done/skipped/failed, and the files that need manual attention.
