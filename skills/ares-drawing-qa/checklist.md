# Default drawing QA checks

Adapt these to the user's CAD standard before running them.

| # | Check | Why it matters |
|---|---|---|
| 1 | Entities on layer `0` (outside block definitions) | Breaks layer-based control and plotting |
| 2 | Layers not in the agreed standard | Inconsistent deliverables |
| 3 | Text not using the agreed text styles or fonts | Font substitution, inconsistent look |
| 4 | Dimensions not on the dimension layer or style | Plot and visibility issues |
| 5 | Dimensions with overridden text (value ≠ measured) | Hidden errors in issued drawings |
| 6 | Zero-length lines, duplicate or overlapping entities | Bloat, wrong counts, CAM/CNC issues |
| 7 | Objects far from the origin or outside the drawing extents | Zoom and precision problems |
| 8 | Unused blocks, layers, styles (purgeable) | File size, clutter |
| 9 | Missing or unresolved xrefs and images | Broken deliverables |
| 10 | Title block attributes empty (REV, DATE, DRAWN…) | Incomplete issue |
| 11 | Colour/linetype/lineweight not ByLayer (if the standard requires it) | Inconsistent plots |
| 12 | Open polylines where closed ones are expected (hatch boundaries, outlines) | Hatch and area errors |
| 13 | Near-miss ends: lines or polylines that end just short of (or just past) another object, e.g. a gap under 1 drawing unit | Outlines that look closed but aren't; failed hatches and areas |
| 14 | Overlapping annotation: text, dimensions or leaders that overlap each other or cross geometry | Unreadable plots |
| 15 | Visual review: render each layout (or the model view) and look at it | Catches what no rule describes: a missing wall, a flipped door, text off the sheet |

## How to run them reliably

- **1:** count entities on layer `0` yourself. A built-in drawing validation may only warn above a threshold (e.g. most entities on layer 0), so a "pass" there is not enough.
- **3:** text queries may not report the style of every text type (e.g. multiline text or dimension text). Read the properties of the entity when the style is missing, and say which entities you couldn't check.
- **5:** compare each dimension's text override with its measured value; an empty override means the measured value is shown.
- **6:** zero-length geometry can be checked directly. Duplicates and overlaps need a comparison of geometry (same type, layer and coordinates), and also across types: a line lying on a polyline edge is a duplicate too. Report that check as "not run" if you can't do it reliably.
- **7:** compare the drawing extents with the expected sheet or site size.
- **8:** report only what you can prove unused, e.g. blocks with zero references. A layer is unused only if no entity uses it in model space, in any layout or inside a block definition. Don't claim a full purge check.
- **13:** compare the end points of lines and polylines on the same layer with nearby geometry, using a tolerance agreed with the user (e.g. 1 mm in a mm drawing). Report the gap size; a gap can be intentional.
- **14:** compare the extents of text and dimension text. If the drawing tools offer an annotation or readability check, use it, but check its result against the plot scale: a check that ignores the dimension scale reports false overlaps. Also check text and dimension text height on paper (height × dimension scale ÷ plot scale): text that is too small for the plot scale is a finding even when no tool flags it. If the drawing has no layout or plot scale yet, ask for the intended plot scale, or state the one you assumed.
- **15:** render with the tools' render or preview function if there is one, and describe what you see. If objects far from the origin make the extents useless, render a window around the main area. If you can't render, report the check as "not run".

Report every check you couldn't run, and why. Don't mark it as passed.
