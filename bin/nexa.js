#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { runNexa, transpileNexa, startRepl } = require("../dist/index.js");

const args = process.argv.slice(2);
const command = args[0];
const filePath = args[1];

if (!command || command === "repl") {
  startRepl("0.1.2");
} else if (command === "--help" || command === "-h") {
  console.log(`
Nexa Lang v0.1.2 - Ngoding nganggo basa Ngapak Gen Z (.ngpk)

Cara nganggo:
  nexa                      Mlebu mode interaktif (REPL)
  nexa run <file.ngpk>      Nglakokna file kode Nexa
  nexa build <file.ngpk>    Ngubah file .ngpk dadi .js
  `);
  process.exit(0);
} else {
  if (!filePath) {
    console.error("Sebutna jeneng file .ngpk-ne disit bre! Contoh: nexa run halo.ngpk");
    process.exit(1);
  }

  const resolvedPath = path.resolve(process.cwd(), filePath);

  if (!fs.existsSync(resolvedPath)) {
    console.error(`File '${filePath}' ora ketemu bre, salah ketik apa piye?`);
    process.exit(1);
  }

  const source = fs.readFileSync(resolvedPath, "utf-8");

  if (command === "run") {
    runNexa(source, resolvedPath);
  } else if (command === "build") {
    const outputJs = transpileNexa(source);
    const outPath = resolvedPath.replace(/\.ngpk$/, ".js");
    fs.writeFileSync(outPath, outputJs, "utf-8");
    console.log(`Yoi! Berhasil di-compile dadi ${path.basename(outPath)}`);
  } else {
    console.error(`Perintah '${command}' ora dikenal. Jajal 'nexa run', 'nexa build', utawa 'nexa' (REPL).`);
    process.exit(1);
  }
}