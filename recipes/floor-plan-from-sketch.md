# Turn a hand sketch or photo into a dimensioned DWG floor plan

**Edition:** ARES Commander · **Skill:** [`ares-sketch-to-dwg`](../plugins/ares/skills/ares-sketch-to-dwg/SKILL.md)

Early design sketches and site photos have to be redrawn in CAD by hand. The agent reads the image and builds clean, layered geometry.

## Prompt
> Here is a photo of a hand-drawn floor plan (attached). Recreate it as a DWG in mm at 1:50: walls on layer Walls (24 cm exterior, 11.5 cm interior), doors and windows on their own layers, overall dimensions on layer Dims. Treat the written dimensions as authoritative. List anything you had to guess.

## Make it repeatable
- **As a prompt:** keep the wording and swap the project-specific values.
- **As a pipeline:** ask the agent to turn the successful run into a script against the ARES API (skill [`ares-prompt-to-pipeline`](../plugins/ares/skills/ares-prompt-to-pipeline/SKILL.md)).
