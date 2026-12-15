# Block Press

## Surface brief

- **Job and audience:** Give browser players a fast, legible falling-block session. The specific audience is unconfirmed; the experience must work for first-time and returning players.
- **Outcome and proof:** Players can start, understand the current state, and control a complete falling-block game. The playable board and responsive controls demonstrate the product.
- **Scope and boundaries:** Static HTML, CSS, and vanilla JavaScript; PT/EN; desktop keyboard and mobile touch; synthesized optional audio; no server or framework.
- **States and interaction:** Ready, playing, paused, and game over. Hold, a five-piece queue, SRS movement/rotation, ghost piece, drops, scoring, levels, T-spins, combos, local best, and responsive controls.
- **Constraints:** Deploy on GitHub Pages through Actions. Audience details and accessibility requirements beyond responsive, keyboard-operable controls remain open.

## Direction contract

**THESIS:** A live typesetting press makes the board feel like a composition in progress, not a generic arcade dashboard. The playfield itself is the proof: pieces arrive as solid blocks of ink, rows resolve as a completed impression, and the next move is always visually obvious.

**OWN-WORLD:** Clear paper carries a committed palette of ultramarine, orange, and lime, held together by precise black rules. Dense, assertive display lettering gives the score and action their hierarchy; compact text labels and tabular numerals keep state readable. Hold and queue are marginalia around one uninterrupted grid, not nested cards.

**STORY:** The player sees the next piece, places the current one, and watches the composition resolve. A short proof-pull motion marks a cleared line; every other control gives immediate, literal feedback. PT/EN labels share the same hierarchy and fit without clipping.

**FIRST VIEWPORT:** At desktop size, the board owns the center of the first screen, with Hold on one side and score, level, lines, and the five-piece queue on the other. The start action and language selector remain visible above it. On narrow screens, the same information reorders around the board and touch controls move within thumb reach.

**FORM:** One-page, code-led play surface, manually selected and approved by the user; no concept-seed ordering or reference is claimed. seed: none (unavailable). The signature interaction is a brief, paper-like pull across a cleared row, with reduced-motion support. The main risk is theme overpowering play; crisp silhouettes, strong contrast, and a stable grid take priority.

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
