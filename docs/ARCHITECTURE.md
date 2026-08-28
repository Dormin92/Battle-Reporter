# Architecture

This is planning-stage — the choices below are recommendations to start from, not locked in. Flag anything here you want to change before implementation starts.

## Tech stack (proposed)

- **Frontend framework:** React + TypeScript. Reasoning: large ecosystem, easiest to eventually pair with a backend in Phase 3, TypeScript makes the data model (below) enforceable across the app.
- **Canvas/interaction layer:** **Konva.js**, via `react-konva`. Chosen over Fabric.js because Konva's `Group` is a persistent scene-graph node, not a transient UI selection (Fabric's `ActiveSelection` groups objects only while selected, then forgets the grouping) — that matches the Squad/ModelToken data model below, where a squad's model membership is a real, saved structural fact, not a passing selection. `react-konva` also gives first-class React bindings (shapes as JSX, `draggable` toggled via ordinary state) matching the frontend framework choice. Still worth a small throwaway spike to confirm nested group/child drag-and-rotate behavior before committing the real UI to it — this is the highest-risk technical piece.
- **Local persistence:** `IndexedDB` (via a thin wrapper like `idb`), not `localStorage` — reports include images (map backgrounds, possibly token thumbnails) which exceed `localStorage`'s size limits and synchronous-only API.
- **File export/import:** Reports serialize to a single JSON file (map image embedded as a data URI or referenced as a bundled blob) so a report is portable between machines/browsers without a backend, and so the same format can later be uploaded to a Phase 3 backend with minimal translation.
- **Build tooling:** Vite. Fast local dev, no strong reason to need anything heavier for a client-only MVP.

## Data model (sketch)

Designed so Phase 2 (new game systems, structured import) and Phase 3 (backend) are additive rather than requiring a redesign.

```
GameSystem
  id, name                          // "wh40k", "kill-team", "legions-imperialis"

ArmyList
  id, name, gameSystemId, side/player label
  entries: [{ id, name, quantity, pointsCost?, footprint }]
    // footprint: { kind: "circle", diameterMm }
    //          | { kind: "oval", widthMm, lengthMm }
    //          | { kind: "rect", widthMm, lengthMm }
    // Always set by the user, regardless of import path — see "Army list parsing
    // strategy" below. No shared lookup table by unit name; no auto-detection
    // from any source, including structured imports.

BattleMap
  id
  background: { kind: "image", blobRef } | { kind: "parametric", widthMm, heightMm, showGrid }
  scale: mmPerPixel                 // ties visual size to real-world measurement

ModelToken
  id, position: { x, y }, rotation  // in the parent Squad's local coordinate space
  footprint                         // defaults from the Squad's army-list entry; per-model override allowed

Squad
  id, armyEntryId, label, color
  groupPosition: { x, y }, groupRotation   // transform applied to all models as a rigid body
  formation: "default" | "custom"          // "custom" once a user has repositioned any model individually
  models: ModelToken[]
  modelsRemaining, woundsRemaining?        // free-text/number, user-updated

AttackLine
  id, fromSquadId, toSquadId
  weaponName, damageDealt, modelsKilled, notes

Snapshot
  id, reportId, label, order, timestamp?
  squads: Squad[]                  // full state at this point (see "Snapshot storage" below)
  attackLines: AttackLine[]

BattleReport
  id, title, gameSystemId, players/factions, missionName?, createdAt
  map: BattleMap
  armyLists: ArmyList[]
  snapshots: Snapshot[]
```

### Squad / individual-model editing

A squad is one `Squad` (a Konva `Group`) containing N `ModelToken` nodes, positioned in the group's local coordinate space. This gives two interaction modes for free from the data model, without special-casing single-model units (vehicles, characters — just a `Squad` with one `ModelToken`, where group-level and model-level dragging are equivalent):

- **Default — squad move:** the `Group` is `draggable`; dragging it moves every model rigidly together, since child coordinates are relative to the group's transform. This is the common case (repositioning a squad as a blob).
- **"Edit formation" mode:** entered per-squad (e.g. double-click), toggles the `Group`'s `draggable` off and each `ModelToken`'s `draggable` on, letting the user spread models out individually — e.g. stretching a squad into a line to screen/wall an area. A Konva `Transformer` can attach to one or several selected models at once, so a subset of a squad can be repositioned without touching the rest. Once any model has been moved individually, `formation` flips to `"custom"`; dragging the squad afterward still moves the whole (now custom) formation as one rigid body.
- Auto-arranged default formation (tidy ranks based on the army list entry's `quantity`) is generated when a squad's tokens are first created — the user reshapes from there only if it matters tactically.

### Facing indicator rendering

Facing is treated as a real gameplay concept, not just a footprint-shape detail (see [FEATURES.md](FEATURES.md#3-battlefield-canvas--positioning)) — so every `ModelToken` needs its rotation to be visually legible, not just stored. This matters most for round bases (most 40k/Kill Team infantry), which are rotationally symmetric and give no visual cue on their own; oval/rect footprints show orientation via their shape already, but get the same treatment for consistency.

Concretely, each `ModelToken` renders as a small Konva `Group` (not a single shape) containing two children: the footprint shape (circle/oval/rect) and a facing-indicator wedge — a small triangle at the base's rim, pointing outward in the facing direction. Because the wedge is a child of the token's own group, it inherits that group's rotation automatically, whether the rotation comes from repositioning an individual model in formation-edit mode or from rotating the whole `Squad` as a rigid body. This adds one more level of nesting (`Squad` Group → `ModelToken` Group → [footprint shape, wedge]), which is worth including in the Konva spike already planned — confirming nested-group drag/rotate behavior two levels deep, not just one.

Exact wedge styling (size ratio to the footprint, color, opacity) is a rendering detail to tune once there's something on screen — not worth locking in now.

**Open question — attack targeting granularity:** `AttackLine` currently targets a squad as a whole (`fromSquadId`/`toSquadId`), not an individual `ModelToken`. This is the simpler MVP choice and matches how most attacks are resolved (target the unit, not a specific model), but the line-wall scenario above raises whether a future version should let an attack line target a specific model within a squad (e.g. "focus fire kills the model on the left flank"). Deferred — not needed for MVP, revisit if squad/model editing usage shows it matters.

### Open question: snapshot storage — full copy vs. diff

Storing each `Snapshot` as a full copy of token state is simplest to implement and to render (no replay of deltas needed), at the cost of some storage redundancy. A diff-based model is more storage-efficient but adds real complexity to both editing (need to recompute forward diffs when a mid-timeline snapshot changes) and rendering (need to replay diffs to reconstruct a given point in time).

**Recommendation:** full copies for MVP. Reports are small (tens of snapshots, at most a few hundred tokens each) — this is well within IndexedDB's practical limits, and it keeps snapshot duplication (an MVP feature) trivial: duplicating a snapshot is just cloning the object. Revisit only if real usage shows storage problems.

## Local-first → backend migration path (Phase 3)

To keep this migration cheap when it happens:
- Every entity above already has a stable `id` — no schema changes needed to add a `userId`/`ownerId` and sync metadata (`updatedAt`, `syncedAt`) later.
- The JSON export format doubles as the API payload shape — a Phase 3 "upload report" endpoint can accept close to the same structure produced by local export.
- Image blobs are the one piece that need a storage decision at that point (object storage vs. embedding) — not a concern for MVP where everything embeds locally.

## Army list parsing strategy

**Footprint (shape + size) is always user-specified, for every unit, regardless of import path.** No lookup table, no auto-detection from any source — including structured imports like BattleScribe, even though its roster files could technically carry base-size-adjacent data. Import parsing (text or `.rosz`) is scoped to producing name + quantity (+ points, where convenient) so the app can generate a correctly-labeled, correctly-counted token shape at a default size; the user sets the actual footprint. This keeps the parsing work simple and avoids a dependency on any game system's data being complete or consistently formatted.

### Plain text (P1)

There is no single canonical plain-text list format — BattleScribe, New Recruit, the official GW app, and others each export text with their own conventions, and some tools (New Recruit) even offer a choice of text export styles. The parser should target a small set of known concrete conventions gathered from real sample exports of each tool, rather than being designed from a guessed "generic" shape.

The shape most of these conventions share: a unit **header** line carrying the unit name and a points value in some bracket/parenthesis convention (`(90 pts)`, `[90pts]`, `90 pts`), followed by indented **detail** lines for models/wargear/enhancements. Quantity shows up either on the header (`5x Chaos Cultist`) or as a leading count on an indented sub-line.

Proposed parser approach: a line-based heuristic scan that classifies each line as header (points-pattern match, low/no indentation) or detail (indented, no points pattern), pulling name/quantity/points from headers and ignoring wargear detail lines — wargear doesn't affect token shape/size, so it isn't needed for MVP. Every parsed unit feeds into a manual-correction UI regardless of parse quality, since this is inherently best-effort.

Footprint is set by the user for every parsed unit — see the note at the top of this section.

### BattleScribe `.rosz` / `.ros` (P2)

Confirmed structure (from BSData's own schema documentation): `.ros` is an XML document; `.rosz` is that same document zipped — both are worth accepting as input, since supporting `.ros` too is a near-free addition once `.rosz` unzip + XML parsing exists. A `Roster` contains `Force` elements (detachments), which contain (possibly nested) `Selection` elements. Each `Selection` has a name, a type (`unit`/`model`/`upgrade`), a quantity (from its instance count), and `Cost` children giving points values — that's all this app extracts. Selections can also carry embedded `Profile`/`Characteristic` data (potentially including base size), but that data is intentionally not consumed: footprint stays user-specified for `.rosz` imports the same as for plain text, so the parser only needs to walk a small, well-defined slice of the schema (name/quantity/points), not the full profile/characteristic structure. The roster is a fully resolved, standalone snapshot of the list at export time either way, so parsing it does not require fetching the original catalogue file.

Implementation: a small first-party parser (unzip via a library such as `fflate`, or the browser's native `DecompressionStream`; parse the resulting XML via `fast-xml-parser` or the native `DOMParser`), rather than depending on `rosz2js` — the one existing npm package for this. It's undocumented as to output shape, has very low adoption, and no clear recent maintenance — too much risk for a dependency this central when the actual work (unzip + walk a small, well-defined slice of a known XML shape) is small.

### New Recruit — re-scoped, not a separate structured import

New Recruit's own export options are plain-text formats (one explicitly built for cross-tool compatibility), not a distinct proprietary structured format. So "structured New Recruit import" (as listed in earlier drafts of [FEATURES.md](FEATURES.md) and [ROADMAP.md](ROADMAP.md)) was the wrong shape of task — New Recruit support is really "add New Recruit's specific text conventions as test cases for the plain-text parser," folding into that P1/P2 work rather than being its own importer. Confirm against a real New Recruit export before finalizing, but plan around this smaller scope now.

### Convergence

Both the plain-text and `.rosz` paths populate the same `ArmyList`/`Squad` shapes from the data model above — the rest of the app (token generation, canvas, etc.) doesn't need to know which import path produced a given army list.
