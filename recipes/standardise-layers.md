# Standardise layers across DWG files to your CAD standard

**Edition:** ARES Commander · **Skill:** [`ares-layer-standards`](../plugins/ares/skills/ares-layer-standards/SKILL.md)

Drawings from partners and older projects use inconsistent layer names, colours and linetypes.

## Prompt
> Here is our layer standard (attached table: name, colour, linetype, lineweight). For the open drawing, map every existing layer to the standard, show me the mapping first, then apply it: rename or merge layers, move the entities and fix the properties. Don't delete anything. Report the layers you couldn't map.

## Make it repeatable
- **As a prompt:** keep the wording and swap the project-specific values.
- **As a pipeline:** ask the agent to turn the successful run into a script against the ARES API (skill [`ares-prompt-to-pipeline`](../plugins/ares/skills/ares-prompt-to-pipeline/SKILL.md)).
