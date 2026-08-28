# Battle Reporter

A web app for building visual battle reports for tabletop wargames — position unit tokens on a battlefield map, snapshot the board at each turn/phase, and annotate attacks between units to produce an interactive replay of the game.

**Status:** Planning stage. No code yet — this repo currently holds scope and design docs only.

**First target game:** Warhammer 40k (Kill Team and Legions Imperialis planned for later, see [ROADMAP](docs/ROADMAP.md)).

## Docs

- [SCOPE.md](docs/SCOPE.md) — vision, MVP definition, what's explicitly out of scope
- [FEATURES.md](docs/FEATURES.md) — feature breakdown by area, tagged by phase
- [ARCHITECTURE.md](docs/ARCHITECTURE.md) — tech stack, data model, local-first → backend migration path
- [UX_FLOW.md](docs/UX_FLOW.md) — screens, navigation, and interaction design (desktop/large-tablet)
- [GAME_DATA.md](docs/GAME_DATA.md) — game-system-specific reference data (board sizes, scale)
- [ROADMAP.md](docs/ROADMAP.md) — phased build plan and open questions

## Core idea (one paragraph)

A user sets up a battlefield (upload a photo of their table, or generate one parametrically from dimensions), pastes or imports their army list (plain text, or a BattleScribe/New Recruit export), and the app generates appropriately-sized/shaped tokens for each unit. The user drags tokens into position, captures the board state as a snapshot at each turn, and draws attack lines between units noting weapon/damage/result. The finished report is an interactive replay: step through snapshots and see the battle unfold, including who shot what and what died.
