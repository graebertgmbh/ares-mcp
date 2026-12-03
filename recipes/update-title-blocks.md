# Batch update title blocks in DWG drawing sets

**Edition:** ARES Commander · **Skill:** [`ares-title-block-batch`](../plugins/ares/skills/ares-title-block-batch/SKILL.md)

Revisions, dates and approvers have to be changed in every sheet of a drawing set, a tedious and error-prone job.

## Prompt
> In every drawing in the project folder, update the title block attributes: REVISION to C, DATE to today, APPROVED to R. Smith. Do the first drawing, show me the result, then continue with the rest and give me a table of files processed.

## Make it repeatable
- **As a prompt:** keep the wording and swap the project-specific values.
- **As a pipeline:** ask the agent to turn the successful run into a script against the ARES API (skill [`ares-prompt-to-pipeline`](../plugins/ares/skills/ares-prompt-to-pipeline/SKILL.md)).
