"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatNgapakError = exports.transpileNexa = void 0;
exports.runNexa = runNexa;
const node_vm_1 = __importDefault(require("node:vm"));
const compiler_1 = require("./compiler");
Object.defineProperty(exports, "transpileNexa", { enumerable: true, get: function () { return compiler_1.transpileNexa; } });
const errors_1 = require("./errors");
Object.defineProperty(exports, "formatNgapakError", { enumerable: true, get: function () { return errors_1.formatNgapakError; } });
function runNexa(sourceCode, filename = "program.ngpk") {
    try {
        const jsCode = (0, compiler_1.transpileNexa)(sourceCode);
        const context = node_vm_1.default.createContext({
            console,
            setTimeout,
            setInterval,
            clearTimeout,
            clearInterval,
            fetch,
            require,
            process,
        });
        node_vm_1.default.runInContext(jsCode, context, { filename });
    }
    catch (err) {
        console.error("\n[NEXA ERROR] ❌");
        console.error((0, errors_1.formatNgapakError)(err));
        process.exit(1);
    }
}
