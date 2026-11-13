// Convert Webflow page CSS into token-contract CSS for the Astro repo.
import fs from "node:fs";
const [, , inFile, outFile, tokOut] = process.argv;
let css = fs.readFileSync(inFile, "utf8");
// drop :root var block (lives in tokens.css)
css = css.replace(/:root\s*\{[^}]*\}/, "");
const tier1 = { "#333333": "--text", "#ca914b": "--main-dark", "#fff7e7": "--main-light", "#ffffff": "--white", "#fffdf8": "--main-soft", "#0d0d0d": "--cta", "#d8b282": "--main", "#fffdf880": "--main-soft-o50", "#ffffffd9": "--white-o85", "#0000001a": "--shadow", "#00000080": "--overlay-color", "#d9ae7980": "--main-o50", "#000000": "--cta-hover", "#d1d1d1": "--light-grey" };
const named = { red: "#ff0000", white: "#ffffff", black: "#000000" };
const norm = (h) => { let x = h.slice(1).toLowerCase(); if (x.length === 3 || x.length === 4) x = [...x].map((c) => c + c).join(""); return "#" + x; };
const extra = new Map();
const tokenFor = (hex) => {
  const n = norm(hex);
  if (n === "#00000000") return "transparent";
  if (tier1[n] && n !== "#000000") return `var(${tier1[n]})`;
  const name = `--wf-${n.slice(1)}`;
  extra.set(name, n);
  return `var(${name})`;
};
// replace hex literals (not inside url())
css = css.replace(/url\([^)]*\)|#[0-9a-fA-F]{3,8}\b/g, (m) => (m.startsWith("url(") ? m : tokenFor(m)));
// named colors in color-ish declarations
css = css.replace(/((?:color|background(?:-color)?|border(?:-[a-z]+)*|outline(?:-color)?|fill|stroke|box-shadow|text-shadow)\s*:[^;{}]*)/g, (decl) =>
  decl.replace(/(?<![-\w])(red|white|black)\b/g, (w) => tokenFor(named[w])));
// transitions
const dur = { "0.2s": "var(--motion-duration-base)", ".2s": "var(--motion-duration-base)", "0.3s": "var(--motion-duration-slow)", ".3s": "var(--motion-duration-slow)", "0.15s": "var(--motion-duration-fast)" };
css = css.replace(/((?:transition|animation)[a-z-]*\s*:[^;{}]*)/g, (decl) => decl.replace(/\b\d*\.?\d+m?s\b/g, (d) => dur[d] ?? (() => { throw new Error("unmapped duration " + d); })()));
// w-node ids -> classes
css = css.replace(/#office-hours\.w-node-/g, ".w-node-").replace(/#w-node-/g, ".w-node-");
// local asset paths
css = css.replace(/url\((?:"|')?https:\/\/cdn\.prod\.website-files\.com\/[^/]+\/[0-9a-f]+_([^)"']+)(?:"|')?\)/g, (_, f) => `url(/images/site/${decodeURIComponent(f)})`);
fs.writeFileSync(outFile, css);
fs.writeFileSync(tokOut, [...extra].sort().map(([k, v]) => `  ${k}: ${v};`).join("\n") + "\n");
console.log("extra tokens", extra.size);
