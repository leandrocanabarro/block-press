const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const worker = fs.readFileSync(path.join(root, "sw.js"), "utf8");

function setup(fetch) {
  const listeners = {};
  const entries = new Map();
  const cache = {
    async addAll(files) {
      for (const file of files) entries.set(new URL(file, "https://example.com/tetris/").href, `cached:${file}`);
    },
    async match(url) { return entries.get(url); },
    async put(url, response) { entries.set(url, response); }
  };
  const caches = {
    async open() { return cache; },
    async keys() { return []; }
  };
  const self = {
    registration: { scope: "https://example.com/tetris/" },
    addEventListener(type, handler) { listeners[type] = handler; }
  };
  vm.runInNewContext(worker, { self, caches, fetch, URL, console });
  return {
    async install() {
      let work;
      listeners.install({ waitUntil(promise) { work = promise; } });
      await work;
    },
    async request(url, mode = "same-origin") {
      let result;
      listeners.fetch({
        request: { url, mode, method: "GET" },
        respondWith(promise) { result = promise; }
      });
      return result;
    }
  };
}

test("manifest describes an installable app with local icons", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
  assert.equal(manifest.start_url, "./");
  assert.equal(manifest.scope, "./");
  assert.equal(manifest.display, "standalone");
  for (const size of ["192x192", "512x512"]) {
    assert.ok(manifest.icons.some((icon) => icon.sizes === size && fs.existsSync(path.join(root, icon.src))));
  }
  assert.ok(manifest.icons.some((icon) => icon.purpose === "maskable"));
});

test("cached app shell works offline under a repository subpath", async () => {
  const app = setup(async () => { throw new Error("offline"); });
  await app.install();
  assert.equal(await app.request("https://example.com/tetris/", "navigate"), "cached:./index.html");
  assert.equal(await app.request("https://example.com/tetris/app.js"), "cached:./app.js");
  assert.equal(await app.request("https://example.com/another/app.js"), undefined);
});

test("online resources are refreshed in the offline cache", async () => {
  let online = true;
  const response = { ok: true, clone() { return "updated"; } };
  const app = setup(async () => {
    if (!online) throw new Error("offline");
    return response;
  });
  await app.install();
  assert.equal(await app.request("https://example.com/tetris/app.js"), response);
  online = false;
  assert.equal(await app.request("https://example.com/tetris/app.js"), "updated");
});
