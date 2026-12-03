import * as readline from "node:readline";
import * as vm from "node:vm";
import { transpileNexa } from "./index";

export function startRepl(version = "0.1.2"): void {
  console.log(`\nNexa Lang v${version} — Interactive Ngapak REPL`);
  console.log('Ketik kode Nexa langsung, utawa ketik ".tulung" nggo bantuan & ".metu" nggo keluar.\n');

  const sandbox: Record<string, unknown> = {
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    Buffer,
    process,
    Math,
    Date,
    JSON,
    Promise,
  };

  const context = vm.createContext(sandbox);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: "nexa> ",
  });

  let buffer = "";

  rl.prompt();

  rl.on("line", (line: string) => {
    const trimmed = line.trim();

    if (!buffer && trimmed.startsWith(".")) {
      if (trimmed === ".metu" || trimmed === ".exit") {
        console.log("Suwun bre, ati-ati nang dalan!");
        rl.close();
        return;
      }
      if (trimmed === ".tulung" || trimmed === ".help") {
        console.log("Perintah REPL Nexa:");
        console.log("  .tulung   Nampilna daftar bantuan kiye");
        console.log("  .resik    Mbusak memori variabel sesi saiki");
        console.log("  .metu     Metu sekang mode interaktif\n");
        rl.prompt();
        return;
      }
      if (trimmed === ".resik" || trimmed === ".clear") {
        const builtins = new Set([
          "console", "setTimeout", "clearTimeout", "setInterval", "clearInterval",
          "Buffer", "process", "Math", "Date", "JSON", "Promise"
        ]);
        for (const key of Object.keys(sandbox)) {
          if (!builtins.has(key)) {
            delete sandbox[key];
          }
        }
        console.log("Memori variabel wis diresiki.\n");
        rl.prompt();
        return;
      }
    }

    buffer += (buffer ? "\n" : "") + line;

    const openBraces = (buffer.match(/\{/g) || []).length - (buffer.match(/\}/g) || []).length;
    const openParens = (buffer.match(/\(/g) || []).length - (buffer.match(/\)/g) || []).length;

    if (openBraces > 0 || openParens > 0) {
      rl.setPrompt("...   ");
      rl.prompt();
      return;
    }

    const codeToRun = buffer.trim();
    buffer = "";
    rl.setPrompt("nexa> ");

    if (!codeToRun) {
      rl.prompt();
      return;
    }

    try {
      const compiledJs = transpileNexa(codeToRun);
      const result = vm.runInContext(compiledJs, context, {
        filename: "repl.ngpk",
      });

      if (result !== undefined) {
        console.log(result);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`Waduh error bre: ${msg}`);
    }

    rl.prompt();
  });

  rl.on("close", () => {
    process.exit(0);
  });
}