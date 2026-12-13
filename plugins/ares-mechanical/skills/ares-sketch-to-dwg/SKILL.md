---
name: ares-sketch-to-dwg
description: Use when the user wants a photo, scan, PDF or hand sketch turned into a clean, editable DWG in ARES (floor plans, part outlines, site sketches, redlines). Covers reading dimensions from images, choosing what is authoritative, layering and reporting guesses.
---

# Sketch, photo or PDF → editable DWG

Follow **ares-dwg-automation** for orientation, safety and verification. This skill adds the image-to-geometry method.

## 1. Read the source before drawing
- List what you can read: written dimensions, grid lines, scale bars, labels, symbols. Quote them back to the user in a short table.
- Classify every measurement as **written** (authoritative), **derived** (from other dimensions) or **estimated** (from proportions). Never present an estimate as exact.
- Printed values beat measured ones. Measure from the image only where nothing is written, and mark those values as estimated.
- For a **vector PDF** (exported from CAD, not scanned), read the geometry and text from the PDF itself rather than the pixels: it is exact. Import it into a scratch drawing if the tools allow it, or ask the user to.
- If the scale or units are unclear, ask. One question beats a redraw.

## 2. Write the spec, then draw from it
Turn the table into a short structured spec (JSON or a table) before drawing anything: units, origin, outline, thicknesses, openings with their reference edges, which dimensions to place, and the checks that prove the result (closure, areas, counts). See `example-floor-plan.json` for the shape.
- Show the spec to the user and get a yes. Changing a number in the spec is cheap; changing drawn geometry is not.
- Draw from the spec, not from your memory of the image, and keep it: it makes the drawing reproducible and is the input for **ares-prompt-to-pipeline**.
- Include at least one **expected result** you can check at the end, e.g. the wall area or the inner clear size. A domain check catches errors a count can't.

## 3. Set up the drawing
- Confirm units (mm or inch) and the target scale (e.g. 1:50). Use a new or empty drawing unless the user says otherwise.
- Create the layers first, e.g. `Walls`, `Openings`, `Furniture`, `Dims`, `Text`, `Grid`, or the user's standard (see **ares-layer-standards**).
- Choose an origin that makes sense, e.g. the lower-left outside corner at 0,0.
- Set the dimension scale to the plot scale before dimensioning (e.g. `DIMSCALE` 50 for 1:50). Otherwise dimension text is plotted-size (2.5 mm) in a full-size model and unreadable.

## 4. Draw in a fixed order
1. Grid or main reference lines.
2. Primary outline (outer walls or part contour), using written dimensions. A wall with its openings cut out can be one closed outline, so the wall area reads straight from the drawing.
3. Internal structure (inner walls, holes, features).
4. Openings and features (doors, windows, slots), placed from their reference edges. Door hinge side and swing are estimates unless the source shows them; list them.
5. Dimensions: overall dimensions first, then chains. Dimension what the source dimensioned. Turn running object snaps off (`OSMODE` 0) before placing dimensions from typed coordinates, and restore them afterwards.
6. Text and labels from the source. Give multiline text an explicit width that fits the label, or it wraps after every word, and set the justification (e.g. middle centre for a room label placed at the room centre). Changing the justification after creation keeps the text where it is and moves the insertion point, so set the position again and read it back.

Dimensions placed from picked coordinates are not associative. Say so if the user expects them to follow later edits.

After each step, query the drawing and check closure (outlines must close) and the key lengths against the spec. At the end, check the spec's expected results and render the view to look at it.

## 5. Handle conflicts
- If written dimensions don't add up (e.g. the chain ≠ the overall), stop and show the discrepancy. Don't silently distribute the error.
- Hand-drawn angles that are close to 90° or 45° are almost always meant to be exact. Draw them exact and say so.
- If the request names things the source doesn't show (e.g. interior walls or windows), don't invent them. Create the layers if asked, leave them empty, and say so in the report.

## 6. Report
- Summarise what was drawn, per layer.
- Give the list of **estimated** values for the user to confirm, and the expected results from the spec with the measured values.
- Suggest the next step: "add furniture", "dimension the inner walls", or save as a template.
