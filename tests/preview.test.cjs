const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const game = require("../game.js");

const app = fs.readFileSync(require.resolve("../app.js"), "utf8");

function renderPreview(pixelRatio) {
  const labels = [];
  const tiles = [];
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) {
      const context = {
        scale() {},
        clearRect() { if (id === "next-canvas") { labels.length = 0; tiles.length = 0; } },
        beginPath() {}, moveTo() {}, lineTo() {}, stroke() {},
        fillText(text, x, y) { if (id === "next-canvas") labels.push({ text, y }); },
        fillRect(x, y, width, height) {
          if (id === "next-canvas" && this.fillStyle === "#18222b") tiles.push({ x, y, width, height });
        }
      };
      elements.set(id, {
        dataset: {}, hidden: false, value: "", textContent: "",
        addEventListener() {}, setAttribute() {}, getContext() { return context; }
      });
    }
    return elements.get(id);
  }
  class Engine {
    constructor() {
      this.queue = ["I", "O", "T", "S", "Z"];
      this.hold = null;
      this.score = 0;
      this.lines = 0;
      this.level = 1;
    }
  }
  const window = {
    TetrisEngine: { ...game, TetrisEngine: Engine },
    devicePixelRatio: pixelRatio,
    matchMedia() { return { matches: false }; },
    addEventListener() {},
    requestAnimationFrame() {}
  };
  const document = {
    documentElement: {},
    getElementById: element,
    querySelectorAll() { return []; },
    addEventListener() {}
  };
  const localStorage = { getItem() { return null; }, setItem() {} };
  vm.runInNewContext(app, { window, document, localStorage, performance, setTimeout, clearTimeout, setInterval, clearInterval });
  return { labels, tiles, canvas: element("next-canvas") };
}

test("renders three complete previews in logical coordinates at different pixel densities", () => {
  for (const ratio of [1, 2]) {
    const { labels, tiles, canvas } = renderPreview(ratio);
    assert.deepEqual(labels, [
      { text: "01", y: 30 }, { text: "02", y: 90 }, { text: "03", y: 150 }
    ]);
    assert.equal(canvas.height, 180 * ratio);
    assert.equal(tiles.length, 12);
    for (const tile of tiles) {
      assert.ok(tile.x >= 0 && tile.x + tile.width <= 160);
      assert.ok(tile.y >= 0 && tile.y + tile.height <= 180);
    }
  }
});
