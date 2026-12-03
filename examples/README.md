# Reference runs

One recorded run per skill against ARES Commander 2027 SP2.1 (69 tools): the user's prompt, the assistant's conversation, every MCP tool call it made, the checks that prove the result, and a render of the drawing. Use them to see what a skill does before you try it, and as a baseline when you change a skill.

The runs used only the public tools listed in [docs/TOOLS.md](../docs/TOOLS.md). Sample drawings are built with the scripts in [setup/](setup/) (load `common.lsp`, then the scenario script); sample inputs are in [recipes/inputs/](../recipes/inputs/).

For longer projects (image to 3D, floor plans with dynamic blocks, quantity takeoff and more), watch [AI for CAD: 7 DWG Projects](https://www.youtube.com/watch?v=5B99TQsEWzI) and see [graebert.com/ai-cad](https://www.graebert.com/ai-cad).

| Skill | Task | Result |
|---|---|---|
| [ares-dwg-automation](ares-dwg-automation/) | Steel base plate 400 × 250 with four holes, centre marks and dimensions for a 1:5 plot | PASS (sizes, layers and 1:5 annotation scale read back; changed system variables restored) |
| [ares-sketch-to-dwg](ares-sketch-to-dwg/) | Hand-sketched office (6.00 × 4.00 m, 24 cm walls, centred 0.90 door) → dimensioned DWG at 1:50, spec first | PASS (wall area 4,353,600 mm² as specified) |
| [ares-layer-standards](ares-layer-standards/) | Map 8 ad-hoc layers to a 7-layer CSV standard, mapping approved first, nothing deleted | PASS (7 layers mapped and fixed, nothing deleted; 1 layer left unmapped and reported) |
| [ares-title-block-batch](ares-title-block-batch/) | Update REVISION, DATE and APPROVED in a paper space title block, and plan the folder batch | PASS (3 tags changed in place, 2 untouched tags verified) |
| [ares-attribute-extraction](ares-attribute-extraction/) | DOOR* blocks → CSV with tag, size, fire rating and layer; duplicates, empty and placeholder values flagged | PASS (6 of 6 references; drawing unchanged) |
| [ares-drawing-qa](ares-drawing-qa/) | Pre-issue check against a layer and text standard: findings table first, then only the approved fixes | PASS (findings table first; 3 approved layer fixes applied and re-checked, layer 0 empty afterwards) |
| [ares-prompt-to-pipeline](ares-prompt-to-pipeline/) | Turn the title-block update into a parameterised LISP script with dry run, skip rules and a CSV log, then test it | PASS (applied once, repeat run unchanged, dry run and bad-input paths left the drawing untouched) |
<!-- rows are added per run -->

## Reproduce a run
1. Start ARES with a drawing open, then `MCPSTART`.
2. Load the setup script for the scenario, if any: `common.lsp`, then `<scenario>.lsp` (APPLOAD, or `(load …)` from a trusted folder).
3. Give your assistant the prompt from the example, with the skills installed.
