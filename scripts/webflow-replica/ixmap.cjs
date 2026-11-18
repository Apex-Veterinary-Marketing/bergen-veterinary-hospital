// Map every live IX2 event to the element(s) it targets on the saved live pages.
const fs = require("fs"), path = require("path");
const S = process.argv[2];
const o = JSON.parse(fs.readFileSync(path.join(S, "ixjs/ix2.json"), "utf8"));
const pages = {};
for (const f of fs.readdirSync(path.join(S, "pages"))) pages[f.replace(".html", "")] = fs.readFileSync(path.join(S, "pages", f), "utf8");
const find = (elId, selector) => {
  const hits = [];
  for (const [name, h] of Object.entries(pages)) {
    let re;
    if (selector) {
      const cls = selector.replace(/^\./, "").split(".");
      re = new RegExp(`<[a-z0-9]+[^>]*class="(?=[^"]*\\b${cls.join("\\b)(?=[^\"]*\\b")}\\b)[^"]*"[^>]*>`, "g");
    } else re = new RegExp(`<[a-z0-9]+[^>]*data-w-id="${elId}"[^>]*>`, "g");
    const m = h.match(re);
    if (m) hits.push(`${name}:${m.length}x ${(m[0].match(/class="([^"]*)"/) || [, "?"])[1].slice(0, 70)}`);
  }
  return hits;
};
const rows = [];
for (const e of Object.values(o.events)) {
  const t = e.target || {};
  const raw = t.selector || t.id || t.originalId || "";
  const elId = t.selector ? null : raw.split("|")[1] || raw;
  const c = e.config && !Array.isArray(e.config) ? e.config : (e.config || [])[0] || {};
  const act = e.action.config.actionListId || e.action.actionTypeId;
  const al = o.actionLists[act];
  const hits = find(elId, t.selector);
  rows.push({
    type: e.eventTypeId, act, title: al ? al.title : "", delay: c.delay, off: c.scrollOffsetValue !== undefined ? c.scrollOffsetValue + c.scrollOffsetUnit : "",
    mq: (e.mediaQueries || []).join(","), target: t.selector || elId, appliesTo: t.appliesTo, hits: hits.slice(0, 3).join(" ; ") || "(not on saved pages)",
  });
}
const want = process.argv[3] ? new RegExp(process.argv[3]) : /./;
for (const r of rows.filter((r) => want.test(r.type)).sort((a, b) => (a.type + a.hits).localeCompare(b.type + b.hits)))
  console.log(`${r.type.padEnd(16)} ${String(r.act).padEnd(14)} ${String(r.title).slice(0, 26).padEnd(26)} d=${r.delay ?? ""} off=${r.off} mq=${r.mq} [${r.appliesTo}] -> ${r.hits}`);
