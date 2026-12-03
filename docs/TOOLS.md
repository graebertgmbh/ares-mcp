# What agents can do in each ARES edition

_Generated from the live MCP servers (ares-mcp-server 0.1.0, 2026-12-03; ares-mcp-server 0.1.0, 2026-12-04; ares-mcp-server 0.1.0, 2026-12-04). Do not edit by hand; run `npm run gen-tools`._

## Tools

| Tool | What it does | Parameters | ARES Commander | ARES Mechanical | ARES Electrical |
|---|---|---|:-:|:-:|:-:|
| `app__get_info` | Return application version, Qt version, OS info, and loaded plugin list. | — | ✅ | ✅ | ✅ |
| `app__launch` | Confirm the application is ready and return session info. | — | ✅ | ✅ | ✅ |
| `cmd__run` | Execute a named CAD command with optional arguments. Use English command names (e.g., CIRCLE, LINE, ARC) - the server automatically handles locale-independent execution. | `args`?, `command` | ✅ | ✅ | ✅ |
| `cmd__run_lisp` | Execute a LISP expression and return the result. | `expression` | ✅ | ✅ | ✅ |
| `cmd__run_macro` | Execute a macro expression string. | `expression` | ✅ | ✅ | ✅ |
| `command__get_metadata` | Get metadata for a CAD command including description and icons. | `command` | ✅ | ✅ | ✅ |
| `command__list` | List all available CAD commands with their metadata. | — | ✅ | ✅ | ✅ |
| `doc__activate` | Switch to another open document by filename or index. | `filename`?, `index`? | ✅ | ✅ | ✅ |
| `doc__check_dimension_coverage` | Check which target entities (by layer/block pattern) have nearby dimensions. Returns coverage percentage and list of undimensioned entities. | `proximityTolerance`?, `targetBlockPatterns`?, `targetLayers`? | ✅ | ✅ | ✅ |
| `doc__create_mtext` | Create an MTEXT entity with the given text at an insertion point (default 100,100,0), height, width, and rotation. | `height`?, `point`?, `rotation`?, `text`, `width`? | ✅ | ✅ | ✅ |
| `doc__create_section` | Create a SECTIONPLANE-style cross-section of the model-space 3D solids by a cutting plane (axis through the model centre by default, or an explicit origin/normal with optional offset). Resulting section regions are placed on a section layer. | `axis`?, `layer`?, `normal`?, `offset`?, `origin`?, `space`? | ✅ | ✅ | ✅ |
| `doc__generate_base_views` | Generate a VIEWBASE-style multi-view orthographic layout of the model-space solids. Each requested direction is projected with the kernel HLR engine and laid out in aligned positions (front, top above, right beside, etc.) on its own VIEW-<dir> layer. | `gap`?, `layerPrefix`?, `space`?, `views`? | ✅ | ✅ | ✅ |
| `doc__generate_profile` | Generate a 2D hidden-line profile of solids/surfaces/bodies/regions in the target space, projected along the current view or a named orthographic/iso direction, using the kernel HLR engine. Profile curves are placed on a profile layer. | `direction`?, `layer`?, `space`? | ✅ | ✅ | ✅ |
| `doc__get_blocks` | Enumerate block definitions with reference counts. | `includeAnonymous`? | ✅ | ✅ | ✅ |
| `doc__get_current_command` | Return the active command name, quiescent state, LISP/script status. | — | ✅ | ✅ | ✅ |
| `doc__get_dimensions` | Enumerate all dimension entities with measured values, text overrides, positions, and associated geometry. | `layer`?, `maxCount`? | ✅ | ✅ | ✅ |
| `doc__get_entities` | Iterate model space entities. Returns handles, class names, layers, bounding boxes. | `filter`?, `maxCount`? | ✅ | ✅ | ✅ |
| `doc__get_layers` | Return the layer table with name, on/off, frozen, locked, and color. | — | ✅ | ✅ | ✅ |
| `doc__get_properties` | Return detailed properties of a specific entity by its handle. | `handle` | ✅ | ✅ | ✅ |
| `doc__get_selection` | Return the current selection set with entity handles and class names. | — | ✅ | ✅ | ✅ |
| `doc__get_statistics` | Return per-layer and per-class entity breakdown with extents. Richer than doc__summary. | — | ✅ | ✅ | ✅ |
| `doc__get_text_entities` | Extract all text/mtext/mleader/dimension text strings with handle, layer, position, style, and content. | `layer`?, `maxCount`? | ✅ | ✅ | ✅ |
| `doc__get_undo_stack` | Return undo availability and recent command history. | — | ✅ | ✅ | ✅ |
| `doc__get_xrefs` | List external references with path and resolve status. | — | ✅ | ✅ | ✅ |
| `doc__list_open` | List all open documents with filenames and active state. | — | ✅ | ✅ | ✅ |
| `doc__modify_entity` | Modify properties of any entity by handle. Uses the FXPROPERTIES PE system for universal support of all entity types including complex ones like hatches, dimensions, block references, mleaders, splines, etc. | `handle`, `properties` | ✅ | ✅ | ✅ |
| `doc__save_as` | Save current document to a new path. | `path` | ✅ | ✅ | ✅ |
| `doc__select_entity` | Programmatically select entities by their handles. Selected entities are highlighted in the viewport. | `append`?, `handles` | ✅ | ✅ | ✅ |
| `doc__set_text` | Set the text content of a text/mtext entity by handle. Returns the verified new value. | `handle`, `text` | ✅ | ✅ | ✅ |
| `doc__summary` | Return current document state summary. | `includeCounts`? | ✅ | ✅ | ✅ |
| `doc__validate` | Run drawing validation checks. Returns pass/fail with per-check results including severity, message, and affected entity handles. | `checks`? | ✅ | ✅ | ✅ |
| `doc__verify_saved` | Verify a saved file exists on disk with non-zero size. Optionally check entity count matches expected value. | `expectedEntityCount`?, `path`? | ✅ | ✅ | ✅ |
| `mouse__click` | Click at pixel (x,y) with configurable button (left/right/middle) and modifiers. | `button`?, `modifiers`?, `viewport`?, `widgetName`?, `x`, `y` | ✅ | ✅ | ✅ |
| `mouse__double_click` | Double-click at pixel (x,y). | `button`?, `modifiers`?, `viewport`?, `widgetName`?, `x`, `y` | ✅ | ✅ | ✅ |
| `mouse__move` | Move cursor to pixel position, optionally interpolating from a start point. | `fromX`?, `fromY`?, `steps`?, `viewport`?, `widgetName`?, `x`, `y` | ✅ | ✅ | ✅ |
| `mouse__wheel` | Scroll the mouse wheel at a pixel position. | `delta`, `modifiers`?, `viewport`?, `widgetName`?, `x`, `y` | ✅ | ✅ | ✅ |
| `qa__check_annotation_readability` | Detect overlapping annotation bounding boxes and too-small text. Returns overlap pairs and tiny-text entities with handles. | `minTextHeight`?, `overlapThreshold`? | ✅ | ✅ | ✅ |
| `screenshot__compare` | Compare two images pixel-by-pixel with tolerance. Returns similarity ratio and diff image. | `actual`, `baseline`, `threshold`?, `tolerance`? | ✅ | ✅ | ✅ |
| `session__get_state` | Return a single snapshot of the whole editing session: active document (name/path/dirty), command line (active command + quiescent), current selection, viewport state, and undo availability. Use this FIRST to orient before acting, instead of calling doc__summary + cmdline__get_state + doc__get_selection + view__get_state + doc__get_undo_stack separately. Prefer this over a screenshot for verifying that an edit took effect. | `include`? | ✅ | ✅ | ✅ |
| `sysvar__get` | Read a system variable value by name. | `name` | ✅ | ✅ | ✅ |
| `sysvar__set` | Set a system variable value. | `name`, `value` | ✅ | ✅ | ✅ |
| `ui__activate_dialog_tab` | Switch a tab inside a specific dialog, scoped by the dialog's objectName or class name. Use this instead of ui__switch_tab for dialog tabs whose QTabWidget name collides with other open widgets (e.g. "tabWidget"). | `dialog`, `index`?, `tab`?, `text`? | ✅ | ✅ | ✅ |
| `ui__activate_start_page` | Switch the active document tab to the Start Page (equivalent to clicking the Start Page tab). Fails if the Start Page feature is disabled for this session. | — | ✅ | ✅ | ✅ |
| `ui__capture_screenshot` | Capture a screenshot of the application or a specific widget. | `scope`? | ✅ | ✅ | ✅ |
| `ui__click_context_menu_item` | Trigger a context menu item by its text label. | `path` | ✅ | ✅ | ✅ |
| `ui__drag` | Drag from one point to another with configurable button and steps. | `button`?, `fromX`, `fromY`, `steps`?, `toX`, `toY`, `viewport`? | ✅ | ✅ | ✅ |
| `ui__find` | Find UI elements by objectName, accessibleName, or className. | `className`?, `objectName`?, `visibleOnly`? | ✅ | ✅ | ✅ |
| `ui__find_by_text` | Find UI elements by their visible text, label, title, or tooltip. | `maxResults`?, `query`, `visibleOnly`? | ✅ | ✅ | ✅ |
| `ui__get_combobox_items` | Read all items from a QComboBox. | `target` | ✅ | ✅ | ✅ |
| `ui__get_context_menu` | Read the currently active context menu items. | — | ✅ | ✅ | ✅ |
| `ui__get_start_page_state` | Report whether the Start Page feature is enabled, whether the Start Page widget currently exists/is visible, whether a drawing document is active, and whether the Start Page is the active state (enabled with no active document) - use this before deciding whether drawing-specific commands or palettes can be used. The Start Page tab is a custom QTabBar, not a QTabWidget, so it is not visible via ui__get_tabs. | — | ✅ | ✅ | ✅ |
| `ui__get_tabs` | Read all tabs from a QTabWidget. | `target` | ✅ | ✅ | ✅ |
| `ui__get_tree` | Return the widget tree starting from all top-level windows. | `depth`?, `visibleOnly`? | ✅ | ✅ | ✅ |
| `ui__get_widget_properties` | Generic property inspector for any widget (button, combobox, lineedit, tab). | `target` | ✅ | ✅ | ✅ |
| `ui__invoke` | Invoke a button click or action trigger by objectName. No coordinates needed. | `target` | ✅ | ✅ | ✅ |
| `ui__press_shortcut` | Synthesize a key press with optional modifiers. | `keys`, `modifiers`? | ✅ | ✅ | ✅ |
| `ui__select_combobox_item` | Select item in a QComboBox by index or text. | `index`?, `target`, `text`? | ✅ | ✅ | ✅ |
| `ui__select_start_page_files_view` | Switch which file list is shown on the Start Page's Home tab: Recent Files, Favorite Files, or Sample Files. Fails if the Start Page is disabled, not currently shown, or the requested view name is not recognized. | `view` | ✅ | ✅ | ✅ |
| `ui__set_text` | Set the text value of a QLineEdit, QTextEdit, QPlainTextEdit, or QComboBox. | `target`, `value` | ✅ | ✅ | ✅ |
| `ui__switch_start_page_tab` | Switch between the Start Page's Home, My Setup, and Learn tabs. Fails if the Start Page is disabled, not currently shown, or the requested tab is not available (e.g. Learn can be hidden by configuration). | `tab` | ✅ | ✅ | ✅ |
| `ui__switch_tab` | Switch to a tab in a QTabWidget by index or text. | `index`?, `target`, `text`? | ✅ | ✅ | ✅ |
| `ui__wait_for_widget` | Wait for a widget to appear and be visible/enabled. | `target`, `timeoutMs`?, `waitForEnabled`?, `waitForVisible`? | ✅ | ✅ | ✅ |
| `view__get_cursor_position` | Return the current cursor position in world coordinates from the InputPointManager. | — | ✅ | ✅ | ✅ |
| `view__get_extents` | Return the drawing extents bounding box (min/max points). | — | ✅ | ✅ | ✅ |
| `view__get_snap_settings` | Return snap, grid, ortho, and osnap mode settings. | — | ✅ | ✅ | ✅ |
| `view__get_state` | Return the current active viewport's graphics state (center, zoom, direction). | — | ✅ | ✅ | ✅ |
| `view__get_viewports` | List all viewports with geometry and active state. | — | ✅ | ✅ | ✅ |
| `view__render_to_file` | Render the current viewport to a high-res PNG file for QA review. Better than screen capture for annotation readability checks. | `format`?, `height`?, `outputPath`?, `width`? | ✅ | ✅ | ✅ |
| `view__zoom` | Execute a ZOOM command with the specified mode. | `mode`? | ✅ | ✅ | ✅ |

**ARES Mechanical** has the same tools as ARES Commander.

**ARES Electrical** has the same tools as ARES Commander.
