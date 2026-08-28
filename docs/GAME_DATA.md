# Game-System Reference Data

Reference data the app needs per game system, beyond what the user specifies by hand. **Unit footprint (base shape/size) is always user-specified — see [ARCHITECTURE.md](ARCHITECTURE.md#army-list-parsing-strategy) — so this file does not track base-size tables.** It's limited to things like board-size presets and structural questions about how a game system's units map onto the app's data model. Treat anything below as a starting point, not verified fact, until checked against current rules.

## Warhammer 40k (Phase 1 target)

### Board size

Standard 40k play area: 44"×60" (commonly described as "6ft × 4ft" table with playable area inset). Confirm current edition's standard before hardcoding as a preset (see [FEATURES.md](FEATURES.md) — "Preset board sizes per game system," P2).

## Kill Team (Phase 2)

- Smaller board (commonly 22"×30" or similar, varies by kill zone) — confirm current standard.

## Legions Imperialis (Phase 2+) — open questions

Legions Imperialis is epic-scale (6mm) and represents forces differently from 40k/Kill Team — this needs a research spike before it can be scoped as more than a placeholder:

- Units are typically **formations** (multiple bases/stands grouped as one game-play unit), not individual models or squads-of-individuals the way 40k tokens work. The `Squad`/`ModelToken` structure in [ARCHITECTURE.md](ARCHITECTURE.md#data-model) (a group containing individually-positionable models, added for 40k's squad-formation-editing feature) may turn out to fit this reasonably well — a formation is structurally similar to a squad of models. Still unverified against real Legions Imperialis composition rules; don't assume it's a perfect fit without checking.
- Board size and scale are different from 40k (larger forces, often played on similar-sized or larger tables at smaller model scale) — needs confirmation.

**Do not build Legions Imperialis support until this research spike happens** — the Phase 1/2 data model is a reasonable bet that the `Squad`/`ModelToken` structure *can* accommodate formations, but this is unverified until someone checks it against real Legions Imperialis army composition rules.
