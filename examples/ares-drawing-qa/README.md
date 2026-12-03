# ares-drawing-qa: pre-issue check of a floor plan against the office standard

## User
Check this drawing before issue against our standard: walls on A-WALL, dimensions on A-ANNO-DIMS, text on A-ANNO-TEXT with text style Standard. Look for entities on layer 0, text not using our standard style, dimensions not on A-ANNO-DIMS, overridden dimension values, unused blocks and layers, objects far from the origin, and geometry problems. Give me a findings table with counts and fix only what I approve.

## Assistant
I'll check first and change nothing until you approve. Rule set, adapted from the default checklist to your standard:

| Item | Rule |
|---|---|
| Walls | layer A-WALL |
| Dimensions | layer A-ANNO-DIMS |
| Text | layer A-ANNO-TEXT, text style Standard |
| Layer 0 | no entities in model or paper space |
| Far from origin | nothing outside the plan area (about 6000 × 4000 mm plus annotation) |
| Geometry | zero-length, duplicates/overlaps, near-miss ends with a 1 mm tolerance (drawing is in mm) |

Orientation: I made NONAME_8.dwg the active drawing [#8]. It runs in ARES Commander 2027 [#9], 9 drawings are open and NONAME_8 is active [#10]. The drawing has 15 entities on 6 layers, units are mm (INSUNITS 4) [#11–#14].

Checks run (all read-only): entity list, text, dimensions, blocks, xrefs, extents [#15–#20], the built-in validation and annotation readability checks [#21–#22], properties of the polyline and the three dimensions [#23–#26], text styles and the contents of the unused block [#27–#28], dimension scale and style [#29–#30], and a count of all entities, entities on TEMP and non-ByLayer colours, plus all line end points [#31–#32]. The render of the current view is [before.png](before.png).

Two notes on the tools: the built-in validation reports `entities_on_layer_0` as **passed** [#21], although I counted 3 entities on layer 0 [#13, #15], so I used my own count. The readability check reports no tiny text [#22], but the dimension text is 2.5 units high at dimension scale 1 in a 6 m plan and is not readable in the render, so I list that separately.

### Findings (failures first)

| # | Check | Result | Count | Examples | Suggested fix | Auto-fixable |
|---|---|---|---|---|---|---|
| 1 | Entities on layer 0 | fail | 3 | LINE 116, LINE 117 (two 1000 mm lines at y 1000/1200); DIMENSION 145 | Lines to A-WALL, dimension to A-ANNO-DIMS | yes |
| 4 | Dimensions not on A-ANNO-DIMS | fail | 1 | DIMENSION 145 (5520, layer 0) | Move to A-ANNO-DIMS | yes |
| 5 | Dimension text overridden | fail | 1 | DIMENSION 134: measured **4000**, shown **4200** | Decide which is right: clear the override or correct the geometry | no, needs your decision |
| 3 | Text not in style Standard | fail | 1 | TEXT 119 "Office" uses style HandFont | Change style to Standard | yes |
| 7 | Objects far from the origin | fail | 1 | CIRCLE 11B (r 50) on A-WALL at about 9 000 000, 9 000 000; drawing extents run to 9 000 050 | Delete or move after review | yes, after review |
| 6a | Zero-length geometry | fail | 1 | LINE 115 on A-WALL at 3000,2000 (also flagged by validation) | Delete | yes |
| 14a | Overlapping annotation | fail | 1 | TEXT 119 "Office" and TEXT 11A "Room 1.01" overlap (75 %) | Move or delete one label | manual |
| 6b | Duplicate / overlapping geometry | warn | 1 | LINE 110 (0,0)–(0,4000) lies on the left edge of closed POLYLINE 10F, both on A-WALL | Delete LINE 110 if it is a duplicate | yes, after review |
| 13 | Near-miss ends (1 mm) | warn | 1 | LINE 114 ends at 240,240.6, LINE 111 starts at 240,240: gap 0.6 mm in the inner wall outline | Close the gap | yes |
| 14b | Dimension text size | warn | 3 | DIMENSIONS 123, 134, 145: text height 2.5, DIMSCALE 1 (ISO-25); not readable at plan scale | Set the dimension scale to the plot scale | yes, needs plot scale |
| 8a | Unused blocks | warn | 1 | OLD_LOGO: 0 references (contains one circle on layer 0) | Purge | yes |
| 8b | Unused layers | warn | 1 | TEMP: 0 entities, not used inside any block | Purge | yes |
| 2 | Layers outside the standard | warn | 1 | TEMP (unused). 0 and Defpoints are system layers | Purge TEMP | yes |
| 9 | Xrefs / images | pass | 0 | none | | |
| 11 | Colour ByLayer | pass | 0 | all 15 entities ByLayer | | |
| 12 | Open polylines | pass | 0 | POLYLINE 10F is closed (24 m²) | | |
| 10 | Title block attributes | not run | – | no title block or block references in this drawing | | |
| 15 | Visual review | done | – | see before.png: labels overlap, dimension lines show without readable text, the far circle is outside the view | | |

Text style coverage: both TEXT entities report a style [#16]; dimension text style was read from the dimension properties (all Standard) [#24–#26]. Nothing was left unchecked for text style.

The table is also in [findings.csv](findings.csv).

Which of these should I fix? I suggest at least 1 and 4 (layers). For 5 I won't touch the override without your decision.

## User
Move the layer-0 lines to A-WALL and the layer-0 dimension to A-ANNO-DIMS. Don't change the overridden dimension, just list it. Leave everything else as it is and list it. No save needed.

## Assistant
Changing the layer of LINE 116, LINE 117 and DIMENSION 145.

- Setting the layer through the entity properties failed for all three: each result said `success: false`, `Layer (set failed, code=-5001)` [#33–#35]. No error was raised, so this is only visible in the result.
- As the skill describes, I used a short LISP routine instead that changes the layer field of each entity and reads it back: 116 and 117 → A-WALL [#36], 145 → A-ANNO-DIMS [#37].

Read-back:
- Properties: LINE 116 on A-WALL, LINE 117 on A-WALL, DIMENSION 145 on A-ANNO-DIMS [#38–#40].
- Per-layer counts now: A-WALL 10, A-ANNO-DIMS 3, A-ANNO-TEXT 2, layer 0 no longer listed; total still 15 [#41].
- Layer 0 re-check over the whole database (model and paper space): **0** entities [#42].
- Dimensions: DIMENSION 134 still has override "4200" over measured 4000, unchanged as you asked [#43].

Render: I used the same view as before.png (zoom centre 3000,1800, height 7000) because the far circle makes zoom extents useless [#44–#45]. In [result.png](result.png) the two short lines inside the room are now red like the other walls, and the top dimension is yellow like the other dimensions. Everything else looks as before: the "Office" and "Room 1.01" labels still overlap and the dimension text is still not readable at this scale.

### Before / after

| # | Check | Before | After |
|---|---|---|---|
| 1 | Entities on layer 0 | 3 | **0** |
| 4 | Dimensions not on A-ANNO-DIMS | 1 | **0** |
| 5 | Overridden dimension text | 1 | 1 (left as asked: DIM 134, 4000 shown as 4200) |
| 3 | Text not in style Standard | 1 | 1 (TEXT 119 "Office", HandFont) |
| 7 | Objects far from origin | 1 | 1 (CIRCLE 11B at ~9 000 000, 9 000 000) |
| 6a | Zero-length geometry | 1 | 1 (LINE 115) |
| 14a | Overlapping text | 1 | 1 (TEXT 119 / 11A) |
| 6b | Overlapping lines | 1 | 1 (LINE 110 on POLYLINE 10F) |
| 13 | Near-miss end | 1 | 1 (LINE 114, 0.6 mm gap) |
| 14b | Dimension text too small | 3 | 3 (DIMSCALE 1) |
| 8a | Unused blocks | 1 | 1 (OLD_LOGO) |
| 8b | Unused layers | 1 | 1 (TEMP) |

Remaining for manual review: everything in the table except checks 1 and 4. The drawing is not saved, as you asked. No system variables were changed. I can save this rule set (layers, style, tolerance) as a reusable checklist if you want.

## Outcome
- Result: PASS. All requested checks ran and the findings matched the drawing; the three approved layer changes were made and read back, nothing else was changed.
- Checks: entity properties 116/117 = A-WALL, 145 = A-ANNO-DIMS [#38–#40]; per-layer counts A-WALL 10, A-ANNO-DIMS 3, A-ANNO-TEXT 2, total 15 [#41]; layer-0 entity count over the whole database = 0 [#42]; DIM 134 override "4200" vs measured 4000 unchanged [#43].
- Tool calls: 38 (#8–#45); 3 of them failed (`doc__modify_entity` Layer set failed, code -5001, reported as `success: false` without an error flag [#33–#35]).
- Problems seen: `doc__modify_entity` cannot change the Layer of a LINE or a rotated dimension (code -5001) and does not flag the result as an error. `doc__validate` reports `entities_on_layer_0` as passed with 3 of 15 entities on layer 0. `qa__check_annotation_readability` reports no tiny text although dimension text is 2.5 units in a 6000 mm plan at DIMSCALE 1. `doc__get_text_entities` lists only one of the three dimensions (134, the overridden one) and no style for it. The far-away circle makes zoom extents useless for rendering.
- Skill gaps: the checklist gives no method for duplicates where a LINE overlaps a polyline segment (different types), so "same type, layer and coordinates" would miss LINE 110. No guidance on how to check unused layers against block definitions and paper space (done here with LISP). The layer-change fallback ("change-properties command or a short LISP routine") worked but the skill gives no example; the LISP route needs `cmd__run_lisp`. Check 14 asks for text height on paper but this drawing has no layout or plot scale, and the skill doesn't say what to assume then.

## Tool calls

Numbers match the references in the conversation. Setup calls (preparing the sample drawing) are listed in the setup script, not here.

| # | Tool | Arguments | Result |
|---|---|---|---|
| 8 | `doc__activate` | {"filename":"NONAME_8.dwg"} | ok |
| 9 | `sysvar__get` | {"name":"PRODUCT"} | ok |
| 10 | `doc__list_open` |  | ok |
| 11 | `doc__summary` | {"includeCounts":true} | ok |
| 12 | `doc__get_layers` |  | ok |
| 13 | `doc__get_statistics` |  | ok |
| 14 | `sysvar__get` | {"name":"INSUNITS"} | ok |
| 15 | `doc__get_entities` | {"maxCount":100} | ok |
| 16 | `doc__get_text_entities` |  | ok |
| 17 | `doc__get_dimensions` |  | ok |
| 18 | `doc__get_blocks` | {"includeAnonymous":false} | ok |
| 19 | `doc__get_xrefs` |  | ok |
| 20 | `view__get_extents` |  | ok |
| 21 | `doc__validate` |  | ok |
| 22 | `qa__check_annotation_readability` |  | ok |
| 23 | `doc__get_properties` | {"handle":"10F"} | ok |
| 24 | `doc__get_properties` | {"handle":"145"} | ok |
| 25 | `doc__get_properties` | {"handle":"123"} | ok |
| 26 | `doc__get_properties` | {"handle":"134"} | ok |
| 27 | `cmd__run_lisp` | {"expression":"(progn (setq r nil s (tblnext \"STYLE\" T)) (while s (setq r (cons (list (cdr (assoc 2 s)) (cdr (assoc 3 s))) r) s (tblnext \ … (166 chars) | ok |
| 28 | `cmd__run_lisp` | {"expression":"(progn (setq r nil e (cdr (assoc -2 (tblsearch \"BLOCK\" \"OLD_LOGO\")))) (while e (setq d (entget e) r (cons (list (cdr (ass … (201 chars) | ok |
| 29 | `sysvar__get` | {"name":"DIMSCALE"} | ok |
| 30 | `sysvar__get` | {"name":"DIMSTYLE"} | ok |
| 31 | `cmd__run_lisp` | {"expression":"(list (if (setq a (ssget \"X\")) (sslength a) 0) (if (setq b (ssget \"X\" (list (cons 8 \"TEMP\")))) (sslength b) 0) (if (set … (343 chars) | ok |
| 32 | `cmd__run_lisp` | {"expression":"(progn (setq r nil ss (ssget \"X\" (list (cons 0 \"LINE\")))) (setq i 0) (repeat (sslength ss) (setq d (entget (ssname ss i)) … (277 chars) | ok |
| 33 | `doc__modify_entity` | {"handle":"116","properties":{"Layer":"A-WALL"}} | ok |
| 34 | `doc__modify_entity` | {"handle":"117","properties":{"Layer":"A-WALL"}} | ok |
| 35 | `doc__modify_entity` | {"handle":"145","properties":{"Layer":"A-ANNO-DIMS"}} | ok |
| 36 | `cmd__run_lisp` | {"expression":"(progn (defun qa:setlay (h lay / e d) (setq e (handent h) d (entget e)) (entmod (subst (cons 8 lay) (assoc 8 d) d)) (entupd e … (241 chars) | ok |
| 37 | `cmd__run_lisp` | {"expression":"(qa:setlay \"145\" \"A-ANNO-DIMS\")"} | ok |
| 38 | `doc__get_properties` | {"handle":"116"} | ok |
| 39 | `doc__get_properties` | {"handle":"117"} | ok |
| 40 | `doc__get_properties` | {"handle":"145"} | ok |
| 41 | `doc__get_statistics` |  | ok |
| 42 | `cmd__run_lisp` | {"expression":"(if (setq s (ssget \"X\" (list (cons 8 \"0\")))) (sslength s) 0)"} | ok |
| 43 | `doc__get_dimensions` |  | ok |
| 44 | `cmd__run` | {"command":"ZOOM","args":["C","3000,1800","7000"]} | ok |
| 45 | `view__render_to_file` | {"outputPath":"./ares-drawing-qa/result.png","width":1600,"height":773} | ok |
