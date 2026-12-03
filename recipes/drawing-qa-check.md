# Automated DWG quality check against CAD standards

**Edition:** ARES Commander · **Skill:** [`ares-drawing-qa`](../plugins/ares/skills/ares-drawing-qa/SKILL.md)

Drawings are checked manually before issue, and the same mistakes slip through again and again.

## Prompt
> Check this drawing before issue: entities on layer 0, text not using our standard styles, dimensions not on layer Dims, overridden dimension values, unused blocks and layers, and objects far from the origin. Give me a findings table with counts and fix only what I approve.

## Make it repeatable
- **As a prompt:** keep the wording and swap the project-specific values.
- **As a pipeline:** ask the agent to turn the successful run into a script against the ARES API (skill [`ares-prompt-to-pipeline`](../plugins/ares/skills/ares-prompt-to-pipeline/SKILL.md)).
