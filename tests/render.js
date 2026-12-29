// Minimal DOM shim: run app.js render() over recorded views, both languages, also with selections and "done" states.
const fs = require("fs");
class El {
  constructor(tag) { this.tag = tag; this.kids = []; this.attrs = {}; this.className = ""; this.textContent = ""; this.ls = {}; this.value = ""; this.style = {}; }
  append(...k) { this.kids.push(...k); }
  replaceChildren(...k) { if (k.some(x => x == null || x === false)) throw new Error("null child in replaceChildren"); this.kids = k; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(k, f) { this.ls[k] = f; }
  focus() {}
  text() { return this.kids.map(k => typeof k === "string" ? k : k.text()).join(" "); }
}
const appEl = new El("main"); let timerEl = null;
global.document = { createElement: t => { const e = new El(t); return e; }, getElementById: id => id === "app" ? appEl : timerEl, body: { className: "" } };
global.Node = El;
const store = {}; global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => store[k] = String(v), removeItem: k => delete store[k] };
global.navigator = { language: "en" }; global.location = { hash: "", origin: "https://werewolf.example.org" }; global.history = { replaceState() {} };
global.window = {}; global.setInterval = () => 0; global.EventSource = class { constructor() {} addEventListener() {} close() {} };
global.fetch = async () => ({ ok: true, json: async () => ({}) });
let src = fs.readFileSync(process.argv[2], "utf8") + "\nmodule.exports = { S, render, evLines };";
const m = new module.constructor(); m._compile(src, "app.js");
const { S, render } = m.exports;
const views = JSON.parse(fs.readFileSync("views.json"));
let n = 0, maxText = 0;
for (const lang of ["en", "vi"]) for (const v of views) for (const shown of [false, true]) {
  S.lang = lang; S.sess = { code: v.code, pid: v.me, secret: "x" }; S.v = v; S.roleShown = shown;
  S.selKey = ""; render();
  const t = appEl.text();
  if (/undefined|NaN|\[object/.test(t)) throw new Error("bad text in " + v.phase + "/" + v.stage + ": " + t.slice(0, 300));
  maxText = Math.max(maxText, t.length); n++;
}
// home screen
S.sess = null; S.v = null; for (const lang of ["en", "vi"]) { S.lang = lang; render(); }
console.log("rendered", n, "views without errors; longest page text", maxText, "chars");
// print a few sample screens
for (const pick of [v => v.phase === "night" && v.task && v.task.kind === "wolf", v => v.phase === "night" && v.task && v.task.type === "witch",
                    v => v.phase === "day" && v.task && v.task.type === "ready", v => v.phase === "end"]) {
  const v = views.find(pick); S.lang = "en"; S.sess = { code: v.code, pid: v.me, secret: "x" }; S.v = v; S.roleShown = true; S.selKey = ""; render();
  console.log("---", v.phase, v.stage || "", "\n" + appEl.text().replace(/\s+/g, " ").slice(0, 700));
}
