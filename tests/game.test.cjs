const test = require("node:test");
const assert = require("node:assert/strict");
const { COLS, ROWS, TYPES, TetrisEngine } = require("../game.js");

function makeEngine() {
  return new TetrisEngine(() => 0.999999);
}

test("seven-bag deals every piece once before repeating", () => {
  const game = makeEngine();
  const firstBag = [game.current.type, ...game.queue.slice(0, 6)];
  assert.equal(firstBag.length, 7);
  assert.deepEqual([...new Set(firstBag)].sort(), [...TYPES].sort());
});

test("movement respects the walls and the ghost lands on the stack", () => {
  const game = makeEngine();
  game.current = { type: "J", rotation: 0, x: 3, y: 0 };
  for (let i = 0; i < 3; i += 1) assert.equal(game.move(-1, 0), true);
  assert.equal(game.current.x, 0);
  assert.equal(game.move(-1, 0), false);
  assert.equal(game.ghostY(), ROWS - 2);
});

test("SRS rotation tests wall kicks when the first rotation collides", () => {
  const game = makeEngine();
  game.current = { type: "T", rotation: 0, x: 3, y: 5 };
  game.board[7][4] = "I";
  assert.equal(game.rotate(1), true);
  assert.equal(game.current.rotation, 1);
  assert.equal(game.current.x, 2);
  assert.equal(game.lastRotation.kickIndex, 1);
});

test("vertical movement preserves a T-spin setup, but horizontal movement cancels it", () => {
  const game = makeEngine();
  game.current = { type: "T", rotation: 0, x: 3, y: 0 };
  assert.equal(game.rotate(1), true);
  assert.notEqual(game.lastRotation, null);
  assert.equal(game.move(0, 1), true);
  assert.notEqual(game.lastRotation, null);
  assert.equal(game.move(1, 0), true);
  assert.equal(game.lastRotation, null);
});

test("hard drop scores distance and locks the piece", () => {
  const game = makeEngine();
  const distance = game.hardDrop();
  assert.equal(distance, 20);
  assert.equal(game.score, distance * 2);
  assert.equal(game.board.flat().filter(Boolean).length, 4);
  assert.notEqual(game.current, null);
});

test("hold can be used once until the current piece locks", () => {
  const game = makeEngine();
  const first = game.current.type;
  assert.equal(game.holdPiece(), true);
  assert.equal(game.hold, first);
  assert.equal(game.canHold, false);
  const heldCurrent = game.current.type;
  assert.equal(game.holdPiece(), false);
  assert.equal(game.current.type, heldCurrent);
  game.hardDrop();
  assert.equal(game.canHold, true);
  assert.equal(game.holdPiece(), true);
  assert.equal(game.current.type, first);
});

test("clearing two rows scores a double and removes both full rows", () => {
  const game = makeEngine();
  game.current = { type: "O", rotation: 0, x: 4, y: 20 };
  for (const y of [20, 21]) {
    for (let x = 0; x < COLS; x += 1) {
      if (x !== 4 && x !== 5) game.board[y][x] = "J";
    }
  }
  game.lock();
  assert.equal(game.lines, 2);
  assert.equal(game.score, 300);
  assert.equal(game.lastEvent.lines, 2);
  assert.equal(game.board.length, ROWS);
  assert.equal(game.board.slice(-2).some((row) => row.every(Boolean)), false);
});

test("consecutive line clears add combo points and level up at ten lines", () => {
  const game = makeEngine();
  const clearSingle = () => {
    game.current = { type: "O", rotation: 0, x: 4, y: 20 };
    for (let x = 0; x < COLS; x += 1) {
      if (x !== 4 && x !== 5) game.board[21][x] = "J";
    }
    game.lock();
  };
  game.lines = 9;
  clearSingle();
  assert.equal(game.level, 2);
  assert.equal(game.combo, 0);
  assert.equal(game.score, 100);
  clearSingle();
  assert.equal(game.lines, 11);
  assert.equal(game.combo, 1);
  assert.equal(game.score, 400);
});

test("back-to-back four-line clears award the bonus once the chain is established", () => {
  const game = makeEngine();
  const clearFourLines = () => {
    game.current = { type: "I", rotation: 1, x: 4, y: 18 };
    for (let y = 18; y < 22; y += 1) {
      for (let x = 0; x < COLS; x += 1) {
        if (x !== 6) game.board[y][x] = "J";
      }
    }
    game.lock();
  };
  clearFourLines();
  assert.equal(game.score, 800);
  assert.equal(game.lastEvent.backToBack, false);
  assert.equal(game.lastEvent.message, "4 LINES");
  clearFourLines();
  assert.equal(game.score, 2050);
  assert.equal(game.lastEvent.backToBack, true);
});

test("a rotated T with three occupied corners scores a T-spin", () => {
  const game = makeEngine();
  game.current = { type: "T", rotation: 0, x: 3, y: 18 };
  game.lastRotation = { kickIndex: 0, from: 3, to: 0 };
  game.board[18][3] = "J";
  game.board[18][5] = "J";
  game.board[20][3] = "J";
  game.lock();
  assert.equal(game.lastEvent.spin, "full");
  assert.equal(game.score, 400);
});
