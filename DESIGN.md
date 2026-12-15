# Design system: Block Press

The interface treats the playfield as an active typesetting form: the board is the artifact; controls and status are its marginalia.

## Palette

- Paper: `#f5f2e9`; raised paper: `#fffdf6`.
- Ink: `#18222b`; secondary ink: `#555d60`.
- Ultramarine: `#253db6`; press orange: `#f06432`; registration lime: `#c5e33b`.
- Grid and dividers use `#dfd9ca` and `#c9c4b8`.

The board stays clear and high contrast. Piece colors are flat ink blocks, each with a dark edge; a thin outlined landing ghost preserves shape without competing for attention.

## Typography

The hierarchy is built from compact uppercase labels, assertive oversized headings, and tabular score numerals. The stylesheet prefers a locally available narrow sans face and falls back to a system sans stack; no third-party typeface or font download is required.

## Layout and components

- A wide masthead and headline lead into a three-column game layout: hold/level, centered board, score/queue.
- On narrow screens the board moves first, side information reflows below it, and touch controls appear in thumb-sized rows.
- Rules are square, full-width, and used to separate information. Hold and queue are paper fields; dashboard cards and nested panels are avoided.
- The game uses a 10-by-20 visible grid with a two-row spawn buffer.

## Interaction and accessibility

- The ready, playing, paused, and game-over states have explicit labels and actions.
- Keyboard controls remain available at all widths; touch controls supplement them.
- Canvas regions have accessible names, controls have visible focus, and line-clear motion is skipped when `prefers-reduced-motion` is enabled.
- Interaction feedback is immediate. The brief paper-pull animation is reserved for clearing a line.

## Implementation note

This design direction was approved after consulting Impeccable's published guidance, but its official CLI and concept-seed could not run because `impeccable.style` was unreachable. The direction was therefore selected manually; no seeded catalog world or generated artifact is claimed.
