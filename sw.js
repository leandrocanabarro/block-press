"use strict";

const CACHE_NAME = "block-press-shell-v2";
const SHELL_FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./game.js",
  "./app.js",
  "./pwa.js",
  "./manifest.webmanifest",
  "./favicon.svg",
  "./assets/fonts/BarlowCondensed-Black.ttf",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/icons/apple-touch-icon.png"
];
const scope = new URL(self.registration.scope);
const shellUrls = new Set(SHELL_FILES.map((path) => new URL(path, scope).href));

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith("block-press-shell-") && key !== CACHE_NAME)
      .map((key) => caches.delete(key))
  )));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  url.search = "";
  url.hash = "";
  if (request.mode !== "navigate" && !shellUrls.has(url.href)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response.ok) {
        try {
          await cache.put(request.mode === "navigate" ? new URL("./index.html", scope).href : url.href, response.clone());
        } catch (error) {
          console.error("Não foi possível atualizar o cache offline.", error);
        }
      }
      return response;
    } catch (error) {
      const cached = await cache.match(request.mode === "navigate" ? new URL("./index.html", scope).href : url.href);
      if (cached) return cached;
      throw error;
    }
  })());
});
