# DWG automation recipes

Real tasks, end to end: the prompt, the input, the result and how to make it repeatable.
Each recipe works with any MCP-capable assistant connected to ARES ([setup](../README.md#connect-your-assistant)). With the matching **agent skill** installed, a short request like *"update the title blocks to rev C"* is enough, because the skill brings the method.

To see a full run first (the conversation, every tool call and the result), look at the [reference runs](../examples/).

| Recipe | What it automates | Edition | Agent skill |
|---|---|---|---|
| [Floor plan from a sketch](floor-plan-from-sketch.md) | Photo or hand sketch → clean, dimensioned DWG | Commander | `ares-sketch-to-dwg` |
| [Standardise layers](standardise-layers.md) | Rename, merge and recolour layers to your CAD standard across drawings | Commander | `ares-layer-standards` |
| [Update title blocks in bulk](update-title-blocks.md) | Change revision, date or approver in every drawing of a set | Commander | `ares-title-block-batch` |
| [Extract block attributes to a table](extract-attributes.md) | Door/window schedules, equipment lists, part data → CSV/Excel | Commander | `ares-attribute-extraction` |
| [Drawing QA check](drawing-qa-check.md) | Find entities on layer 0, missing dimensions, wrong text styles and more | Commander | `ares-drawing-qa` |

**Have a workflow to share?** Open a PR using [_template.md](_template.md), or describe it in a [feature request](https://github.com/graebertgmbh/ares-mcp/issues/new/choose).
