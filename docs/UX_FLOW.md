# UX Flow

Designed for **desktop or large-screen tablet use** — not mobile. Assumes a minimum viewport around 1280px wide, a precise pointer (mouse, trackpad, or stylus/touch on a large screen), and enough room for persistent multi-panel layouts. No phone-sized breakpoints, no mobile drill-down navigation, no thumb-zone design constraints. Keyboard shortcuts are worth designing for as a power-user layer, since this isn't a touch-only context.

## Screens

1. **Report Library** — home screen, list of saved reports.
2. **Report Setup** — map + army list configuration for a report.
3. **Battle Workspace** — the core screen, with **Edit mode** and **Replay mode** (see [FEATURES.md](FEATURES.md#6-interactive-replay--viewer)).

Report Setup isn't a one-time gate — it stays reachable from the Battle Workspace (e.g. an "Edit Army List" action in the roster sidebar), since real games often need a late addition or a footprint correction mid-session, not just a single setup pass.

## 1. Report Library

- Grid or list of saved reports (from IndexedDB): title, game system, last-modified, snapshot count. Thumbnail preview is a nice-to-have, not needed for MVP.
- Per-report actions: Open, Duplicate, Export (download as file), Delete (confirm dialog — this is a destructive action on local-only data with no cloud backup yet).
- "Import Report" — pick a previously exported file, load it into IndexedDB, open it.
- "New Report" — primary action, opens Report Setup.

## 2. Report Setup

A single page with expandable/collapsible sections, not a forced linear wizard — desktop has the room for it, and users may want to jump back to an earlier section (e.g. re-upload the map after already entering army lists) without a "back" button getting in the way.

### Details
Title, game system (dropdown — locked to Warhammer 40k for MVP), mission name (optional).

### Battlefield Map
Toggle between **Upload Image** and **Parametric**.

- **Upload:** drag-and-drop or file picker, then a calibration step to establish real-world scale — the user draws a line across a known distance on the image (e.g. along a table edge) and types its real length. This is the same pattern tools like Roll20/Foundry VTT use for grid calibration, and it's the only reliable way to get real-world scale out of an arbitrary photo. A "skip calibration" option stays available for users who don't care about exact measurements — it disables precise readings from the measuring tool rather than blocking setup.
- **Parametric:** width/height inputs with a unit toggle (inches/cm), optional grid overlay, live preview of the resulting blank board.

### Army Lists
One "side" per player/faction — 2 by default, "+ Add Side" for more (the data model doesn't hardcode player count, so this costs little to keep flexible even though 1v1 covers most real games).

Per side:
- Side label + color picker.
- Import method: paste text, or upload a `.rosz`/`.ros` file.
- A parsed results table: **Name | Quantity | Footprint | remove**. Footprint is an editable shape dropdown (circle/oval/rect) plus size fields, with a quick-pick chip row for common values (25mm / 32mm / 40mm / 50mm / 60mm circle, Oval, Vehicle/Rectangle) so the common case is one click, not a typed number. Rows can also be added manually for anything the parser missed.
- "Confirm & Generate Tokens" per side — locks in squads and generates default-formation token groups, held in a staging tray (not yet placed on the map) until the user drags them out in the Battle Workspace.

Bottom of page: **Start Battle**, enabled once the map is configured and at least one side has ≥1 confirmed unit. Opens the Battle Workspace.

## 3. Battle Workspace

Persistent multi-panel layout:

- **Top bar:** report title (inline-editable), Edit/Replay mode toggle, autosave indicator, Export button, "Back to Library."
- **Left sidebar:** squad roster grouped by side/color. Each row shows label + models remaining; click to select and pan the canvas to it; drag a staged (unplaced) squad from here onto the canvas to place it.
- **Center:** the canvas — map, tokens, attack lines. The main interaction surface.
- **Right sidebar (contextual):**
  - Nothing selected → tool palette: Select/Move, Draw Attack Line, Measure, Snap-to-Grid toggle.
  - Squad selected → inspector: label, color, models remaining/wounds, "Edit Formation" button.
  - Attack line selected → inspector: weapon, damage, models killed, notes (all editable).
- **Bottom:** snapshot timeline — a horizontal strip of snapshot chips (label + order), current one highlighted. "+" duplicates the current snapshot forward as a new one; drag to reorder; right-click to rename/delete.

### Edit mode

- Default tool is Select/Move: dragging a squad moves the whole group. Double-click a squad (or use the inspector's "Edit Formation" button) to enter per-model dragging — see [ARCHITECTURE.md](ARCHITECTURE.md#squad--individual-model-editing) for the underlying mechanics. Escape or clicking empty canvas exits formation-editing and returns to whole-group drag; the formation stays wherever it was left.
- Draw Attack Line tool: click a source token, then a target token — the right sidebar opens a blank attack form (weapon, damage, models killed, notes). Saving adds the line to the current snapshot. The tool stays active afterward so multiple attacks can be logged in a row without reselecting it — matches how a real turn actually plays out (several units shoot in sequence).
- Measure tool: click-drag between two points, live distance readout in the map's real-world units. Stays active across repeated measurements rather than deactivating after one use, for the same reason as the attack tool — players re-measure constantly during a turn.
- Keyboard: Delete/Backspace removes the selected token or attack line (confirm before removing a placed squad); Escape deselects or exits formation-edit mode; arrow keys nudge the selected token by a small increment for fine positioning.

### Replay mode

- Editing tools and the roster sidebar hide; the canvas gets the freed-up space. Read-only: clicking a token or attack line shows its info in a read-only panel, nothing is draggable.
- Playback controls replace the editing toolset: Previous/Next snapshot, a label + position readout ("Turn 2 — Shooting Phase, 3 of 12"), and "Exit Replay" back to Edit mode. Autoplay (play/pause, speed control) is [P2] per [FEATURES.md](FEATURES.md#6-interactive-replay--viewer) — step-through is the [P1] baseline.

## Open UX questions

- **Calibration-line scale entry** for uploaded images is the recommended approach above, but it's an extra step worth validating once there's something to click through — if it turns out to be more friction than it's worth, the "skip calibration" fallback could become the default instead.
- **Replay mode as a toggle on the same workspace**, rather than a separate route/screen, avoids duplicating canvas-rendering logic between "editing" and "viewing" states. If this turns out to be awkward in implementation, the fallback is dropping the dedicated mode entirely and treating timeline-scrubbing during Edit mode as the replay experience — simpler, at the cost of not having a clean, tool-free view for showing someone else the battle afterward.
