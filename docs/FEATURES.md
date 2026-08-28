# Features

Tagged by phase: **[P1]** MVP, **[P2]** next (multi-system + structured import), **[P3]** backend/cloud. See [ROADMAP.md](ROADMAP.md) for the phase plan and [ARCHITECTURE.md](ARCHITECTURE.md) for how these are implemented.

## 1. Battlefield Map Creation

- **[P1]** Upload an image to use as the map background (e.g. a photo of the physical table).
- **[P1]** Generate a map parametrically: input width/height and a unit of measurement (inches/cm), get a blank board of the correct aspect ratio.
- **[P1]** Optional grid overlay on parametric (and uploaded) maps, for visual distance reference.
- **[P1]** Store a map's real-world scale (so token sizes and the measuring tool are physically accurate relative to the board).
- **[P2]** Preset board sizes per game system (e.g. standard 40k 44"×60", Kill Team 22"×30") — see [GAME_DATA.md](GAME_DATA.md).

## 2. Army List Import & Unit Tokens

- **[P1]** Paste a plain-text army list; best-effort parse to extract unit names and model counts.
- **[P1]** User specifies footprint (shape: circle/oval/rect + dimensions) for every unit — no auto-lookup or auto-detection from any source, including structured imports. Sensible default shape offered to start from (see [ARCHITECTURE.md](ARCHITECTURE.md#army-list-parsing-strategy) for why this stays manual by design).
- **[P1]** Manual entry/correction UI — every parsed unit can be renamed, re-typed, or added by hand, since plain-text parsing won't be perfect across list formats.
- **[P1]** Per-unit color coding (by faction/player/side).
- **[P2]** Structured import from BattleScribe (`.ros`/`.rosz`) export files — accurate name/quantity/points without manual correction (falls back to [P1] manual flow for anything the parser doesn't recognize); footprint is still always set by the user. See [ARCHITECTURE.md](ARCHITECTURE.md#battlescribe-rosz--ros-p2).
- **[P2]** Broaden the plain-text parser's test coverage to New Recruit's export conventions. New Recruit's own exports are text-based, not a distinct structured format, so this is parser test coverage, not a separate importer (re-scoped from an earlier draft — see [ARCHITECTURE.md](ARCHITECTURE.md#new-recruit--re-scoped-not-a-separate-structured-import)).

## 3. Battlefield Canvas / Positioning

- **[P1]** Drag and drop tokens onto the map.
- **[P1]** Rotate tokens as a first-class part of positioning a unit — facing is a real gameplay concept in many wargames (arcs of fire, charge/flank rules in some systems), not just a cosmetic detail for oddly-shaped bases.
- **[P1]** Every token renders a facing indicator (a small triangular wedge on the base's rim, pointing in the facing direction), regardless of footprint shape. This matters most for round bases — most 40k/Kill Team infantry — where the shape itself is rotationally symmetric and gives no visual cue; without an explicit indicator, a token's rotation would be stored correctly but invisible in any snapshot or replay. Oval/rect footprints (vehicles, bikes) already show orientation via their shape, but get the same indicator for consistency. See [ARCHITECTURE.md](ARCHITECTURE.md#facing-indicator-rendering).
- **[P1]** Optional snap-to-grid when placing/moving tokens.
- **[P1]** Squads move as a single unit by default — dragging a squad moves all its models together as a rigid group.
- **[P1]** Auto-arranged default formation (tidy ranks) generated for a squad's models when its tokens are first created.
- **[P1]** "Edit formation" mode per squad: individual models become independently draggable/rotatable, so a squad can be reshaped when tactically relevant (e.g. spreading out into a line to screen/wall an area). Dragging the squad afterward still moves the reshaped formation as one rigid body. See [ARCHITECTURE.md](ARCHITECTURE.md#squad--individual-model-editing).
- **[P1]** Select a subset of models within a squad (not the whole squad) to reposition just those, without leaving formation-edit mode.
- **[P1]** Token label showing unit name and current model count / wounds remaining.
- **[P1]** Measuring tool: distance between two points/tokens, displayed in the map's real-world units.
- **[P2]** Terrain-aware placement helpers (e.g. line-of-sight sketching) — tentative, revisit after MVP feedback.

## 4. Snapshots / Turn Timeline

- **[P1]** Capture the current board state as a named snapshot (label + optional timestamp/turn/phase).
- **[P1]** Duplicate the previous snapshot as the starting point for a new one (so only the deltas for a turn need to be redone).
- **[P1]** Timeline list of all snapshots in a report, reorderable, editable, deletable.
- **[P2]** Snapshot thumbnails in the timeline for quick visual scanning.

## 5. Combat Annotation

- **[P1]** Draw a line/arrow on a snapshot from an attacking token to a target token.
- **[P1]** Attach data to each attack line: weapon/attack name, damage dealt, models killed, free-text result notes.
- **[P1]** Multiple attack lines per snapshot, visually distinguishable (e.g. by color or by resolved/unresolved state).
- **[P2]** Attack line style presets by outcome (e.g. red = unit destroyed, yellow = damaged, grey = no effect).

## 6. Interactive Replay / Viewer

- **[P1]** Step forward/backward through a report's snapshots, viewing token positions and attack lines at each step.
- **[P1]** Save a report locally (browser storage) and export/import it as a portable file.
- **[P2]** Export a snapshot or whole report as a static image/PDF.
- **[P2]** Autoplay through the timeline with adjustable speed.
- **[P3]** Read-only shareable replay link (requires backend).
- **[P3]** Cloud save/sync of reports to a user account.
- **[P3]** Multiple viewers on a shared/collaborative report.

## 7. Multi-Game-System Support

- **[P1]** Warhammer 40k only; data model still generalized internally (see [ARCHITECTURE.md](ARCHITECTURE.md#data-model)) so later systems are additive, not a rewrite.
- **[P2]** Kill Team game profile (board size preset, skirmish-scale unit counts; footprint stays user-specified same as 40k).
- **[P2]** Legions Imperialis game profile — needs its own research spike, since it represents forces as multi-model formations at epic (6mm) scale rather than 40k's per-model/per-squad tokens. See [GAME_DATA.md](GAME_DATA.md#legions-imperialis-phase-2--open-questions).

## 8. Ideas from prior art (not committed)

Surfaced from looking at [Battle Chronicler](SCOPE.md#prior-art) as prior art. Neither is scheduled to a phase — they're recorded here so they aren't lost, not because they're decided.

- **Auto-rendered movement arrows.** Battle Chronicler draws a movement arrow automatically whenever a unit moves, distinct from this app's manually-drawn attack lines. Notably cheap here if it's ever built: since a `Squad`'s `groupPosition` is already stored per `Snapshot` (see [ARCHITECTURE.md](ARCHITECTURE.md#data-model)), an arrow from its previous-snapshot position to its current one is a pure rendering derivation — no new data to capture, no user annotation step, just a draw pass over data that already exists. Most natural in Replay mode; could optionally show in Edit mode too.
- **Auto-generated text log.** Battle Chronicler produces a prose description of each turn's events (moves, models lost) alongside the visual plan. Also derivable from existing data (position deltas between snapshots + `AttackLine` records) rather than needing new fields, but real work to get the generated sentences reading naturally — more of a templating/copywriting effort than the movement arrows above.
