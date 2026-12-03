# ares-prompt-to-pipeline: title block update as a reusable LISP script

## User
That title block update worked. Turn it into a script I can run on every drawing of the project without you: parameters for revision, date and approver. Test it on the open drawing with revision D, date 2026-12-04, approver R. Smith.

## Assistant
First I captured the run from the open drawing, so the script is built on what is actually there.

- [#3] Activated `NONAME_9.dwg`.
- [#4] Blocks: one definition `TITLEBLOCK` with 1 reference.
- [#5] Drawing `NONAME_9.dwg`, current tab `Model`, units millimetres (INSUNITS 4), layouts `Sheet1`, `Sheet2`.
- [#6] The `TITLEBLOCK` reference (handle 118) sits on layout `Sheet1`, not in model space. Its attributes today: TITLE `Office layout`, DRAWN `J. Doe`, APPROVED (empty), DATE `2026-11-01`, REVISION `B`.

Here is the spec I propose (also in [pipeline-spec.md](pipeline-spec.md)):

**Inputs**: `rev` (1–2 letters), `date` (YYYY-MM-DD), `approver` (not empty), plus `dryrun` (report only) and an optional log path (default `tb-log.csv` next to the drawing).

**Decisions that become code**
| Attribute | Set from | Notes |
|---|---|---|
| REVISION | rev | |
| DATE | date | |
| APPROVED | approver | |
| TITLE, DRAWN | — | never touched |

Every `TITLEBLOCK` reference in the drawing is updated, whichever layout it is on. The script only edits the open drawing; saving stays with you.

**Steps**: check parameters → check the drawing has the `TITLEBLOCK` block, a reference and the three tags (otherwise stop and log why) → compare and write only the changed attributes → read them back as an assertion → one CSV log row per title block (done / would change / skipped / failed + reason).

**Checks**: read-back of the three attributes equals the parameters; TITLE and DRAWN unchanged; a second run with the same values reports `skipped (already up to date)`.

**Script kind** — which one fits you?
| Option | Fits when |
|---|---|
| LISP file | you open each drawing in ARES and run it there; fast, self-contained, no saving built in |
| MCP client script | you want the same tool calls replayed from outside ARES; needs the MCP server running, and opening/saving drawings needs your consent |
| ARES API / SDK plugin | fully unattended runs over folders; I would need the API you use and its docs |

My suggestion is the LISP file. Does the spec look right, and is LISP fine? Should the script save the drawing?

## User
Looks good. A LISP script is fine for us; we load it in ARES and run it per drawing. No save needed.

## Assistant
I wrote [update-title-block.lsp](update-title-block.lsp). Usage:

```lisp
(tb-update "D" "2026-12-04" "R. Smith" nil nil)   ; apply
(tb-update "D" "2026-12-04" "R. Smith" T   nil)   ; dry run, changes nothing
TBUPDATE                                          ; same, with prompts
```

It changes only the three attributes with entity-level edits (`entmod`, no `(command)` calls), changes no system variables, never saves, and is idempotent. Block and tag names are constants at the top of the file. The short README (parameters, how to run, dry run, limits) is the comment header of the file.

**Test on NONAME_9.dwg.** This ARES version has no tool to load a LISP file, and `(load)` would ask whether to trust the folder, so I sent the file's code (comments stripped) as one LISP expression and then called the function. The log for the test goes to [tb-log.csv](tb-log.csv) in this folder.

| Step | Call | Result |
|---|---|---|
| Load the script | [#7], [#8] | `tb-update`, `TBUPDATE` and helpers defined |
| Dry run D / 2026-12-04 / R. Smith | [#9] | `would change`: REVISION B -> D; DATE 2026-11-01 -> 2026-12-04; APPROVED (empty) -> R. Smith |
| Read-back after dry run | [#10] | unchanged (B, 2026-11-01, empty) |
| Edge case: date 2026-13-04 | [#11] | `failed: invalid date (YYYY-MM-DD)` |
| Edge case: approver blank | [#12] | `failed: approver is empty` |
| Edge case: revision `D4` | [#13] | `failed: invalid revision (1-2 letters)` |
| Edge case: block name that doesn't exist | [#14] | `skipped: no block TITLEBLOCK_A1 in drawing` (block name set back afterwards) |
| Read-back after edge cases | [#15] | still unchanged |
| Real run | [#16] | `done`: handle 118 on Sheet1, the same three changes |
| Repeat run, same values | [#17] | `skipped: already up to date` |
| Dry run after the update | [#18] | `skipped: already up to date` |

Only one drawing is open, so I tested the edge cases by input instead of on extra sample drawings; none of them changed anything.

**Read-back** [#19]: handle 118 on `Sheet1`: TITLE `Office layout`, DRAWN `J. Doe`, APPROVED `R. Smith`, DATE `2026-12-04`, REVISION `D`. Still one `TITLEBLOCK` reference [#20]. The drawing is modified and not saved (DBMOD 29 [#21]), as you asked.

**Render** [#22–#26]: I made `Sheet1` current, zoomed to extents, rendered [result.png](result.png) and set the tab back to `Model`. The image shows the sheet with its viewport and, bottom right, the title block reading `Office layout`, `J. Doe`, `R. Smith`, `2026-12-04`, `D`.

The CSV log from the test:

```
time,drawing,layout,handle,mode,status,detail
"2026-12-03 21:37:58","NONAME_9.dwg","Sheet1","118","dry-run","would change","REVISION B -> D; DATE 2026-11-01 -> 2026-12-04; APPROVED (empty) -> R. Smith"
"2026-12-03 21:38:05","NONAME_9.dwg","","","apply","failed","invalid date (YYYY-MM-DD)"
"2026-12-03 21:38:05","NONAME_9.dwg","","","apply","failed","approver is empty"
"2026-12-03 21:38:06","NONAME_9.dwg","","","apply","failed","invalid revision (1-2 letters)"
"2026-12-03 21:38:06","NONAME_9.dwg","","","apply","skipped","no block TITLEBLOCK_A1 in drawing"
"2026-12-03 21:38:11","NONAME_9.dwg","Sheet1","118","apply","done","REVISION B -> D; DATE 2026-11-01 -> 2026-12-04; APPROVED (empty) -> R. Smith"
"2026-12-03 21:38:12","NONAME_9.dwg","Sheet1","118","apply","skipped","already up to date"
"2026-12-03 21:38:12","NONAME_9.dwg","Sheet1","118","dry-run","skipped","already up to date"
```

**Handing over**
- Keep `update-title-block.lsp` and `pipeline-spec.md` together in the team repo. The spec holds the smoke test: start values and expected values for the test drawing.
- Load it with `APPLOAD` (or the startup suite) and run it per drawing; save as usual. Without a log path the CSV goes next to each drawing, so all runs in a folder land in one `tb-log.csv`.
- Do one first run yourself after `APPLOAD`. I tested the same code sent as an expression, not the file loaded with `APPLOAD`, and the `TBUPDATE` prompts were not tested (no tool here answers command prompts).
- Limits: fixed block and tag names; title blocks nested in other blocks or xrefs are not reached; date check accepts e.g. 2026-02-31 (only month 1–12, day 1–31 are checked).

## Outcome
- Result: PASS. The script set REVISION D, DATE 2026-12-04, APPROVED R. Smith on the only title block, and the repeat run changed nothing.
- Checks: read-back [#19] of handle 118 on Sheet1: APPROVED `R. Smith`, DATE `2026-12-04`, REVISION `D`, TITLE `Office layout` and DRAWN `J. Doe` unchanged; 1 `TITLEBLOCK` reference [#20]; dry run [#9] and four edge-case runs [#11–#14] left the values unchanged [#10], [#15]; repeat run [#17] and dry run after [#18] returned `skipped: already up to date`; CSV log has 8 rows matching the calls; render shows the new values.
- Tool calls: 24 (#3–#26; #1–#2 are setup) (0 of them failed)
- Problems seen: none from the tools. The tested code is the file sent as a single expression, not the file loaded by `APPLOAD`, because this version has no load-LISP-file tool and `(load)` raises a trust prompt. The `TBUPDATE` interactive command was not tested (prompts cannot be answered through the tools). Zoom extents on the layout puts the title block close to the bottom edge of the render.
- Skill gaps: the skill asks for a per-file CSV log but does not say where it goes when the drawing is unsaved or the LISP's file access may be restricted (here a log path parameter was added; writing worked). It asks for "a short README" but not where for a single-file LISP hand-over (put in the file header here). It does not say to tell the user that a file tested as expressions should still get one manual `APPLOAD` run, or how to test interactive prompts of a `c:` command. The skill does not mention parameter validation rules (here revision = 1–2 letters and date = YYYY-MM-DD were inferred from the example values and confirmed only as part of the spec).

## Tool calls

Numbers match the references in the conversation. Setup calls (preparing the sample drawing) are listed in the setup script, not here.

| # | Tool | Arguments | Result |
|---|---|---|---|
| 3 | `doc__activate` | {"filename":"NONAME_9.dwg"} | ok |
| 4 | `doc__get_blocks` |  | ok |
| 5 | `cmd__run_lisp` | {"expression":"(list (getvar \"DWGNAME\") (getvar \"CTAB\") (getvar \"INSUNITS\") (layoutlist))"} | ok |
| 6 | `cmd__run_lisp` | {"expression":"(progn (setq r nil) (if (setq ss (ssget \"X\" (list (quote (0 . \"INSERT\")) (quote (2 . \"TITLEBLOCK\"))))) (progn (setq i 0 … (484 chars) | ok |
| 7 | `cmd__run_lisp` | {"expression":"(progn (setq *tb-block* \"TITLEBLOCK\") (setq *tb-map* '((\"REVISION\" . 0) (\"DATE\" . 1) (\"APPROVED\" . 2))) (defun tb:val … (4501 chars) | ok |
| 8 | `cmd__run_lisp` | {"expression":"(mapcar (quote type) (list tb-update tb:attribs tb:log tb:join c:TBUPDATE))"} | ok |
| 9 | `cmd__run_lisp` | {"expression":"(tb-update \"D\" \"2026-12-04\" \"R. Smith\" T \"./ares-prompt-to-pipeline/tb-log.csv\")"} | ok |
| 10 | `cmd__run_lisp` | {"expression":"(mapcar (quote (lambda (p) (cons (car p) (cdr (assoc 1 (entget (cdr p))))))) (tb:attribs (handent \"118\")))"} | ok |
| 11 | `cmd__run_lisp` | {"expression":"(tb-update \"D\" \"2026-13-04\" \"R. Smith\" nil \"./ares-prompt-to-pipeline/tb-log.csv\")"} | ok |
| 12 | `cmd__run_lisp` | {"expression":"(tb-update \"D\" \"2026-12-04\" \"  \" nil \"./ares-prompt-to-pipeline/tb-log.csv\")"} | ok |
| 13 | `cmd__run_lisp` | {"expression":"(tb-update \"D4\" \"2026-12-04\" \"R. Smith\" nil \"./ares-prompt-to-pipeline/tb-log.csv\")"} | ok |
| 14 | `cmd__run_lisp` | {"expression":"(progn (setq *tb-block* \"TITLEBLOCK_A1\") (setq r (tb-update \"D\" \"2026-12-04\" \"R. Smith\" nil \"./ares-prompt-to-pipeli … (195 chars) | ok |
| 15 | `cmd__run_lisp` | {"expression":"(mapcar (quote (lambda (p) (cons (car p) (cdr (assoc 1 (entget (cdr p))))))) (tb:attribs (handent \"118\")))"} | ok |
| 16 | `cmd__run_lisp` | {"expression":"(tb-update \"D\" \"2026-12-04\" \"R. Smith\" nil \"./ares-prompt-to-pipeline/tb-log.csv\")"} | ok |
| 17 | `cmd__run_lisp` | {"expression":"(tb-update \"D\" \"2026-12-04\" \"R. Smith\" nil \"./ares-prompt-to-pipeline/tb-log.csv\")"} | ok |
| 18 | `cmd__run_lisp` | {"expression":"(tb-update \"D\" \"2026-12-04\" \"R. Smith\" T \"./ares-prompt-to-pipeline/tb-log.csv\")"} | ok |
| 19 | `cmd__run_lisp` | {"expression":"(progn (setq r nil) (if (setq ss (ssget \"X\" (list (quote (0 . \"INSERT\")) (quote (2 . \"TITLEBLOCK\"))))) (progn (setq i 0 … (466 chars) | ok |
| 20 | `doc__get_blocks` |  | ok |
| 21 | `sysvar__get` | {"name":"DBMOD"} | ok |
| 22 | `sysvar__set` | {"name":"CTAB","value":"Sheet1"} | ok |
| 23 | `view__zoom` | {"mode":"extents"} | ok |
| 24 | `view__render_to_file` | {"outputPath":"./ares-prompt-to-pipeline/result.png","width":1600,"height":773} | ok |
| 25 | `sysvar__set` | {"name":"CTAB","value":"Model"} | ok |
| 26 | `sysvar__get` | {"name":"CTAB"} | ok |
