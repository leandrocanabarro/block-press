const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const app = fs.readFileSync(require.resolve("../app.js"), "utf8");

function setup(AudioContext, lineClear = 0) {
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) {
      const listeners = {};
      const attributes = {};
      elements.set(id, {
        dataset: {}, hidden: false, value: "", textContent: "",
        addEventListener(type, handler) { listeners[type] = handler; },
        setAttribute(name, value) { attributes[name] = value; },
        getAttribute(name) { return attributes[name]; },
        click() { listeners.click(); },
        change(value) { listeners.change({ target: { value } }); },
        focus() {},
        getContext() { return { scale() {}, clearRect() {} }; }
      });
    }
    return elements.get(id);
  }
  const listeners = {};
  class Engine {
    constructor() { this.reset(); }
    reset() {
      this.score = 0; this.lines = 0; this.level = 1; this.queue = [];
      this.hold = null; this.lastEvent = null; this.gameOver = false;
    }
    rotate() { return true; }
    hardDrop() { this.lastEvent = { lines: lineClear, message: lineClear > 0 }; }
  }
  const window = {
    TetrisEngine: { TetrisEngine: Engine, SHAPES: {} },
    AudioContext,
    matchMedia() { return { matches: false }; },
    addEventListener(type, handler) { listeners[type] = handler; },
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
  return {
    element,
    key(key) { listeners.keydown({ key, target: { closest() { return null; } }, preventDefault() {} }); }
  };
}

test("sound follows game actions and can be muted", () => {
  const played = [];
  class AudioContext {
    constructor() { this.state = "running"; this.currentTime = 0; this.destination = {}; }
    createOscillator() {
      return { frequency: { setValueAtTime(value) { played.push(value); } }, connect() {}, start() {}, stop() {} };
    }
    createGain() {
      return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} };
    }
  }
  const app = setup(AudioContext);
  app.element("start-button").click();
  app.key("x");
  app.element("sound-button").click();
  app.key(" ");
  assert.deepEqual(played, [440, 520]);
  assert.equal(app.element("sound-button").getAttribute("aria-pressed"), "false");
  app.element("sound-button").click();
  app.key(" ");
  assert.deepEqual(played, [440, 520, 440, 160]);
});

test("unavailable audio is reported without stopping the game", () => {
  const app = setup(undefined);
  app.element("start-button").click();
  assert.equal(app.element("sound-notice").hidden, false);
  assert.match(app.element("sound-notice").textContent, /áudio não está disponível/);
  assert.equal(app.element("sound-button").getAttribute("aria-pressed"), "false");
  assert.equal(app.element("phase-label").textContent, "EM MOVIMENTO");
});

test("four-line clears use neutral labels in both languages", () => {
  for (const [language, expected] of [["pt", "4 LINHAS"], ["en", "4 LINES"]]) {
    const app = setup(undefined, 4);
    app.element("language-select").change(language);
    app.element("start-button").click();
    app.key(" ");
    assert.equal(app.element("event-label").textContent, expected);
  }
});
