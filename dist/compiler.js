"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.transpileNexa = transpileNexa;
const parser = __importStar(require("@babel/parser"));
const traverse_1 = __importDefault(require("@babel/traverse"));
const generator_1 = __importDefault(require("@babel/generator"));
const t = __importStar(require("@babel/types"));
// 1. Kata kunci struktural yang mengubah tata bahasa (diproses di Tahap 1)
const STRUCTURAL_KEYWORDS = {
    aja_diubah: "const",
    kiye: "let",
    mbok_maning: "else if",
    mbok: "if",
    ya_wis: "else",
    muter: "for",
    selagine: "while",
    mandeg: "break",
    gas_terus: "continue",
    gasken: "function",
    balikke: "return",
    jajal: "try",
    ketangkep: "catch",
    sambi: "async",
    enteni: "await",
};
// 2. Kata kunci nilai/fungsi yang divalidasi lewat AST (diproses di Tahap 2)
const VALUE_KEYWORDS = {
    yoi: () => t.booleanLiteral(true),
    ora: () => t.booleanLiteral(false),
    zonk: () => t.nullLiteral(),
    mbuh: () => t.identifier("undefined"),
    spill: () => t.memberExpression(t.identifier("console"), t.identifier("log")),
};
function transformStructuralSyntax(sourceCode) {
    // Pisahkan string literal dan komentar agar tidak tersentuh
    const tokenRegex = /(`[\s\S]*?`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*$|\/\*[\s\S]*?\*\/)/gm;
    return sourceCode
        .split(tokenRegex)
        .map((part, index) => {
        if (index % 2 === 1)
            return part;
        let segment = part;
        for (const [ngapakWord, jsWord] of Object.entries(STRUCTURAL_KEYWORDS)) {
            // Negative lookbehind (?<!\.) mencegah penggantian setelah titik (contoh: obj.mbok)
            // Negative lookahead (?!\s*:) mencegah penggantian key objek (contoh: { kiye: 1 })
            const regex = new RegExp(`(?<!\\.)\\b${ngapakWord}\\b(?!\\s*:)`, "g");
            segment = segment.replace(regex, jsWord);
        }
        return segment;
    })
        .join("");
}
function transpileNexa(sourceCode) {
    // Tahap 1: Ubah struktur tata bahasa menjadi JS valid
    const preCompiledJs = transformStructuralSyntax(sourceCode);
    // Tahap 2: Parse menjadi Abstract Syntax Tree (AST)
    const ast = parser.parse(preCompiledJs, {
        sourceType: "module",
        allowReturnOutsideFunction: true,
    });
    // Tahap 3: Telusuri pohon AST dan ganti Identifier yang valid saja
    // Tahap 3: Telusuri pohon AST dan ganti Identifier yang valid saja
    (0, traverse_1.default)(ast, {
        Identifier(path) {
            const name = path.node.name;
            if (!(name in VALUE_KEYWORDS))
                return;
            // Cek apakah Identifier ini adalah properti objek (contoh: user.spill)
            if (t.isMemberExpression(path.parent) &&
                path.parent.property === path.node &&
                !path.parent.computed) {
                return; // Abaikan! Jangan ubah nama properti
            }
            // Cek apakah Identifier ini adalah key di dalam objek (contoh: { yoi: true })
            if (t.isObjectProperty(path.parent) &&
                path.parent.key === path.node &&
                !path.parent.computed) {
                return; // Abaikan! Jangan ubah key objek
            }
            // Cek apakah Identifier ini dipakai sebagai nama fungsi/parameter
            if (!path.isReferencedIdentifier()) {
                return;
            }
            // Ganti node AST dengan padanan JavaScript-nya
            const replacementNode = VALUE_KEYWORDS[name]();
            path.replaceWith(replacementNode);
        },
    });
    // Tahap 4: Kembalikan AST menjadi kode JavaScript bersih
    const output = (0, generator_1.default)(ast, {
        retainLines: true, // Menjaga nomor baris agar sesuai dengan file .ngpk asli
        comments: true,
    });
    return output.code;
}
