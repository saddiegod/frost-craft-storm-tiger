import { readdir, readFile, writeFile } from "node:fs/promises";
import { relative } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const directory = new URL("../dist/", import.meta.url);
const paths = (await readdir(directory, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile() && entry.name !== "sw.js")
  .map(entry => "/" + relative(fileURLToPath(directory), entry.parentPath + "/" + entry.name))
  .sort();
const hash = createHash("sha256");
hash.update(await readFile(new URL(import.meta.url)));
for (const path of paths) hash.update(await readFile(new URL(path.slice(1), directory)));
const cache = "shine-shell-" + hash.digest("hex").slice(0, 16);

await writeFile(new URL("sw.js", directory), `
const CACHE = ${JSON.stringify(cache)};
const ASSETS = ${JSON.stringify(paths)};
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(path => new Request(path, { cache: "reload" })))));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => (key.startsWith("storm-shell-") || key.startsWith("shine-shell-")) && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (event.request.mode === "navigate" && (url.pathname === "/" || url.pathname === "/index.html")) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match("/index.html")).then(page => page || fetch(event.request)));
  } else if (ASSETS.includes(url.pathname)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(url.pathname)).then(asset => asset || fetch(event.request)));
  }
});
`);
