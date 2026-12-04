---
name: ares-attribute-extraction
description: Use when the user wants data pulled out of DWG drawings in ARES into a table, CSV or spreadsheet. Examples are block attributes, door/window schedules, equipment lists, part data, counts per layer or block, and text values.
---

# Extract drawing data to a table

Follow **ares-dwg-automation**. This is a read-only job: don't modify the drawing.

## 1. Clarify the target table
- Ask for the **columns** the user needs, and in what order. Offer a draft based on the attribute tags you find.
- Agree how to identify the objects: block name pattern (e.g. `DOOR*`), layer, or both. Say whether nested blocks and blocks in xrefs are included.

## 2. Discover before extracting
- List the matching block names with their counts and attribute tags. Show this summary first, because tag names often vary (`WIDTH` vs `W` vs `BREITE`).
- Block listings give counts but not always the tags: read the tags from one reference of each block. Counts include references in paper-space layouts and nested in other blocks. If the entity listing covers model space only, compare its count with the block count; any difference is in layouts or nested, so find those too or say they are missing.
- Propose a mapping from tag variants to columns.

## 3. Extract
- One row per block reference: handle or ID, block name, layer, insertion point (if useful), then the mapped attribute values.
- Keep values as text exactly as stored. Convert numbers only if the user asks, and state the unit.
- Sort as requested (default: by the first ID-like column).
- If reading attributes takes one call per reference, read them for many references in one LISP pass instead (walk the selection set and each reference's attributes).
- The job is read-only: show that the drawing is unchanged at the end, e.g. by comparing `DBMOD` or the undo history before and after.

## 4. Quality flags
Add a `flags` column, or a separate list, for:
- **duplicates** (same tag value), **empty** required attributes, and **unmapped** tags with values
- placeholder values such as `-`, `n/a` or `TBD`: keep them as stored and flag them separately from empty ones
- objects found on unexpected layers: agree the expected layer per block with the user, or flag only outliers (e.g. one door on a different layer from the rest) as a note, not an error

## 5. Deliver
- Show a preview: the first rows plus the totals.
- Provide CSV, plus an Excel-ready table if the user wants it. Use UTF-8 with a byte-order mark so Excel shows special characters (ä, ø, Ø) correctly.
- If the user will do this regularly, suggest **ares-prompt-to-pipeline**.
