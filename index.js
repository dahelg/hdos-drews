#!/usr/bin/env node
"use strict";

const { run } = require("./lib.js");

const result = run(process.argv.slice(2), process.env, process.stdout.isTTY);
if (result.stdout) process.stdout.write(result.stdout);
if (result.stderr) process.stderr.write(result.stderr);
process.exitCode = result.code;
