# Roadmap

## Phase 1 — MVP (local-only, Warhammer 40k)

Goal: a single user can run a full 40k game through the app end-to-end and get a working interactive replay out of it. No backend, no accounts.

- Parametric + uploaded battlefield maps, with real-world scale.
- Plain-text army list paste with manual footprint (shape/size) entry for every unit.
- Drag/rotate/label tokens on the canvas; measuring tool.
- Snapshot capture + duplicate-forward + timeline.
- Attack line annotations (weapon, damage, notes) per snapshot.
- Interactive replay viewer (step through snapshots in-app).
- Local save (IndexedDB) + export/import as a file.

Pre-work / spikes before committing to build:
- ~~Konva spike — confirm nested group/individual-model drag, rotate~~, including two-level-deep nesting (`Squad` → `ModelToken` → footprint+facing-wedge, see [ARCHITECTURE.md](ARCHITECTURE.md#facing-indicator-rendering)) before building the real UI on top of it. **Done** — validated in `app/src/spike/BattleCanvasSpike.tsx`: squad-level move/rotate, formation-edit mode toggle, individual model select/drag/rotate, rigid-body follow-up after a custom reshape, and formation reset all confirmed working (headless browser pass, screenshots reviewed). Found and fixed one real bug along the way: dragging an individual `ModelToken` bubbled its `dragend` event up to the parent `Squad` group (Konva events bubble by default), which stomped the squad's absolute position with the model's small relative offset — fixed by adding `e.cancelBubble = true` to the `ModelToken` drag/transform handlers, matching the pattern already used on its click handler.
- Konva spike, part 2 — attack-line drawing behavior is still unconfirmed; the current spike only covers token nesting/drag/rotate, not line annotation between tokens. Needs its own pass before building the attack-line feature.

**Exit criteria:** see "Success criteria for MVP" in [SCOPE.md](SCOPE.md).

## Phase 2 — Structured import + multi-system

- BattleScribe (`.ros`/`.rosz`) import — schema confirmed (see [ARCHITECTURE.md](ARCHITECTURE.md#battlescribe-rosz--ros-p2)); extracts name/quantity/points only, footprint stays user-specified.
- New Recruit conventions folded into the plain-text parser's test coverage — no longer a separate structured importer (see [ARCHITECTURE.md](ARCHITECTURE.md#new-recruit--re-scoped-not-a-separate-structured-import)).
- Kill Team game profile (board size preset — see [GAME_DATA.md](GAME_DATA.md)).
- Legions Imperialis research spike (see [GAME_DATA.md](GAME_DATA.md#legions-imperialis-phase-2--open-questions)) — do not commit to a build plan for this system until the spike resolves the "formation vs. token" question.
- Export polish: snapshot/report export to static image or PDF.
- Autoplay in the replay viewer.

## Phase 3 — Backend / cloud

- Accounts + auth.
- Cloud save/sync of reports (JSON export format becomes the API payload shape — see [ARCHITECTURE.md](ARCHITECTURE.md#local-first--backend-migration-path-phase-3)).
- Shareable read-only replay links.
- Possibly: collaborative/multi-viewer reports.

## Open questions tracker

Cross-referenced from other docs, collected here so nothing gets lost:

| Question | Where discussed | Status |
|---|---|---|
| Snapshot storage: full copy vs. diff | [ARCHITECTURE.md](ARCHITECTURE.md#open-question-snapshot-storage--full-copy-vs-diff) | Resolved for MVP: full copy |
| Canvas library choice (Konva vs. Fabric) | [ARCHITECTURE.md](ARCHITECTURE.md#tech-stack-proposed) | Resolved: Konva (`react-konva`) — persistent `Group` node model fits squad/model editing better than Fabric's transient `ActiveSelection`; implementation still needs a spike |
| Attack targeting granularity: squad-level vs. individual-model | [ARCHITECTURE.md](ARCHITECTURE.md#squad--individual-model-editing) | Open — deferred past MVP |
| BattleScribe roster schema (structure) | [ARCHITECTURE.md](ARCHITECTURE.md#battlescribe-rosz--ros-p2) | Resolved: `Roster`→`Force`→`Selection`, self-contained, no catalogue dependency |
| Unit footprint (base size/shape) source | [ARCHITECTURE.md](ARCHITECTURE.md#army-list-parsing-strategy) | Resolved: always user-specified, for every unit, regardless of import path — no lookup table, no auto-detection even from structured imports |
| rosz2js dependency vs. first-party parser | [ARCHITECTURE.md](ARCHITECTURE.md#battlescribe-rosz--ros-p2) | Resolved: build first-party (unzip + XML parse); `rosz2js` too low-adoption/undocumented to depend on |
| New Recruit export format | [ARCHITECTURE.md](ARCHITECTURE.md#new-recruit--re-scoped-not-a-separate-structured-import) | Resolved: text-based, folds into plain-text parser scope, not a separate importer |
| Legions Imperialis formation modeling | [GAME_DATA.md](GAME_DATA.md#legions-imperialis-phase-2--open-questions) | Open — needs spike, blocks Phase 2 scoping for this system |
| Calibration-line scale entry for uploaded map images | [UX_FLOW.md](UX_FLOW.md#open-ux-questions) | Open — validate once there's a working prototype; "skip calibration" fallback already planned |
| Replay mode as a toggle vs. a separate screen | [UX_FLOW.md](UX_FLOW.md#open-ux-questions) | Open — fallback is treating Edit-mode timeline scrubbing as the replay experience |
