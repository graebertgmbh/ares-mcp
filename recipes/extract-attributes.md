# Extract DWG block attributes to a table (schedules, BOMs, equipment lists)

**Edition:** ARES Commander · **Skill:** [`ares-attribute-extraction`](../plugins/ares/skills/ares-attribute-extraction/SKILL.md)

Door schedules, equipment lists and part data sit in block attributes and have to be copied into spreadsheets by hand.

## Prompt
> Find all blocks whose name starts with DOOR in this drawing and give me a table with tag, width, height, fire rating and the layer they're on, sorted by tag. Flag duplicates and blocks with empty attributes.

## Make it repeatable
- **As a prompt:** keep the wording and swap the project-specific values.
- **As a pipeline:** ask the agent to turn the successful run into a script against the ARES API (skill [`ares-prompt-to-pipeline`](../plugins/ares/skills/ares-prompt-to-pipeline/SKILL.md)).
