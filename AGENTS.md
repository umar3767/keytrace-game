# Keytrace — single-pass implementation

Work in this repository on main. Complete the entire playable game, verification, and publication in one continuous task. Do not stop at planning, mockups, or intermediate stages. Make routine technical and visual decisions independently.

Read GAME_SPEC.md first; it is the acceptance contract. Preserve the core mechanic. Design direction is yours: make the 3D scene, interface, motion, audio, and atmosphere polished and coherent without asking the user to pick a style.

Use React + TypeScript + Vite + Three.js + @react-three/fiber + @react-three/drei. Add other maintained dependencies only if needed. Prefer programmatic original models, textures, and sounds to third-party assets. Use shadcn/ui selectively if it improves the interface; do not force a generic component-library look. Keep the game lightweight enough for phones.

Reference official sources:
- https://github.com/pmndrs/react-three-fiber
- https://github.com/pmndrs/drei
- https://github.com/mrdoob/three.js
- https://ui.shadcn.com/docs/installation/vite
Install published npm packages into this project. Do not clone or commit entire upstream repositories, their examples, or unrelated assets.

Implementation expectations:
- Build a real interactive 3D keyboard and robot-like typing hand; every keypress must match a deterministic Russian key mapping and the answer.
- Make rounds, replay slowdown, scoring, input, results, and progression work end-to-end on desktop and mobile.
- Ensure touch usability, readable controls, reduced-motion accommodation, audio mute, and fallback messaging if WebGL is unavailable.
- Keep answer data out of rendered UI, accessibility labels, attributes, logs, and browser storage before reveal. Browser-side data is inherently inspectable by a technical user; do not claim security against developer tools.
- Add focused automated tests for mapping, round state, slowdown limits, normalization, and scoring. Run them, typecheck, build, and manually inspect the live game at desktop and mobile sizes.
- Configure GitHub Actions CI and GitHub Pages deployment with a Vite base path appropriate to /keytrace-game/. If Pages needs a repository setting that cannot be changed automatically, report the exact remaining setting honestly.
- Update README with controls, development commands, deployed URL if verified, and source/asset credits.
- Finish with a concise Russian report: working links, checks run, any actual limitations. Do not claim deployment or manual testing without verification.
