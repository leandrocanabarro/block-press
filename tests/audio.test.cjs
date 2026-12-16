const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const app = fs.readFileSync(require.resolve("../app.js"), "utf8");

function setup(AudioContext, lineClear = 0) {
  const elements = new Map();
  const timers = new Map();
  const actions = [];
  let nextTimer = 0;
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
  const documentListeners = {};
  class Engine {
    constructor() { this.reset(); }
    reset() {
      this.score = 0; this.lines = 0; this.level = 1; this.queue = [];
      this.hold = null; this.lastEvent = null; this.gameOver = false;
    }
    rotate(direction) { actions.push(["rotate", direction]); return true; }
    move(x, y) { actions.push(["move", x, y]); return true; }
    softDrop() { actions.push(["down"]); }
    holdPiece() { actions.push(["hold"]); return true; }
    hardDrop() { actions.push(["drop"]); this.lastEvent = { lines: lineClear, message: lineClear > 0 }; }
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
    addEventListener(type, handler) { documentListeners[type] = handler; }
  };
  const localStorage = { getItem() { return null; }, setItem() {} };
  function setTimeoutFake(callback, delay) {
    const id = ++nextTimer;
    timers.set(id, { callback, delay });
    return id;
  }
  function clearTimeoutFake(id) { timers.delete(id); }
  vm.runInNewContext(app, { window, document, localStorage, performance, setTimeout: setTimeoutFake, clearTimeout: clearTimeoutFake, setInterval, clearInterval });
  function keyEvent(key, repeat = false) {
    return { key, repeat, target: { closest() { return null; } }, preventDefault() {} };
  }
  return {
    element,
    actions,
    keyDown(key, repeat = false) { listeners.keydown(keyEvent(key, repeat)); },
    keyUp(key) { listeners.keyup(keyEvent(key)); },
    key(key) { this.keyDown(key); this.keyUp(key); },
    fireTimers() {
      for (const [id, timer] of timers) {
        timers.delete(id);
        timer.callback();
      }
    },
    timerDelays() { return Array.from(timers.values(), (timer) => timer.delay); },
    blur() { listeners.blur(); },
    focusControl() { documentListeners.focusin({ target: { closest() { return true; } } }); }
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
  app.key("ArrowUp");
  app.element("sound-button").click();
  app.keyDown("ArrowDown");
  app.fireTimers();
  app.keyUp("ArrowDown");
  assert.deepEqual(played, [440, 520]);
  assert.equal(app.element("sound-button").getAttribute("aria-pressed"), "false");
  app.element("sound-button").click();
  app.keyDown("ArrowDown");
  app.fireTimers();
  app.keyUp("ArrowDown");
  assert.deepEqual(played, [440, 520, 440, 160]);
});

test("clearing lines plays a rising and falling synthesized tone unless muted", () => {
  const oscillators = [];
  class AudioContext {
    constructor() { this.state = "running"; this.currentTime = 10; this.destination = {}; }
    createOscillator() {
      const frequencies = [];
      const oscillator = {
        frequencies,
        frequency: {
          setValueAtTime(value, time) { frequencies.push([value, time]); },
          exponentialRampToValueAtTime(value, time) { frequencies.push([value, time]); }
        },
        connect() {}, start() {}, stop(time) { this.stopTime = time; }
      };
      oscillators.push(oscillator);
      return oscillator;
    }
    createGain() {
      return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} };
    }
  }
  const app = setup(AudioContext, 1);
  app.element("start-button").click();
  app.keyDown("ArrowDown");
  app.fireTimers();
  app.keyUp("ArrowDown");

  const clear = oscillators[1];
  assert.equal(clear.type, "sine");
  assert.equal(clear.frequencies.length, 3);
  assert.ok(clear.frequencies[1][0] > clear.frequencies[0][0]);
  assert.ok(clear.frequencies[2][0] < clear.frequencies[1][0]);
  assert.ok(clear.frequencies[0][1] < clear.frequencies[1][1]);
  assert.ok(clear.frequencies[1][1] < clear.frequencies[2][1]);
  assert.equal(clear.stopTime, clear.frequencies[2][1]);

  app.element("sound-button").click();
  app.keyDown("ArrowDown");
  app.fireTimers();
  app.keyUp("ArrowDown");
  assert.equal(oscillators.length, 2);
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
    app.keyDown("ArrowDown");
    app.fireTimers();
    app.keyUp("ArrowDown");
    assert.equal(app.element("event-label").textContent, expected);
  }
});

test("keyboard controls rotate, hold, and pause with the new keys", () => {
  const app = setup(undefined);
  app.element("start-button").click();
  for (const key of ["ArrowLeft", "ArrowRight", "ArrowUp", "h", "H"]) app.key(key);
  for (const key of ["x", "z", "c", "Shift", " ", "Escape"]) app.key(key);
  assert.deepEqual(app.actions, [
    ["move", -1, 0], ["move", 1, 0], ["rotate", 1], ["hold"], ["hold"]
  ]);
  app.key("P");
  assert.equal(app.element("phase-label").textContent, "PAUSADA");
  app.key("p");
  assert.equal(app.element("phase-label").textContent, "EM MOVIMENTO");
});

test("down tap descends once, while a hold drops once despite key repeats", () => {
  const app = setup(undefined);
  app.element("start-button").click();
  app.key("ArrowDown");
  assert.deepEqual(app.actions, [["down"]]);
  assert.deepEqual(app.timerDelays(), []);

  app.keyDown("ArrowDown");
  assert.deepEqual(app.timerDelays(), [300]);
  app.keyDown("ArrowDown", true);
  app.fireTimers();
  app.keyDown("ArrowDown", true);
  app.keyUp("ArrowDown");
  assert.deepEqual(app.actions, [["down"], ["drop"]]);

  app.keyDown("ArrowDown");
  app.fireTimers();
  app.keyUp("ArrowDown");
  assert.deepEqual(app.actions, [["down"], ["drop"], ["drop"]]);
});

test("pending down hold is cancelled on pause, hold, and focus changes", () => {
  const app = setup(undefined);
  app.element("start-button").click();
  app.keyDown("ArrowDown");
  app.key("p");
  app.key("p");
  app.fireTimers();
  app.keyUp("ArrowDown");
  assert.deepEqual(app.actions, []);

  app.keyDown("ArrowDown");
  app.key("h");
  app.fireTimers();
  app.keyUp("ArrowDown");
  assert.deepEqual(app.actions, [["hold"]]);

  app.keyDown("ArrowDown");
  app.blur();
  app.fireTimers();
  app.keyUp("ArrowDown");
  assert.deepEqual(app.actions, [["hold"]]);

  app.keyDown("ArrowDown");
  app.focusControl();
  app.fireTimers();
  app.keyUp("ArrowDown");
  assert.deepEqual(app.actions, [["hold"]]);
});
