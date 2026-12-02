// === 1. CONTOH KODE PRESET ===
const PRESETS = {
  nongkrong: `// Simulasi nongkrong nganggo Nexa (.ngpk)
aja_diubah tempat = "Warkop Sumringah";
kiye duit = 25000;

gasken cekStatus(saldo) {
  mbok (saldo >= 20000) {
    balikke "Aman pol, gas pesen kopi karo mendoan!";
  } mbok_maning (saldo >= 10000) {
    balikke "Cukup nggo es kopi tok, aja kemaruk.";
  } ya_wis {
    balikke "Zonk bre, balik bae wis!";
  }
}

spill("Lokasi: " + tempat);
spill("Status: " + cekStatus(duit));`,

  looping: `// Perulangan & Array nganggo Nexa
aja_diubah menuWajib = ["Mendoan Anget", "Americano", "Es Teh Manis", "Dage Goreng"];

spill("=== Daftar Menu Tongkrongan ===");

muter (kiye i = 0; i < menuWajib.length; i++) {
  mbok (menuWajib[i] == "Mendoan Anget") {
    spill((i + 1) + ". " + menuWajib[i] + " -> Menu wajib kiye, yoi banget!");
    gas_terus;
  }
  spill((i + 1) + ". " + menuWajib[i]);
}`,

  objek: `// Bukti aman sekang tabrakan nama properti objek
aja_diubah bot = {
  yoi: "Status Aktif",
  spill: gasken(pesen) {
    spill("[BOT LOG]: " + pesen);
  }
};

bot.spill(bot.yoi);`,

  error: `// Jajal error: ngubah variabel 'aja_diubah'
aja_diubah kota = "Purwokerto";
spill("Kota asal: " + kota);

// Baris nang ngisor kiye bakal memicu error Ngapak:
kota = "Banyumas";`
};

// === 2. ENGINE TRANSPILER NEXA -> JAVASCRIPT ===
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
  enteni: "await"
};

const VALUE_KEYWORDS = {
  yoi: "true",
  ora: "false",
  zonk: "null",
  mbuh: "undefined",
  spill: "console.log"
};

function transpileNexa(sourceCode) {
  // Pisahkan string literal dan komentar agar tidak ikut ter-replace
  const tokenRegex = /(`[\s\S]*?`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*$|\/\*[\s\S]*?\*\/)/gm;

  return sourceCode
    .split(tokenRegex)
    .map((part, index) => {
      if (index % 2 === 1) return part;

      let segment = part;

      // Ganti kata kunci struktural (abaikan setelah titik atau sebelum titik dua)
      for (const [ngapakWord, jsWord] of Object.entries(STRUCTURAL_KEYWORDS)) {
        const regex = new RegExp(`(?<!\\.)\\b${ngapakWord}\\b(?!\\s*:)`, "g");
        segment = segment.replace(regex, jsWord);
      }

      // Ganti kata kunci nilai/fungsi (abaikan jika menjadi properti objek atau key objek)
      for (const [ngapakWord, jsWord] of Object.entries(VALUE_KEYWORDS)) {
        const regex = new RegExp(`(?<!\\.)\\b${ngapakWord}\\b(?!\\s*:)`, "g");
        segment = segment.replace(regex, jsWord);
      }

      return segment;
    })
    .join("");
}

// === 3. PENERJEMAH PESAN ERROR NGAPAK GEN Z ===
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

// === 4. INISIALISASI DOM & INTERAKSI UI ===
const editor = document.getElementById("code-editor");
const lineNumbers = document.getElementById("line-numbers");
const cursorPos = document.getElementById("cursor-pos");
const consoleOutput = document.getElementById("console-output");
const jsPreview = document.getElementById("js-preview");
const outputTitle = document.getElementById("output-title");
const presetSelect = document.getElementById("preset-select");
const btnRun = document.getElementById("btn-run");
const btnClear = document.getElementById("btn-clear");
const btnToggleJs = document.getElementById("btn-toggle-js");

let showingJs = false;

function updateLineNumbers() {
  const lines = editor.value.split("\n").length;
  lineNumbers.textContent = Array.from({ length: lines }, (_, i) => i + 1).join("\n");
}

function updateCursorPosition() {
  const textBeforeCursor = editor.value.substring(0, editor.selectionStart);
  const lines = textBeforeCursor.split("\n");
  const currentLine = lines.length;
  const currentCol = lines[lines.length - 1].length + 1;
  cursorPos.textContent = `Baris ${currentLine}, Kolom ${currentCol}`;
}

function appendLog(text, type = "normal") {
  const div = document.createElement("div");
  div.className = type === "error" ? "log-error" : type === "system" ? "log-line log-system" : "log-line";
  div.textContent = text;
  consoleOutput.appendChild(div);
  consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

function formatValue(val) {
  if (typeof val === "object" && val !== null) {
    try {
      return JSON.stringify(val, null, 2);
    } catch {
      return String(val);
    }
  }
  return String(val);
}

function executeNexaCode() {
  // Jika sedang melihat preview JS, kembalikan ke tampilan konsol
  if (showingJs) {
    toggleOutputView();
  }

  consoleOutput.innerHTML = "";
  const source = editor.value;

  if (!source.trim()) {
    appendLog("Editore esih kosong bre, diisi kode disit!", "system");
    return;
  }

  try {
    const compiledJs = transpileNexa(source);
    jsPreview.textContent = compiledJs;

    // Sandbox console kustom untuk menangkap output spill()
    const customConsole = {
      log: (...args) => appendLog(args.map(formatValue).join(" ")),
      warn: (...args) => appendLog("[PERINGATAN] " + args.map(formatValue).join(" ")),
      error: (...args) => appendLog("[ERROR] " + args.map(formatValue).join(" "), "error")
    };

    const runFn = new Function("console", compiledJs);
    runFn(customConsole);

    if (consoleOutput.children.length === 0) {
      appendLog("Kode sukses mlaku tanpa output (aja kelalen nganggo 'spill()' nek pengin nampilna hasil).", "system");
    }
  } catch (err) {
    appendLog(`[NEXA ERROR] ${formatNgapakError(err)}`, "error");
  }
}

function toggleOutputView() {
  showingJs = !showingJs;
  if (showingJs) {
    jsPreview.textContent = transpileNexa(editor.value);
    consoleOutput.classList.add("hidden");
    jsPreview.classList.remove("hidden");
    outputTitle.textContent = "HASIL TRANSPILE JAVASCRIPT (.js)";
    btnToggleJs.textContent = "Bali maring Konsol";
  } else {
    jsPreview.classList.add("hidden");
    consoleOutput.classList.remove("hidden");
    outputTitle.textContent = "KONSOL OUTPUT";
    btnToggleJs.textContent = "Lihat Output JS";
  }
}

// Event Listeners
editor.addEventListener("input", () => {
  updateLineNumbers();
  updateCursorPosition();
  if (showingJs) {
    jsPreview.textContent = transpileNexa(editor.value);
  }
});

editor.addEventListener("scroll", () => {
  lineNumbers.scrollTop = editor.scrollTop;
});

editor.addEventListener("click", updateCursorPosition);
editor.addEventListener("keyup", updateCursorPosition);

// Dukungan tombol Tab & Ctrl+Enter di dalam textarea
editor.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    executeNexaCode();
    return;
  }

  if (e.key === "Tab") {
    e.preventDefault();
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    editor.value = editor.value.substring(0, start) + "  " + editor.value.substring(end);
    editor.selectionStart = editor.selectionEnd = start + 2;
    updateLineNumbers();
    updateCursorPosition();
  }
});

presetSelect.addEventListener("change", (e) => {
  const selected = e.target.value;
  if (PRESETS[selected]) {
    editor.value = PRESETS[selected];
    updateLineNumbers();
    updateCursorPosition();
    executeNexaCode();
  }
});

btnRun.addEventListener("click", executeNexaCode);
btnToggleJs.addEventListener("click", toggleOutputView);
btnClear.addEventListener("click", () => {
  consoleOutput.innerHTML = "";
  appendLog("Konsol wis resik.", "system");
});

// Muat preset pertama saat halaman dibuka
editor.value = PRESETS.nongkrong;
updateLineNumbers();
executeNexaCode();