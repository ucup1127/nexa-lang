// === 1. PRESET KODE ===
const PRESETS = {
  nongkrong: {
    filename: "nongkrong.ngpk",
    code: `// Simulasi nongkrong nganggo Nexa (.ngpk)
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

spill("Lokasi:", tempat);
spill("Status:", cekStatus(duit));`
  },

  looping: {
    filename: "perulangan.ngpk",
    code: `// Perulangan & Array nganggo Nexa
aja_diubah menuWajib = ["Mendoan Anget", "Americano", "Es Teh Manis", "Dage Goreng"];

spill("Daftar Menu Tongkrongan:");

muter (kiye i = 0; i < menuWajib.length; i++) {
  mbok (menuWajib[i] == "Mendoan Anget") {
    spill((i + 1) + ". " + menuWajib[i] + " -> Wajib pesen!");
    gas_terus;
  }
  spill((i + 1) + ". " + menuWajib[i]);
}`
  },

  objek: {
    filename: "objek_aman.ngpk",
    code: `// Aman sekang bentrok properti objek
aja_diubah bot = {
  yoi: "Status Aktif",
  spill: gasken(pesen) {
    spill("[BOT]:", pesen);
  }
};

bot.spill(bot.yoi);`
  },

  error: {
    filename: "simulasi_error.ngpk",
    code: `// Simulasi error Ngapak Gen Z
aja_diubah kota = "Purwokerto";
spill("Kota asal:", kota);

// Baris nang ngisor kiye sengaja salah:
kota = "Banyumas";`
  }
};

// === 2. TRANSPILER NEXA -> JS ===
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
  const tokenRegex = /(`[\s\S]*?`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*$|\/\*[\s\S]*?\*\/)/gm;

  return sourceCode
    .split(tokenRegex)
    .map((part, index) => {
      if (index % 2 === 1) return part;

      let segment = part;
      for (const [ngapakWord, jsWord] of Object.entries(STRUCTURAL_KEYWORDS)) {
        const regex = new RegExp(`(?<!\\.)\\b${ngapakWord}\\b(?!\\s*:)`, "g");
        segment = segment.replace(regex, jsWord);
      }

      for (const [ngapakWord, jsWord] of Object.entries(VALUE_KEYWORDS)) {
        const regex = new RegExp(`(?<!\\.)\\b${ngapakWord}\\b(?!\\s*:)`, "g");
        segment = segment.replace(regex, jsWord);
      }

      return segment;
    })
    .join("");
}

// === 3. FORMATTER ERROR NGAPAK ===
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

// === 4. DOM & INTERAKSI ===
const editor = document.getElementById("code-editor");
const lineNumbers = document.getElementById("line-numbers");
const cursorPos = document.getElementById("cursor-pos");
const execStatus = document.getElementById("exec-status");
const activeFilename = document.getElementById("active-filename");
const consoleOutput = document.getElementById("console-output");
const jsPreview = document.getElementById("js-preview");
const presetSelect = document.getElementById("preset-select");
const btnRun = document.getElementById("btn-run");
const btnClear = document.getElementById("btn-clear");
const btnFormat = document.getElementById("btn-format");
const btnCheatsheet = document.getElementById("btn-cheatsheet");
const cheatsheetDrawer = document.getElementById("cheatsheet-drawer");
const tabConsole = document.getElementById("tab-console");
const tabJs = document.getElementById("tab-js");

function updateLineNumbers() {
  const lines = editor.value.split("\n").length;
  lineNumbers.textContent = Array.from({ length: lines }, (_, i) => i + 1).join("\n");
}

function updateCursorPosition() {
  const before = editor.value.substring(0, editor.selectionStart);
  const lines = before.split("\n");
  cursorPos.textContent = `Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}`;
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

function appendLog(text, type = "log") {
  if (type === "error") {
    const errDiv = document.createElement("div");
    errDiv.className = "log-error-box";
    errDiv.textContent = text;
    consoleOutput.appendChild(errDiv);
  } else if (type === "muted") {
    const mutedDiv = document.createElement("div");
    mutedDiv.className = "log-muted";
    mutedDiv.textContent = text;
    consoleOutput.appendChild(mutedDiv);
  } else {
    const row = document.createElement("div");
    row.className = "log-entry";

    const prefix = document.createElement("span");
    prefix.className = "log-prefix";
    prefix.textContent = "›";

    const content = document.createElement("span");
    content.textContent = text;

    row.appendChild(prefix);
    row.appendChild(content);
    consoleOutput.appendChild(row);
  }

  consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

function switchTab(target) {
  if (target === "js") {
    jsPreview.textContent = transpileNexa(editor.value);
    consoleOutput.classList.add("hidden");
    jsPreview.classList.remove("hidden");
    tabConsole.classList.remove("active");
    tabJs.classList.add("active");
  } else {
    jsPreview.classList.add("hidden");
    consoleOutput.classList.remove("hidden");
    tabJs.classList.remove("active");
    tabConsole.classList.add("active");
  }
}

function executeNexaCode() {
  switchTab("console");
  consoleOutput.innerHTML = "";

  const source = editor.value;
  if (!source.trim()) {
    appendLog("Editor kosong.", "muted");
    execStatus.textContent = "Kosong";
    return;
  }

  const startTime = performance.now();

  try {
    const compiledJs = transpileNexa(source);
    jsPreview.textContent = compiledJs;

    const customConsole = {
      log: (...args) => appendLog(args.map(formatValue).join(" ")),
      warn: (...args) => appendLog("[WARN] " + args.map(formatValue).join(" ")),
      error: (...args) => appendLog(args.map(formatValue).join(" "), "error")
    };

    const runFn = new Function("console", compiledJs);
    runFn(customConsole);

    const elapsed = (performance.now() - startTime).toFixed(1);
    execStatus.textContent = `Sukses (${elapsed} ms)`;

    if (consoleOutput.children.length === 0) {
      appendLog("Selesai tanpa output konsol.", "muted");
    }
  } catch (err) {
    appendLog(formatNgapakError(err), "error");
    execStatus.textContent = "Error";
  }
}

// Insert snippet at cursor from quick reference chips
document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const snippet = chip.getAttribute("data-insert").replace(/\\n/g, "\n");
    const start = editor.selectionStart;
    const end = editor.selectionEnd;

    editor.value = editor.value.substring(0, start) + snippet + editor.value.substring(end);
    editor.focus();
    editor.selectionStart = editor.selectionEnd = start + snippet.length;
    updateLineNumbers();
    updateCursorPosition();
  });
});

// Event Listeners
editor.addEventListener("input", () => {
  updateLineNumbers();
  updateCursorPosition();
  if (!jsPreview.classList.contains("hidden")) {
    jsPreview.textContent = transpileNexa(editor.value);
  }
});

editor.addEventListener("scroll", () => {
  lineNumbers.scrollTop = editor.scrollTop;
});

editor.addEventListener("click", updateCursorPosition);
editor.addEventListener("keyup", updateCursorPosition);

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
  const preset = PRESETS[e.target.value];
  if (!preset) return;
  activeFilename.textContent = preset.filename;
  editor.value = preset.code;
  updateLineNumbers();
  updateCursorPosition();
  executeNexaCode();
});

btnFormat.addEventListener("click", () => {
  const preset = PRESETS[presetSelect.value];
  if (!preset) return;
  editor.value = preset.code;
  updateLineNumbers();
  updateCursorPosition();
  executeNexaCode();
});

btnCheatsheet.addEventListener("click", () => {
  cheatsheetDrawer.classList.toggle("hidden");
  btnCheatsheet.classList.toggle("active");
});

tabConsole.addEventListener("click", () => switchTab("console"));
tabJs.addEventListener("click", () => switchTab("js"));
btnRun.addEventListener("click", executeNexaCode);
btnClear.addEventListener("click", () => {
  consoleOutput.innerHTML = "";
  appendLog("Konsol dibersihkan.", "muted");
});

// Load initial preset
editor.value = PRESETS.nongkrong.code;
updateLineNumbers();
executeNexaCode();