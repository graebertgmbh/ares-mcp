# ares-sketch-to-dwg: hand-drawn office plan to DWG

## User
Here is a photo of a hand-drawn floor plan (attached). Recreate it as a DWG in mm at 1:50: walls on layer Walls (24 cm exterior, 11.5 cm interior), doors and windows on their own layers, overall dimensions on layer Dims. Treat the written dimensions as authoritative. List anything you had to guess.

Attached: [office-sketch.png](../../../../../ares-mcp/recipes/inputs/office-sketch.png)

## Assistant
I checked ARES first: the target drawing `NONAME_4.dwg` is active [#1–#2], the product is ARES Commander 2027 [#3], and the drawing is empty with only layer `0` [#4–#5]. It is already metric: `INSUNITS` 4 (mm), `MEASUREMENT` 1, `DIMSCALE` 1, current layer `0` [#6–#9].

**What I can read on the sketch**

| Item | Value on sketch | Basis |
|---|---|---|
| Note | "walls 24 cm (all dims in m)" | written |
| Overall width (south side, outer faces) | 6,00 m = 6000 mm | written |
| Overall height (east side, outer faces) | 4,00 m = 4000 mm | written |
| Exterior wall thickness | 24 cm = 240 mm (matches your 24 cm) | written |
| Door opening, south wall | 0,90 m = 900 mm | written |
| Door position along the wall | about 2550 mm from the left outer corner, i.e. roughly centred | estimated (not dimensioned) |
| Door hinge and swing | hinged on the left jamb, opens into the room, 90° | estimated from the drawn arc |
| Room label | "Office" | written |
| Interior walls | none shown | — |
| Windows | none shown | — |

The written dimensions are consistent: 6000 × 4000 outside with 240 walls gives an inner clear size of 5520 × 3520. There is no chain to cross-check against the overall, so there is no discrepancy to report.

You mentioned 11.5 cm interior walls and windows, but the sketch has neither. I won't invent them: I'll create the `Windows` layer and leave it empty, and draw no interior walls.

**Spec** (also saved as [spec.json](spec.json)):

| | |
|---|---|
| Units / scale | mm, 1:50 (`DIMSCALE` 50) |
| Origin | lower-left outside wall corner at 0,0 |
| Layers | `Walls`, `Doors`, `Windows` (empty), `Dims`, `Text` |
| Walls | one closed polyline on `Walls`: 6000 × 4000 outside, 240 thick, with the door opening cut out (12 vertices) |
| Door | 900 wide in the south wall, jambs at x = 2550 and 3450 (centred, **estimated**); leaf from 2550,240 to 2550,1140 and a 90° swing arc of radius 900 centred at 2550,240 (hinge side and swing **estimated**) |
| Dimensions on `Dims` | overall 6000 at y = −1000, overall 4000 at x = 7000, door 900 at y = −500 (the sketch dimensions it) |
| Label on `Text` | "Office", 175 high (3.5 mm at 1:50), middle centre at the room centre 3000,2000 |
| Expected results | outline closed; inner clear 5520 × 3520; wall area 6000×4000 − 5520×3520 − 900×240 = **4,353,600 mm²**; 1 door; 0 windows; dimension values 6000 / 4000 / 900 |

Is the spec right? In particular, please confirm the door position, which I estimated from the sketch.

## User
Spec approved. The door is centred in its wall. Go ahead, no save needed.

## Assistant
Thanks. The door stays centred at x = 2550–3450.

Stage log:

1. **Layers.** Created `Walls` (white), `Doors` (green), `Windows` (cyan), `Dims` (red) and `Text` (yellow) [#10], and read them back: 6 layers including `0` [#11].
2. **Settings.** `OSMODE` was 511 [#12]. Set `DIMSCALE` 1 → 50 [#13].
3. **Walls.** Drew the wall band as one closed 12-vertex polyline on `Walls` [#14]. Read-back [#15–#16, #18]: bounds 0,0 to 6000,4000, closed = Yes, area **4,353,600** (matches the spec), length 36,760 (outer 20,000 + inner 18,080 − 2 × 900 opening + 2 × 240 jambs).
4. **Door.** Leaf line 2550,240 → 2550,1140 and arc radius 900 centred at 2550,240, 0° to 90°, both on `Doors` [#17]. Bounds confirmed [#19].
5. **Dimensions.** Set `OSMODE` 511 → 0 so the picked points don't snap, and set the current layer to `Dims` [#20–#21]. Placed the three linear dimensions [#22–#24]. Read-back [#25]: 6000, 4000 and 900, all on `Dims`. These dimensions come from picked coordinates, so they are **not associative**: they won't follow later edits to the walls.
6. **Label.** Set the current layer to `Text` [#26] and created "Office", 175 high and 1200 wide, at 3000,2000 [#27]. It came out top-left justified [#28]. Switching it to Middle Center [#29] kept the text where it was and moved the insertion point to 3600,1909 [#30–#32]. I moved it back to 3000,2000 [#33]. The read-back now shows Middle Center at 3000,2000, with the text centred on the room [#34–#35].
7. **Restore.** `OSMODE` back to 511 and `CLAYER` back to `0` [#36–#37]. `DIMSCALE` stays at 50 because the 1:50 dimensions need it.

**Verification**
- [#38] 7 entities: `Walls` 1 polyline, `Doors` 1 line + 1 arc, `Dims` 3 dimensions, `Text` 1 MText. `Windows` is empty. Extents −1062.5 to 4000 in Y and 0 to 7062.5 in X.
- [#39] One text: "Office" at 3000,2000, height 175.
- [#40] The annotation readability check reported 3 "tiny" dimension texts (height 2.5, minimum 125) and an overlap between the 6000 and 900 dimensions. Both look like false alarms. The check reads the unscaled 2.5 mm dimension text height and ignores `DIMSCALE` 50, which gives 125 in the model. The "overlap" is the 900 dimension's bounding box sitting inside the 6000 dimension's box, because both have extension lines up to the wall at y = 0. The render shows both texts clearly apart.
- [#41–#44] Zoomed to extents, then 0.9x, and rendered to [result.png](result.png). The image shows the closed white wall band with a clean opening in the south wall. The green door leaf and swing arc are hinged on the left jamb and open into the room. "Office" is centred in the room in yellow. In red: 900 under the door opening, 6000 below the whole plan and 4000 on the right side. The dimension texts are readable and nothing overlaps.

**Summary per layer:** `Walls`: 1 closed polyline (exterior walls with the door opening). `Doors`: 1 leaf + 1 swing arc. `Windows`: empty, none on the sketch. `Dims`: 3 dimensions (6000, 4000, 900). `Text`: "Office". There are no interior walls because the sketch shows none.

**Estimated values for you to confirm:**
- Door position: centred (2550–3450). You have confirmed this.
- Door hinge on the left jamb, opening into the room, 90° swing: taken from the sketch, not dimensioned.

**Expected results vs. measured:** wall area 4,353,600 mm² → measured 4,353,600; outline closed → yes; inner clear 5520 × 3520 → by construction (vertices 240/5760 and 240/3760); doors 1 → 1; windows 0 → 0; dimension values 6000/4000/900 → 6000/4000/900.

The drawing is not saved, as you asked. Next steps you might want: add interior walls (11.5 cm) and windows if the real room has them, add furniture, or turn this spec into a repeatable script (ares-prompt-to-pipeline).

## Outcome
- Result: PASS. Every written dimension is reproduced exactly on the requested layers, the wall area matches the spec, and the render looks correct.
- Checks: wall polyline closed, 12 vertices, area 4,353,600 mm² (expected 4,353,600), length 36,760 [#16/#18]. Dimensions 6000 / 4000 / 900 on `Dims` [#25]. Per layer: Walls 1, Doors 2, Dims 3, Text 1, Windows 0 [#38]. Label "Office" middle centre at 3000,2000 [#35, #39].
- Tool calls: 44 (0 of them failed)
- Problems seen: `doc__create_mtext` has no justification parameter and creates Top Left text. Changing `Justify` with `doc__modify_entity` keeps the text where it is and moves the insertion point (3000,2000 → 3600,1909), so the position must be set again afterwards. `qa__check_annotation_readability` flags dimension text as too small because it ignores `DIMSCALE`, and it reports nested dimension bounding boxes as overlaps. Both are false positives in a scaled plan.
- Skill gaps: the skill says to set MText justification but not that changing it later moves the insertion point, so the position needs a read-back and a reset. It doesn't mention turning running object snaps off (`OSMODE`) before placing dimensions from typed coordinates (the parent skill's restore rule covers putting it back). It doesn't warn that the annotation readability check can misreport scaled dimension text. It also doesn't say whether to add an opening dimension the sketch shows when the user asked only for overall dimensions (I added it because §4.5 says to dimension what the source dimensioned).

## Tool calls

Numbers match the references in the conversation. Setup calls (preparing the sample drawing) are listed in the setup script, not here.

| # | Tool | Arguments | Result |
|---|---|---|---|
| 1 | `doc__activate` | {"filename":"NONAME_4.dwg"} | ok |
| 2 | `doc__list_open` |  | ok |
| 3 | `sysvar__get` | {"name":"PRODUCT"} | ok |
| 4 | `doc__summary` | {"includeCounts":true} | ok |
| 5 | `doc__get_layers` |  | ok |
| 6 | `sysvar__get` | {"name":"INSUNITS"} | ok |
| 7 | `sysvar__get` | {"name":"MEASUREMENT"} | ok |
| 8 | `sysvar__get` | {"name":"DIMSCALE"} | ok |
| 9 | `sysvar__get` | {"name":"CLAYER"} | ok |
| 10 | `cmd__run` | {"command":"-LAYER","args":["N","Walls,Doors,Windows,Dims,Text","C","7","Walls","C","3","Doors","C","4","Windows","C","1","Dims","C","2","Te … (148 chars) | ok |
| 11 | `doc__get_layers` |  | ok |
| 12 | `sysvar__get` | {"name":"OSMODE"} | ok |
| 13 | `sysvar__set` | {"name":"DIMSCALE","value":50} | ok |
| 14 | `cmd__run_lisp` | {"expression":"(entmake (list (cons 0 \"LWPOLYLINE\") (cons 100 \"AcDbEntity\") (cons 8 \"Walls\") (cons 100 \"AcDbPolyline\") (cons 90 12)  … (419 chars) | ok |
| 15 | `doc__get_entities` |  | ok |
| 16 | `doc__get_properties` | {"handle":"113"} | ok |
| 17 | `cmd__run_lisp` | {"expression":"(list (entmake (list (cons 0 \"LINE\") (cons 8 \"Doors\") (list 10 2550.0 240.0 0.0) (list 11 2550.0 1140.0 0.0))) (entmake ( … (263 chars) | ok |
| 18 | `doc__get_properties` | {"handle":"113"} | ok |
| 19 | `doc__get_entities` |  | ok |
| 20 | `sysvar__set` | {"name":"OSMODE","value":0} | ok |
| 21 | `sysvar__set` | {"name":"CLAYER","value":"Dims"} | ok |
| 22 | `cmd__run` | {"command":"DIMLINEAR","args":["0,0","6000,0","3000,-1000"]} | ok |
| 23 | `cmd__run` | {"command":"DIMLINEAR","args":["6000,0","6000,4000","7000,2000"]} | ok |
| 24 | `cmd__run` | {"command":"DIMLINEAR","args":["2550,0","3450,0","3000,-500"]} | ok |
| 25 | `doc__get_dimensions` |  | ok |
| 26 | `sysvar__set` | {"name":"CLAYER","value":"Text"} | ok |
| 27 | `doc__create_mtext` | {"text":"Office","point":{"x":3000,"y":2000,"z":0},"height":175,"width":1200} | ok |
| 28 | `doc__get_properties` | {"handle":"145"} | ok |
| 29 | `doc__modify_entity` | {"handle":"145","properties":{"Justify":"Middle Center"}} | ok |
| 30 | `doc__get_entities` | {"maxCount":20} | ok |
| 31 | `doc__get_properties` | {"handle":"145"} | ok |
| 32 | `cmd__run_lisp` | {"expression":"(list (cdr (assoc 71 (entget (handent \"145\")))) (cdr (assoc 10 (entget (handent \"145\")))) (textbox (list (cons 1 \"Office … (164 chars) | ok |
| 33 | `doc__modify_entity` | {"handle":"145","properties":{"Position X":3000,"Position Y":2000}} | ok |
| 34 | `doc__get_entities` | {"filter":{"layer":"Text"}} | ok |
| 35 | `doc__get_properties` | {"handle":"145"} | ok |
| 36 | `sysvar__set` | {"name":"OSMODE","value":511} | ok |
| 37 | `sysvar__set` | {"name":"CLAYER","value":"0"} | ok |
| 38 | `doc__get_statistics` |  | ok |
| 39 | `doc__get_text_entities` |  | ok |
| 40 | `qa__check_annotation_readability` |  | ok |
| 41 | `view__get_extents` |  | ok |
| 42 | `view__zoom` | {"mode":"extents"} | ok |
| 43 | `view__zoom` | {"mode":"0.9x"} | ok |
| 44 | `view__render_to_file` | {"outputPath":"./ares-sketch-to-dwg/result.png","width":1600,"height":773} | ok |
