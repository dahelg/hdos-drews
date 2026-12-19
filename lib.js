"use strict";

const data = require("./data.json");
const pkg = require("./package.json");

const LANGS = ["en", "de"];
const HELP = `Usage: npx hdos-drews [options]

Options:
  --lang <en|de>  language of the output (default: en)
  --de            short for --lang de
  --json          print the profile as JSON
  --no-color      plain output without colours
  -v, --version   print the version
  -h, --help      print this help
`;

function parseArgs(argv) {
  const options = { lang: "en", json: false, color: undefined, help: false, version: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") options.json = true;
    else if (arg === "--no-color") options.color = false;
    else if (arg === "--color") options.color = true;
    else if (arg === "--de") options.lang = "de";
    else if (arg === "-h" || arg === "--help") options.help = true;
    else if (arg === "-v" || arg === "--version") options.version = true;
    else if (arg === "--lang" || arg.startsWith("--lang=")) {
      const value = arg === "--lang" ? argv[(i += 1)] : arg.slice("--lang=".length);
      if (!LANGS.includes(value)) return { error: `Unknown language: ${value ?? ""}. Use en or de.` };
      options.lang = value;
    } else return { error: `Unknown option: ${arg}` };
  }
  return { options };
}

/** Colours only for a terminal, never when NO_COLOR is set (https://no-color.org) or TERM is dumb. */
function useColor(option, env, isTTY) {
  if (option !== undefined) return option;
  if (env.NO_COLOR !== undefined && env.NO_COLOR !== "") return false;
  if (env.FORCE_COLOR !== undefined && env.FORCE_COLOR !== "0") return true;
  return Boolean(isTTY) && env.TERM !== "dumb";
}

function profile(lang) {
  const text = data[lang];
  return {
    name: data.name,
    role: text.role,
    location: data.location,
    tagline: text.tagline,
    focus: text.focus,
    offer: text.offer,
    contact: text.contactUrl,
    links: data.links,
    version: pkg.version,
  };
}

function wrap(text, width, indent) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && (line + " " + word).length > width) { lines.push(line); line = word; }
    else line = line ? line + " " + word : word;
  }
  if (line) lines.push(line);
  return lines.map(l => indent + l).join("\n");
}

function render(lang, color) {
  const text = data[lang];
  const paint = (code, s) => (color ? `\u001b[${code}m${s}\u001b[0m` : s);
  const bold = s => paint("1", s);
  const dim = s => paint("2", s);
  const accent = s => paint("36", s);
  const out = [];
  out.push("");
  out.push(`  ${bold(data.name)}  ${dim("·")}  ${accent(text.role)}  ${dim("·")}  ${data.location}`);
  out.push("");
  out.push(wrap(text.tagline, 72, "  "));
  out.push("");
  out.push(`  ${bold(text.focusTitle)}`);
  for (const item of text.focus) {
    out.push(`  ${accent(item.title)}`);
    out.push(wrap(item.text, 68, "    "));
    out.push(`    ${dim(item.url)}`);
  }
  out.push("");
  out.push(`  ${bold(text.offerTitle)}`);
  out.push(wrap(text.offer, 72, "  "));
  out.push(`  ${text.contactLabel}: ${accent(text.contactUrl)}`);
  out.push("");
  out.push(`  ${bold(text.linksTitle)}`);
  const pad = Math.max(...data.links.map(link => link.label.length));
  for (const link of data.links) out.push(`  ${link.label.padEnd(pad)}  ${dim(link.url)}`);
  out.push("");
  return out.join("\n");
}

function run(argv, env, isTTY) {
  const parsed = parseArgs(argv);
  if (parsed.error) return { code: 2, stderr: `${parsed.error}\n\n${HELP}` };
  const { options } = parsed;
  if (options.help) return { code: 0, stdout: HELP };
  if (options.version) return { code: 0, stdout: `${pkg.version}\n` };
  if (options.json) return { code: 0, stdout: `${JSON.stringify(profile(options.lang), null, 2)}\n` };
  return { code: 0, stdout: `${render(options.lang, useColor(options.color, env, isTTY))}\n` };
}

module.exports = { HELP, parseArgs, profile, render, run, useColor };
