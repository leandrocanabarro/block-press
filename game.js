(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.TetrisEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const COLS = 10;
  const ROWS = 22;
  const HIDDEN_ROWS = 2;
  const TYPES = ["I", "J", "L", "O", "S", "T", "Z"];
  const SHAPES = {
    I: [[0, 1], [1, 1], [2, 1], [3, 1]],
    J: [[0, 0], [0, 1], [1, 1], [2, 1]],
    L: [[2, 0], [0, 1], [1, 1], [2, 1]],
    O: [[0, 0], [1, 0], [0, 1], [1, 1]],
    S: [[1, 0], [2, 0], [0, 1], [1, 1]],
    T: [[1, 0], [0, 1], [1, 1], [2, 1]],
    Z: [[0, 0], [1, 0], [1, 1], [2, 1]]
  };

  const JLSTZ_KICKS = {
    "0>1": [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    "1>0": [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
    "1>2": [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
    "2>1": [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    "2>3": [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    "3>2": [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    "3>0": [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    "0>3": [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]]
  };

  const I_KICKS = {
    "0>1": [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
    "1>0": [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
    "1>2": [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
    "2>1": [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
    "2>3": [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
    "3>2": [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
    "3>0": [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
    "0>3": [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]]
  };

  function rotateCells(cells, direction, size) {
    let result = cells.map(([x, y]) => [x, y]);
    for (let turn = 0; turn < direction; turn += 1) {
      result = result.map(([x, y]) => [size - 1 - y, x]);
    }
    return result;
  }

  function makePiece(type) {
    return {
      type,
      rotation: 0,
      x: type === "O" ? 4 : 3,
      y: 0
    };
  }

  class TetrisEngine {
    constructor(random = Math.random) {
      this.random = random;
      this.reset();
    }

    reset() {
      this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
      this.bag = [];
      this.queue = [];
      this.hold = null;
      this.canHold = true;
      this.current = null;
      this.score = 0;
      this.lines = 0;
      this.level = 1;
      this.combo = -1;
      this.backToBack = false;
      this.lastRotation = null;
      this.lastEvent = null;
      this.gameOver = false;
      this.refillQueue();
      this.spawn();
    }

    refillQueue() {
      while (this.queue.length < 6) this.queue.push(this.drawPiece());
    }

    drawPiece() {
      if (this.bag.length === 0) {
        this.bag = TYPES.slice();
        for (let i = this.bag.length - 1; i > 0; i -= 1) {
          const j = Math.floor(this.random() * (i + 1));
          [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
        }
      }
      return this.bag.pop();
    }

    spawn(type = this.queue.shift()) {
      this.refillQueue();
      this.current = makePiece(type);
      this.lastRotation = null;
      this.canHold = true;
      if (!this.isValid(this.current)) this.gameOver = true;
    }

    cells(piece = this.current) {
      if (!piece) return [];
      const base = SHAPES[piece.type];
      const size = piece.type === "I" ? 4 : 3;
      const local = piece.type === "O"
        ? base
        : rotateCells(base, piece.rotation, size);
      return local.map(([x, y]) => [piece.x + x, piece.y + y]);
    }

    isValid(piece) {
      return this.cells(piece).every(([x, y]) =>
        x >= 0 && x < COLS &&
        y >= 0 && y < ROWS &&
        this.board[y][x] === null
      );
    }

    move(dx, dy, softDrop = false) {
      if (!this.current || this.gameOver) return false;
      const candidate = { ...this.current, x: this.current.x + dx, y: this.current.y + dy };
      if (!this.isValid(candidate)) return false;
      this.current = candidate;
      if (dx !== 0) this.lastRotation = null;
      if (softDrop) this.score += 1;
      return true;
    }

    rotate(direction = 1) {
      if (!this.current || this.gameOver || this.current.type === "O") return false;
      const from = this.current.rotation;
      const to = (from + direction + 4) % 4;
      const transition = `${from}>${to}`;
      const table = this.current.type === "I" ? I_KICKS : JLSTZ_KICKS;
      const tests = table[transition];
      if (!tests) return false;

      for (let kickIndex = 0; kickIndex < tests.length; kickIndex += 1) {
        const [dx, dyUp] = tests[kickIndex];
        const candidate = {
          ...this.current,
          rotation: to,
          x: this.current.x + dx,
          y: this.current.y - dyUp
        };
        if (this.isValid(candidate)) {
          this.current = candidate;
          this.lastRotation = { kickIndex, from, to };
          return true;
        }
      }
      return false;
    }

    ghostY() {
      if (!this.current) return 0;
      const ghost = { ...this.current };
      while (this.isValid({ ...ghost, y: ghost.y + 1 })) ghost.y += 1;
      return ghost.y;
    }

    softDrop() {
      if (this.move(0, 1, true)) return true;
      this.lock();
      return false;
    }

    hardDrop() {
      if (!this.current || this.gameOver) return 0;
      let distance = 0;
      while (this.move(0, 1)) distance += 1;
      this.score += distance * 2;
      this.lock();
      return distance;
    }

    holdPiece() {
      if (!this.current || !this.canHold || this.gameOver) return false;
      const currentType = this.current.type;
      if (this.hold === null) {
        this.hold = currentType;
        this.spawn();
      } else {
        const heldType = this.hold;
        this.hold = currentType;
        this.current = makePiece(heldType);
        this.lastRotation = null;
        if (!this.isValid(this.current)) this.gameOver = true;
      }
      this.canHold = false;
      return true;
    }

    occupiedCorner(x, y) {
      if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return true;
      return this.board[y][x] !== null;
    }

    tSpinType(piece) {
      if (piece.type !== "T" || !this.lastRotation) return null;
      const left = piece.x;
      const top = piece.y;
      const corners = [
        this.occupiedCorner(left, top),
        this.occupiedCorner(left + 2, top),
        this.occupiedCorner(left, top + 2),
        this.occupiedCorner(left + 2, top + 2)
      ];
      if (corners.filter(Boolean).length < 3) return null;

      const frontPairs = [[0, 1], [1, 3], [2, 3], [0, 2]];
      const front = frontPairs[piece.rotation];
      const isMini = !front.every((index) => corners[index]) &&
        this.lastRotation.kickIndex !== 4;
      return isMini ? "mini" : "full";
    }

    lock() {
      if (!this.current || this.gameOver) return;
      const piece = this.current;
      const spin = this.tSpinType(piece);
      let toppedOut = false;
      for (const [x, y] of this.cells(piece)) {
        if (y < HIDDEN_ROWS) toppedOut = true;
        this.board[y][x] = piece.type;
      }

      const clearedRows = [];
      for (let y = ROWS - 1; y >= 0; y -= 1) {
        if (this.board[y].every((cell) => cell !== null)) clearedRows.push(y);
      }
      if (clearedRows.length > 0) {
        this.board = this.board.filter((row) => !row.every((cell) => cell !== null));
        while (this.board.length < ROWS) this.board.unshift(Array(COLS).fill(null));
      }

      const count = clearedRows.length;
      const oldLevel = this.level;
      const difficult = (spin && count > 0) || count === 4;
      const base = spin
        ? (spin === "mini" ? [100, 200, 400] : [400, 800, 1200, 1600])[count] || 0
        : [0, 100, 300, 500, 800][count];
      let points = base * this.level;
      let continuesBackToBack = false;
      let message = spin ? (spin === "mini" ? "T-SPIN MINI" : "T-SPIN") : "";

      if (count > 0) {
        this.combo += 1;
        this.lines += count;
        this.level = Math.floor(this.lines / 10) + 1;
        continuesBackToBack = difficult && this.backToBack;
        if (continuesBackToBack) points = Math.floor(points * 1.5);
        if (this.combo > 0) points += 50 * this.combo * oldLevel;
        if (difficult) this.backToBack = true;
        else this.backToBack = false;
        if (count === 4) message = "4 LINES";
        else if (count > 0 && !message) message = `${count} LINE${count === 1 ? "" : "S"}`;
        if (this.combo > 0) message += `${message ? " · " : ""}COMBO ${this.combo}`;
        if (continuesBackToBack) message += `${message ? " · " : ""}BACK-TO-BACK`;
      } else {
        this.combo = -1;
      }
      this.score += points;
      this.lastEvent = { lines: count, message, points, spin, combo: this.combo, backToBack: continuesBackToBack };

      if (toppedOut) {
        this.gameOver = true;
        this.current = null;
        return;
      }
      this.spawn();
    }
  }

  return { COLS, ROWS, HIDDEN_ROWS, TYPES, SHAPES, TetrisEngine };
});
