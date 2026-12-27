# Keytrace — game specification

## Core loop
A Russian-language observation game. A robot-like hand types 1–3 Russian words on a 3D, unlabeled keyboard with the physical geometry of the Russian ЙЦУКЕН layout. The typed letters and complete answer remain invisible until the round ends. The player watches which keys are pressed, then enters the entire phrase.

Each round starts with one normal-speed performance. After it finishes, the player can submit a guess or press «Медленнее». This replays exactly the same keys and spaces from the beginning, at a noticeably slower speed. There are exactly five slowdown requests, creating at most six performances total. The next slowdown is unavailable during playback and after the fifth request. Answer entry is available after playback. A wrong guess should have a clear, consistent consequence and cannot be abused for unlimited free guesses; choose and explain the rule in UI. A round always has a clear way to end and proceed.

Suggested score by number of slowdowns already used: 0→100, 1→80, 2→60, 3→40, 4→20, 5→10. Award points only for a fully correct answer, once per round. Show potential score and running total. On resolution reveal the correct phrase and points; allow the next round and a new game.

## Exact behavior
- Entire visible interface and game instructions are Russian. The game title may remain Keytrace.
- Keep the keyboard's Russian letter positions consistent with a physical ЙЦУКЕН layout, including staggered rows and a visible spacebar. The keycaps must not show letters or reveal their identities through hover/focus/tooltips.
- A distinct, legible depression and contact moment must identify each pressed key. The hand may not occlude the key at that moment. Do not flash a textual answer or letter.
- Make replay order deterministic. Each replay uses the identical answer and key sequence; only timing changes. Prevent overlapping animations, stale timers, duplicate scoring, and state races.
- Use a curated list of common Russian words and unambiguous phrases with 1–3 words. Avoid punctuation, numbers, ё/е ambiguity, proper names, and homographs whose spelling or key path is confusing. Use the exact physical mapping for every allowed character.
- Compare guesses after trimming, collapsing whitespace, and ignoring letter case. Do not accept partial matches.
- Desktop and phone are equally important target platforms. Support mouse and keyboard on desktop and touch plus the on-screen keyboard on phones. Responsive layout must preserve full visibility of the keyboard, hand, pressed keys, score, replay control, and answer workflow in portrait and landscape. Avoid horizontal scrolling, clipped controls, accidental page gestures, tiny targets, and excessive GPU load. Test at representative mobile and desktop viewports and correct the issues found.
- Avoid external calls or accounts for the core game. Persistence of best/total score may be local.

## Acceptance examples
- For a known phrase, the animation's pressed keys decode exactly to that phrase, including spaces.
- Six viewings maximum: initial plus five progressively slower replays. A sixth slowdown click is impossible.
- A correct answer after initial viewing gives 100; after fifth slowdown gives 10.
- A wrong or partial answer never awards points; no round awards points twice.
- Refreshing or navigating during playback does not create a corrupt state.
- Production build works at the GitHub Pages project subpath on desktop and mobile.
