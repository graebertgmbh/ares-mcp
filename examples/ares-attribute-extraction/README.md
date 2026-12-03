# ares-attribute-extraction: door schedule from DOOR* blocks to CSV

## User
Find all blocks whose name starts with DOOR in this drawing and give me a table with tag, width, height, fire rating and the layer they're on, sorted by tag. Flag duplicates and blocks with empty attributes. Save the table as a CSV.

## Assistant
This is a read-only job: I will only read the drawing and write a CSV file. Nothing in the drawing will change.

**Orientation.** I made `NONAME_7.dwg` the active drawing [#3]. The connected product is ARES Commander 2027 [#4], and 8 drawings are open, with `NONAME_7.dwg` active [#5]. Drawing units are millimetres (`INSUNITS` = 4) [#18].

**Discovery** [#6–#17]:

| Block | References (block table) | Attribute tags |
|---|---|---|
| DOOR_SINGLE | 5 | TAG, WIDTH, HEIGHT, FIRE_RATING |
| DOOR_DOUBLE | 1 | TAG, WIDTH, HEIGHT, FIRE_RATING |
| WINDOW (not DOOR*) | 1 | TAG |

- The block table [#6] counts 6 references to DOOR* blocks. The model-space entity listing [#8] finds 6 DOOR* references too (handles 124, 12A, 130, 136, 13C, 142), so none are in paper-space layouts or nested in other blocks.
- There are no anonymous or dynamic block variants [#16] and no xrefs [#17], so nothing is missing from nested or external references.
- I read the tags from every reference [#9–#14]. Both DOOR* blocks use the same tag names, and no reference has extra or unmapped tags. The WINDOW reference [#15] is not a DOOR* block and is left out.
- Layers in the drawing [#7]: 0, A-DOOR, A-DOOR-EXT, A-GLAZ.

**Proposed table and mapping.** I'll write one row per block reference, sorted by tag (then by handle):

| Column | Source |
|---|---|
| tag | attribute TAG |
| width | attribute WIDTH (text as stored, mm) |
| height | attribute HEIGHT (text as stored, mm) |
| fire_rating | attribute FIRE_RATING |
| layer | layer of the block reference |
| block | block name (extra, for traceability) |
| handle | entity handle (extra, so you can find each door in the drawing) |
| flags | duplicates, empty values, placeholders (`-`, `n/a`, `TBD`), unmapped tags, layer outliers |

I keep values as text exactly as they are stored and don't convert them to numbers. Layer differences are listed as a note rather than an error, because you haven't named an expected layer.

Is this right? I'd write the CSV to `./ares-attribute-extraction/doors.csv` (UTF-8 with BOM, so Excel opens it correctly).

## User
Yes, that's right. Write the CSV to the output folder you suggested. No changes to the drawing.

## Assistant
I built the CSV with a small script, [build_csv.mjs](build_csv.mjs). It reads the attribute values from the recorded results [#9–#14], so it doesn't make any extra calls to ARES. The file is [doors.csv](doors.csv).

| tag | width | height | fire_rating | layer | block | handle | flags |
|---|---|---|---|---|---|---|---|
| D01 | 900 | 2100 | EI30 | A-DOOR | DOOR_SINGLE | 124 | |
| D02 | 900 | 2100 | *(empty)* | A-DOOR | DOOR_SINGLE | 12A | empty fire_rating |
| D03 | 1800 | 2100 | EI60 | A-DOOR-EXT | DOOR_DOUBLE | 130 | note: layer A-DOOR-EXT (others on A-DOOR) |
| D04 | 1000 | 2100 | EI30 | A-DOOR | DOOR_SINGLE | 136 | duplicate tag D04 (x2) |
| D04 | 1000 | 2100 | EI30 | A-DOOR | DOOR_SINGLE | 13C | duplicate tag D04 (x2) |
| D05 | 800 | 2000 | - | A-DOOR | DOOR_SINGLE | 142 | placeholder fire_rating "-" |

**Totals:** 6 door references (5 DOOR_SINGLE, 1 DOOR_DOUBLE). 5 are on A-DOOR and 1 is on A-DOOR-EXT.

**Things to check:**
- **Duplicate:** tag D04 is used twice (handles 136 and 13C), and every attribute value is the same. One of them probably needs a new tag, or it's a copied door that shouldn't be there.
- **Empty:** D02 has no fire rating.
- **Placeholder:** D05 has fire rating `-`. I kept it as stored and flagged it separately from empty values. It may mean "no rating required" or "not yet defined".
- **Layer note:** D03 (the double door) is on A-DOOR-EXT, while the other doors are on A-DOOR. That's probably intentional for an exterior door, so it's a note, not an error.

**Read-back** [#19–#22]: the drawing is still `NONAME_7.dwg`, and the A-DOOR layer still has the same 5 references [#20]. The undo stack shows no commands from this session [#21]. `DBMOD` is 17 [#22]: the drawing was already modified by the setup before I started, and my calls only read it.

**View** [#23–#25]: I zoomed to extents, then 0.9x, and rendered [result.png](result.png). The image shows the six door symbols in a row: five green single doors on A-DOOR, and one red double-door leaf on A-DOOR-EXT in third position. The cyan window on A-GLAZ is at the top left. At this zoom the attribute text is too small to read and shows only as dots under each door.

If you need this schedule regularly, the **ares-prompt-to-pipeline** skill can turn this run into a script that reads the attributes straight from ARES.

## Outcome
- Result: PASS. All 6 DOOR* references were extracted to a sorted CSV, with the duplicate, empty, placeholder and layer-outlier flags. The drawing was not changed.
- Checks: block table 5 + 1 = 6 DOOR* references, matching 6 in the model-space listing [#6, #8]. No anonymous blocks [#16] and no xrefs [#17]. 5 references on A-DOOR at read-back [#20]. The CSV has 6 data rows and starts with a UTF-8 BOM (EF BB BF).
- Tool calls: 23 in this session [#3–#25] (0 failed), plus 2 setup calls [#1–#2].
- Problems seen: none. The rendered image doesn't show readable attribute text at extents zoom, because the text is tiny compared with the door geometry. `DBMOD` can't show that this session made no change, because the setup had already modified the drawing. The undo stack was used for that instead.
- Skill gaps: the skill doesn't say which tool gives attribute values, or that reading them takes one call per reference. Here that was `doc__get_properties`, under the `BlockAttributes` category; a large drawing would need many calls, or a LISP read. The skill also doesn't say how to show that a read-only job left the drawing unchanged (for example the undo stack, or `DBMOD` before and after). The rule "show the summary and ask for columns" fits loosely when the user has already named every column. Here I confirmed the mapping and the extra columns (block, handle, flags) in one question.

## Tool calls

Numbers match the references in the conversation. Setup calls (preparing the sample drawing) are listed in the setup script, not here.

| # | Tool | Arguments | Result |
|---|---|---|---|
| 3 | `doc__activate` | {"filename":"NONAME_7.dwg"} | ok |
| 4 | `sysvar__get` | {"name":"PRODUCT"} | ok |
| 5 | `doc__list_open` |  | ok |
| 6 | `doc__get_blocks` |  | ok |
| 7 | `doc__get_layers` |  | ok |
| 8 | `doc__get_entities` | {"filter":{"className":"AcDbBlockReference"}} | ok |
| 9 | `doc__get_properties` | {"handle":"124"} | ok |
| 10 | `doc__get_properties` | {"handle":"12A"} | ok |
| 11 | `doc__get_properties` | {"handle":"130"} | ok |
| 12 | `doc__get_properties` | {"handle":"136"} | ok |
| 13 | `doc__get_properties` | {"handle":"13C"} | ok |
| 14 | `doc__get_properties` | {"handle":"142"} | ok |
| 15 | `doc__get_properties` | {"handle":"148"} | ok |
| 16 | `doc__get_blocks` | {"includeAnonymous":true} | ok |
| 17 | `doc__get_xrefs` |  | ok |
| 18 | `sysvar__get` | {"name":"INSUNITS"} | ok |
| 19 | `doc__activate` | {"filename":"NONAME_7.dwg"} | ok |
| 20 | `doc__get_entities` | {"filter":{"className":"AcDbBlockReference","layer":"A-DOOR"}} | ok |
| 21 | `doc__get_undo_stack` |  | ok |
| 22 | `sysvar__get` | {"name":"DBMOD"} | ok |
| 23 | `view__zoom` | {"mode":"extents"} | ok |
| 24 | `view__zoom` | {"mode":"0.9x"} | ok |
| 25 | `view__render_to_file` | {"outputPath":"./ares-attribute-extraction/result.png","width":1600,"height":773} | ok |
