const test = require("node:test");
const assert = require("node:assert/strict");
const lab = require("../js/filter-lab.js");

test("batch5 csv formula hardening", () => {
  const csv = lab.csvCell;

const payloads = ["\u200b=cmd", "\u061c+cmd", " \u200b@cmd", "\ufeff=cmd"];
for (const payload of payloads) {
  const cell = csv(payload);
  assert.ok(cell.startsWith("'") || cell.startsWith("\"'"), payload + " stayed live");
}
assert.equal(csv(-12.5), "-12.5");
assert.equal(csv("plain"), "plain");
});

test("the page carries a strict content security policy", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const m = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
  assert.ok(m, "missing CSP meta tag");
  const csp = m[1];
  for (const directive of [
    "default-src 'self'",
    "script-src 'self'",
    "connect-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'"
  ]) assert.ok(csp.includes(directive), directive);
  assert.ok(!/script-src[^;]*unsafe-inline/.test(csp), "scripts must not allow inline execution");
});
