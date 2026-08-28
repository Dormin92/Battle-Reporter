# Scope

## Vision

Make it easy to produce a visual, step-by-step battle report for a tabletop wargame session — without hand-drawing the board or manually tracking who-shot-who. The app should feel like a lightweight tactical map tool purpose-built for wargame turns: set up the board, place your units, snapshot, repeat, and end up with a replay you can step through afterward.

## MVP (Phase 1)

The MVP is a **local-only, browser-based app**, supporting **Warhammer 40k** only.

In scope for MVP:
- Create a battlefield map by uploading an image, or generating one parametrically from width/height (and units of measurement).
- Build an army list by pasting plain text, with the user specifying each unit's token shape and size directly — there's no auto-detected base-size reference; see [ARCHITECTURE.md](ARCHITECTURE.md#army-list-parsing-strategy) for why that's a deliberate simplification.
- Drag, rotate, and label tokens on the map.
- Capture the current board state as a named snapshot (e.g. "Turn 2 — Player A Shooting").
- Duplicate a snapshot forward as the starting point for the next one, rather than rebuilding the board from scratch each time.
- Draw attack lines between two tokens on a snapshot, annotated with weapon, damage dealt, and outcome notes.
- Play back a battle report as an interactive replay: step through snapshots in order, viewing token positions and attack annotations at each step.
- Save/load reports locally (browser storage, plus export/import as a file so a report is portable between machines even before a backend exists).

## Explicitly out of scope for MVP

- Any backend, accounts, or cloud sync (planned for Phase 3 — see [ROADMAP.md](ROADMAP.md)).
- BattleScribe / New Recruit structured import (planned for Phase 2).
- Kill Team and Legions Imperialis support (planned for Phase 2+).
- Sharing a report with another person via a link (requires backend — Phase 3).
- Automated rules enforcement, stat tracking, dice rolling, or scoring — this is a reporting/visualization tool, not a game engine. It records what the user tells it happened; it doesn't adjudicate rules.
- Terrain piece libraries / detailed terrain modeling on the map (a background image can convey terrain visually; modeling it as interactive objects is a possible future feature, not MVP).

## Prior art

[Battle Chronicler](http://www.keyfocus.net/battlechroniclercom/) is the closest existing tool: free, built around the same core idea (place units on a scaled map, track a battle turn by turn, produce a shareable report), oriented mostly around Warhammer Fantasy Battle. It appears dormant — last notable activity around 2017, no signs of ongoing development — and it's a Windows-only desktop app (WPF/.NET), so it doesn't compete with a browser-based tool for other platforms.

Two of its ideas are worth carrying forward, tracked in [FEATURES.md](FEATURES.md#8-ideas-from-prior-art-not-committed) rather than committed to a phase yet: automatic movement-arrow rendering, and an auto-generated text log alongside the visual snapshots.

## Success criteria for MVP

A user can, start to finish, in one sitting: set up a board and army lists for both sides, play through a real 40k game while updating the app turn by turn, and end with a replay that accurately shows how the game unfolded — without the tool getting in the way more than a plain photo + notes would have.
