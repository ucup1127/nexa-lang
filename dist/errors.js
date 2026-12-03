"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatNgapakError = formatNgapakError;
function formatNgapakError(error) {
    if (!(error instanceof Error)) {
        return `Waduh ana error misterius kiye bre: ${String(error)}`;
    }
    const msg = error.message;
    if (error instanceof SyntaxError) {
        if (msg.includes("Unexpected end of input")) {
            return "Waduh rika kelalen nutup kurung '}' utawa ')' nang mburi bre, cek maning!";
        }
        if (msg.includes("Unexpected token")) {
            return `Salah nulis simbol utawa sintaks kiye (${msg}). Dijajal dicek maning!`;
        }
        return `Sintaks-e ana sing ora pas bre: ${msg}`;
    }
    if (error instanceof ReferenceError) {
        const varName = msg.split(" ")[0];
        return `Variabel '${varName}' urung digawe nganggo 'kiye' utawa 'aja_diubah', aja ujug-ujug diceluk!`;
    }
    if (error instanceof TypeError) {
        if (msg.includes("Assignment to constant variable")) {
            return "Wis diomongi 'aja_diubah', malah diganti nilaine. Piye sih rika!";
        }
        return `Ora nyambung kiye tipe datane bre (${msg}), dicek maning!`;
    }
    return `Error pas mlaku: ${msg}`;
}
