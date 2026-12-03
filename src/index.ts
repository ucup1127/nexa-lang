import vm from "node:vm";
import { transpileNexa } from "./compiler";
import { formatNgapakError } from "./errors";

export { transpileNexa, formatNgapakError };

export function runNexa(sourceCode: string, filename = "program.ngpk"): void {
  try {
    const jsCode = transpileNexa(sourceCode);
    const context = vm.createContext({
      console,
      setTimeout,
      setInterval,
      clearTimeout,
      clearInterval,
      fetch,
      require,
      process,
    });

    vm.runInContext(jsCode, context, { filename });
  } catch (err) {
    console.error("\n[NEXA ERROR] ❌");
    console.error(formatNgapakError(err));
    process.exit(1);
  }
}
export { startRepl } from "./repl";