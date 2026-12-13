---
name: ares-layer-standards
description: Use when the user wants DWG layers cleaned up or brought in line with a CAD/layer standard in ARES. That covers renaming, merging, recolouring and setting linetypes and lineweights, and checking drawings from partners against company standards.
---

# Bring layers in line with a standard

Follow **ares-dwg-automation** for orientation, safety and batch rules.

## 1. Get the standard
- Use the standard the user provides (table, CSV, DWT or a reference drawing). If there is none, offer the example in `templates/layer-standard-example.md` as a starting point. Say that it is only an example.
- Load it into a table: name, colour, linetype, lineweight, plot yes/no, description.

## 2. Inventory the drawing
- List all layers with their current properties, and the entity count per layer from the drawing statistics. Layers that don't appear in the statistics have 0 entities; include them.
- Treat layer `0`, `Defpoints` and xref-dependent layers (`xref|layer`) as special: never rename or merge them. Report them separately.

## 3. Propose a mapping. Don't apply it yet.
- Map every existing layer → a target layer, with a confidence level: **exact** (same name), **likely** (e.g. `A-WALL`/`WALLS`/`Wände` → `Walls`) or **unsure**.
- Check that each layer's content fits its target, not just its name (e.g. a layer called `dim` that holds plain lines, not dimensions). Flag mismatches in the mapping.
- Show the mapping as a table with entity counts. Flag the layers you couldn't map.
- Ask for approval or corrections. **Don't apply anything before this.**

## 4. Apply
1. **Rename first.** If the target layer doesn't exist yet and only one source layer maps to it, rename the source layer with the rename command (see the dialect notes in **ares-dwg-automation**; never `entmod` on group code 2). This is the usual case. Don't create a new layer and move the entities there instead: the emptied source layer stays behind, and you may not delete it without confirmation. Only when several source layers map to one target, or the target already exists, create the missing target layers with the standard's properties and merge.
2. Merge: move entities from source to target layers. Check after the first few that the layer really changed. If the generic property-change tool refuses the layer, change it with a short LISP routine (`entmod` on group code 8) and verify again. This includes entities inside block definitions only if the user agrees, because it affects every block instance.
3. Set each target layer's colour, linetype and lineweight. To load a missing linetype, set it on the layer (the layer command loads it from the standard linetype file). If you must load it yourself, follow the file-prompt rule in **ares-dwg-automation**.
4. Set the description and plot flag where the standard has them. If the layer command has no option for one, use another available way and read it back; if there is none, report it as not applied.
5. Set entity colour, linetype and lineweight to ByLayer where the standard requires it, but only if the user asked for that.
6. Delete the now-empty source layers only after confirmation.

## 5. Verify and report
- Check that the total entity count before equals the count after.
- Read back colour, linetype and lineweight of every target layer. Lineweights may come back in hundredths of a millimetre (50 = 0.50 mm; negative values mean ByLayer, ByBlock or Default); convert before you compare with the standard. If the plot flag or description can't be read back, say they were set but not verified.
- Check that every remaining layer exists in the standard, or is in the agreed exception list. List layers from the layer table (the layer tool or `tblnext`) rather than looking each one up by name.
- Report a before/after table and the exceptions. For several drawings, follow the batch pattern in **ares-dwg-automation**.
