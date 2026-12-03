# ares-title-block-batch: update revision, date and approver in a title block

## User
Update the title block in the open drawing: REVISION to C, DATE to 2026-12-03, APPROVED to R. Smith. Show me the result, and tell me how you would do the rest of the project folder.

## Assistant
First I'll check what's connected and find the title block. I'll only read until you confirm.

- Open drawings [#4]: the server lists 7 open drawings (NONAME_0 to NONAME_6). I'm making `NONAME_6.dwg` the target [#5]. The product is ARES Commander 2027 [#6], and the current tab is Model [#7].
- Blocks [#8]: there's one user block, `TITLEBLOCK`, with 1 reference. Model space only holds a 6000 × 4000 polyline [#9]. The `filter` "INSERT" didn't narrow the result, and model space has no block reference anyway. The layouts are Model, Sheet1 and Sheet2 [#10].
- I searched all spaces with a LISP selection for `TITLEBLOCK` references [#11]. There's exactly one, handle `118`, on layout **Sheet1**, at (215, 3), scale 1. Sheet2 has none.
- Its attributes [#12]:

| Tag | Current value |
|---|---|
| TITLE | Office layout |
| DRAWN | J. Doe |
| APPROVED | *(empty)* |
| DATE | 2026-11-01 |
| REVISION | B |

Proposed change (the drawing already uses the ISO date format YYYY-MM-DD, so I'm keeping it):

| Tag | New value | Rule |
|---|---|---|
| REVISION | C | fixed |
| DATE | 2026-12-03 | fixed, existing format YYYY-MM-DD |
| APPROVED | R. Smith | fixed |

TITLE and DRAWN stay as they are. I'll set the three values by tag on block reference 118, so each attribute is edited in place. This drawing is the pilot. Is this the right title block, and shall I go ahead?

## User
Yes, that's the title block. Go ahead. No save needed.

## Assistant
Done. I set the three attributes on block reference 118 in one call [#13], and ARES reported `APPROVED`, `DATE` and `REVISION` as modified.

Read-back [#14, #15]:

| Tag | Before | After | Attribute handle |
|---|---|---|---|
| TITLE | Office layout | Office layout (unchanged) | 119 |
| DRAWN | J. Doe | J. Doe (unchanged) | 11B |
| APPROVED | *(empty)* | **R. Smith** | 11C |
| DATE | 2026-11-01 | **2026-12-03** | 11D |
| REVISION | B | **C** | 11E |

The attributes kept their handles and positions, so they were edited in place, not re-created.

To show you the result, I made Sheet1 current (`CTAB`, previously Model) [#16], zoomed to extents and then 0.9x [#17, #18], rendered the view to [result.png](result.png) [#19], and switched back to Model [#20, #21]. No command is left running [#22]. The before state is in [before.png](before.png).

In the image, the title block sits at the bottom right of the sheet and reads "Office layout / J. Doe, R. Smith / 2026-12-03, C". The new values fit their fields with plenty of room. The title block stays inside the dashed margin and doesn't overlap the viewport above it. One thing about the image itself: after "extents, then 0.9x" the render is zoomed in further than before.png, and the top edge of the sheet and the top dashed margin are cut off. The title block is fully visible.

I didn't save the drawing, as you asked. The only system variable I changed was `CTAB`, and it's back to Model.

**Rest of the project folder (plan, not run):** only this drawing is meant to be in scope, so the pilot is the whole job here. For the rest of the folder I would:
1. Ask you to open the remaining drawings, one at a time or several at once. I can't open files myself.
2. For each drawing: activate it, find every `TITLEBLOCK` reference in all layouts with the same all-space selection, read the attributes, set REVISION, DATE and APPROVED by tag, and read them back. If a layout has more than one title block, I'd update all of them.
3. Skip, not guess, when a drawing has no `TITLEBLOCK`, has a title block under another name, or is missing one of the three tags. Plain-text title blocks would be reported and left alone unless you approve editing loose text.
4. Save a copy of each drawing to an output folder you name, rather than overwriting the originals. Each save needs your consent per drawing.
5. Keep a log with one row per drawing, written as a CSV next to the copies. The pilot row is in [title-block-log.csv](title-block-log.csv). At the end, give the done/skipped/failed counts and the files that need manual attention.
6. For a large folder, turn this into a script (see the ares-prompt-to-pipeline skill): the tag table above is its spec.

Should I run it once the drawings are open, and which output folder should the copies go to?

## Outcome
- Result: PASS. All three attributes were changed in place on the only title block (Sheet1), the other tags are unchanged, the drawing wasn't saved, and Model is current again.
- Checks: [#14] properties of block reference 118 show REVISION=C, DATE=2026-12-03, APPROVED=R. Smith, TITLE=Office layout, DRAWN=J. Doe. [#15] the LISP walk of the ATTRIBs shows the same values with unchanged handles (119, 11B–11E) and positions. [#11] there is 1 TITLEBLOCK reference in the drawing. [#19] result.png shows the new values in the layout. [#21] CTAB=Model.
- Tool calls: 19 (#4–#22), 0 of them failed.
- Problems seen: `doc__list_open` lists 7 open drawings (NONAME_0–6), although the task assumed only one. `doc__get_entities` with `filter:"INSERT"` still returned a polyline, so the filter had no effect. It also only covers model space, which is why the LISP all-space selection was needed. Zoom "extents, then 0.9x" on the layout left the render zoomed in further than before.png, cutting off the top of the sheet. The title block was still fully visible.
- Skill gaps: the skill doesn't say that `doc__modify_entity` can set block attributes by tag name. It only says "where the tools allow it", and that was the key step that worked. It has no guidance for when the server reports more open drawings than the task expects. It has no guidance on framing a layout render, since extents can crop the sheet.

## Tool calls

Numbers match the references in the conversation. Setup calls (preparing the sample drawing) are listed in the setup script, not here.

| # | Tool | Arguments | Result |
|---|---|---|---|
| 4 | `doc__list_open` |  | ok |
| 5 | `doc__activate` | {"filename":"NONAME_6.dwg"} | ok |
| 6 | `sysvar__get` | {"name":"PRODUCT"} | ok |
| 7 | `sysvar__get` | {"name":"CTAB"} | ok |
| 8 | `doc__get_blocks` |  | ok |
| 9 | `doc__get_entities` | {"filter":"INSERT"} | ok |
| 10 | `cmd__run_lisp` | {"expression":"(layoutlist)"} | ok |
| 11 | `cmd__run_lisp` | {"expression":"(progn (setq ss (ssget \"X\" (list (cons 0 \"INSERT\") (cons 2 \"TITLEBLOCK\")))) (setq r nil i 0) (if ss (repeat (sslength s … (298 chars) | ok |
| 12 | `doc__get_properties` | {"handle":"118"} | ok |
| 13 | `doc__modify_entity` | {"handle":"118","properties":{"REVISION":"C","DATE":"2026-12-03","APPROVED":"R. Smith"}} | ok |
| 14 | `doc__get_properties` | {"handle":"118"} | ok |
| 15 | `cmd__run_lisp` | {"expression":"(progn (setq e (entnext (handent \"118\")) r nil) (while (and e (= (cdr (assoc 0 (entget e))) \"ATTRIB\")) (setq d (entget e) … (276 chars) | ok |
| 16 | `sysvar__set` | {"name":"CTAB","value":"Sheet1"} | ok |
| 17 | `view__zoom` | {"mode":"extents"} | ok |
| 18 | `view__zoom` | {"mode":"0.9x"} | ok |
| 19 | `view__render_to_file` | {"outputPath":"./ares-title-block-batch/result.png","width":1600,"height":773} | ok |
| 20 | `sysvar__set` | {"name":"CTAB","value":"Model"} | ok |
| 21 | `sysvar__get` | {"name":"CTAB"} | ok |
| 22 | `doc__get_current_command` |  | ok |
