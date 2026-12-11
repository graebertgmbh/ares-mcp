---
name: ares-prompt-to-pipeline
description: Use after a DWG job in ARES has worked interactively via MCP and the user wants it repeatable or at scale. Turns the successful run into a documented, parameterised script (MCP client script, LISP or the ARES API), with a test on sample drawings.
---

# From prompt to pipeline

MCP is ideal for exploring a job with an agent. Production needs the same result every time. This skill turns a run that worked into a script.

Pick the kind of script with the user:

| Option | Good for | Limits |
|---|---|---|
| **MCP client script** calling the same tools as the interactive run | Reusing the exact steps that worked; any language with an MCP client | ARES must be running with the MCP server on; opening drawings and saving need the user (consent) |
| **LISP file** run inside ARES | Drawing edits on the open drawing, fast and self-contained | Run by an agent, LISP may be restricted (no opening, saving, plotting or file access without the user's consent, depending on the client's trust settings). The user runs it per open drawing |
| **ARES API / SDK** (e.g. a plugin) | Fully unattended batch runs over folders | Ask the user which API they use and for its documentation; don't guess its calls |

## 1. Capture the run
If the run kept a spec (e.g. from **ares-sketch-to-dwg**) and a stage log (see **ares-dwg-automation**), start from those: they already list the inputs, the steps and the checks. Otherwise, from the conversation, write down:
- **Inputs**: files, folders, standards and parameters (e.g. revision, date).
- **Decisions** the user made along the way, such as the layer mapping and skip rules. These become code, not prompts.
- **Steps**, in order, with the ARES operations each one used.
- **Checks** that proved success (counts, read-backs).

Confirm this spec with the user before writing code.

## 2. Write the script
- Use the option and language agreed above. Keep it to one script plus a config file (YAML or JSON) for the parameters. A LISP script that edits the open drawing can take the parameters as function arguments instead.
- Make it **safe by default**: if it saves, write to an output folder and never overwrite originals; offer a dry run that only reports what would change. A script that only edits the open drawing leaves saving to the user.
- Port the checks from step 1 as assertions, and write a per-file log (CSV) with done / skipped / failed and the reason.
- Keep it idempotent where possible: running it twice must not double-apply changes.
- Check the starting state before changing anything (the right drawing, units, the expected layers or blocks), and stop with a clear message if it doesn't match. Replaying steps into the wrong drawing is the most common pipeline failure.
- Restore every system variable the script changes, also when it fails.
- Validate every parameter (e.g. a date format, a revision pattern) and confirm the rules as part of the spec. Make the log path a parameter, because an unsaved drawing has no folder to write next to.

## 3. Test
- Load a generated LISP file with the tools' load-LISP-file function if there is one, rather than LISP `(load)`, which can ask whether to trust the file's folder. Without one, run the file's code as LISP expressions, or have the user load it once with `APPLOAD`. If you tested it as expressions, tell the user, and ask them to run the file once through `APPLOAD` before relying on it.
- LISP sent by an agent can run restricted: defining a command (`c:` function) and file access (opening, finding or listing files, so also the CSV log) are refused. If so, test the functions that don't need them first, then ask for full access for the load and the logged runs; the user confirms it in the program. Say which runs had full access.
- Run it on 2–3 sample drawings, including one edge case (a missing block, an odd layer). Compare with the interactive result. If only one drawing is open, test the edge cases by input instead (a block name that doesn't exist, an invalid value) and check that they change nothing.
- Run it twice with the same values to prove it is idempotent.
- Keep one sample input with its expected result (counts, areas, a CSV) next to the script as a smoke test, so anyone can check the pipeline still works after an ARES update.
- Show the log and the diffs, and fix any mismatch before handing over.

## 4. Hand over
Include a short README (for a single LISP file, its comment header) covering what the script does, its parameters, how to run it (including the dry run), and its known limits. Suggest where to keep it (the team repo) and how to schedule it if needed.
