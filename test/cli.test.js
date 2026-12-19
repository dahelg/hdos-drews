"use strict";

const assert = require("node:assert/strict");
const { execFileSync, spawnSync } = require("node:child_process");
const path = require("node:path");
const { test } = require("node:test");
const data = require("../data.json");
const pkg = require("../package.json");
const { render, run, useColor } = require("../lib.js");

const bin = path.join(__dirname, "..", "index.js");
const ESC = "\u001b[";

test("plain output has no escape codes and names every focus area and link", () => {
  for (const lang of ["en", "de"]) {
    const text = render(lang, false);
    assert.ok(!text.includes(ESC));
    assert.ok(text.includes(data.name));
    for (const item of data[lang].focus) assert.ok(text.includes(item.title) && text.includes(item.url));
    for (const link of data.links) assert.ok(text.includes(link.url));
    for (const line of text.split("\n")) assert.ok(line.length <= 80, `line too long: ${line}`);
  }
});

test("colour is used only when asked for or on a terminal", () => {
  assert.equal(useColor(undefined, {}, true), true);
  assert.equal(useColor(undefined, {}, false), false);
  assert.equal(useColor(undefined, { NO_COLOR: "1" }, true), false);
  assert.equal(useColor(undefined, { TERM: "dumb" }, true), false);
  assert.equal(useColor(undefined, { FORCE_COLOR: "1" }, false), true);
  assert.equal(useColor(false, { FORCE_COLOR: "1" }, true), false);
  assert.ok(render("en", true).includes(ESC));
});

test("--json prints the profile and nothing else", () => {
  const out = execFileSync(process.execPath, [bin, "--json", "--lang", "de"], { encoding: "utf8" });
  const profile = JSON.parse(out);
  assert.equal(profile.name, data.name);
  assert.equal(profile.version, pkg.version);
  assert.equal(profile.focus.length, 4);
  assert.equal(profile.contact, data.de.contactUrl);
  assert.deepEqual(profile.links, data.links);
});

test("a pipe gets plain text, also without --no-color", () => {
  const out = execFileSync(process.execPath, [bin], { encoding: "utf8", env: { PATH: process.env.PATH } });
  assert.ok(!out.includes(ESC));
  assert.ok(out.includes("Helge Drews"));
});

test("unknown options fail with exit code 2 and the help text", () => {
  const result = spawnSync(process.execPath, [bin, "--nope"], { encoding: "utf8" });
  assert.equal(result.status, 2);
  assert.equal(result.stdout, "");
  assert.ok(result.stderr.includes("Unknown option: --nope"));
  assert.equal(run(["--lang", "fr"], {}, false).code, 2);
});

test("--version and --help", () => {
  assert.equal(run(["--version"], {}, false).stdout, `${pkg.version}\n`);
  assert.ok(run(["-h"], {}, false).stdout.startsWith("Usage: npx hdos-drews"));
});

test("the profile carries no private contact data and only https links", () => {
  const all = JSON.stringify(data);
  assert.ok(!/@[a-z0-9-]+\.[a-z]{2,}/i.test(all), "no e-mail address");
  assert.ok(!/\+?\d[\d /-]{7,}\d/.test(all), "no phone number");
  for (const url of all.match(/https?:\/\/[^"]+/g)) assert.ok(url.startsWith("https://"));
});
