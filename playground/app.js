// ============================================================================
// Nexa (.ngpk) Web Playground Engine
// ============================================================================

const EXAMPLES = {
  nongkrong: {
    filename: "nongkrong.ngpk",
    code: `aja_diubah tempat = "Warkop Sumringah";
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
spill("Status:", cekStatus(duit));

muter (kiye i = 1; i <= 3; i++) {
  spill("Nyruput kopi ke-" + i);
}`
  },
  patungan: {
    filename: "patungan.ngpk",
    code: `aja_diubah daftarMenu = [
  { nama: "Kopi Susu Gula Aren", harga: 15000 },
  { nama: "Mendoan Anget (1 Porsi)", harga: 10000 },
  { nama: "Es Teh Manis", harga: 5000 }
];

aja_diubah jumlahOrang = 3;

gasken hitungPatungan(items, orang) {
  kiye total = 0;
  muter (kiye i = 0; i < items.length; i++) {
    total += items[i].harga;
  }
  balikke {
    totalSemua: total,
    perOrang: Math.ceil(total / orang)
  };
}

aja_diubah hasil = hitungPatungan(daftarMenu, jumlahOrang);
spill("Total Tagihan: Rp" + hasil.totalSemua);
spill("Patungan (" + jumlahOrang + " wong): Rp" + hasil.perOrang + "/wong");`
  },
  async: {
    filename: "async_demo.ngpk",
    code: `gasken tungguBentar(ms) {
  balikke new Promise((resolve) => setTimeout(resolve, ms));
}

sambi gasken prosesPesanan() {
  jajal {
    spill("1. Nyiapna pesenan kopi...");
    enteni tungguBentar(400);
    spill("2. Nggoreng mendoan anget...");
    enteni tungguBentar(400);
    spill("3. Pesenan siap disajikan, monggo!");
  } ketangkep (err) {
    spill("Waduh ana masalah:", err.message);
  }
}

prosesPesanan();`
  },
  error_demo: {
    filename: "cek_error.ngpk",
    code: `// Contoh deteksi error nganggo basa Banyumasan
aja_diubah batas = 100;
batas = 200; // Bakal kena tegur compiler/runtime!`
  }
};

// Keyword mapping (word-boundary safe outside strings & comments)
const KEYWORD_MAP = {
  kiye: "let",
  aja_diubah: "const",
  mbok: "if",
  mbok_maning: "else if",
  ya_wis: "else",
  muter: "for",
  selagine: "while",
  mandeg: "break",
  gas_terus: "continue",
  gasken: "function",
  balikke: "return",
  yoi: "true",
  ora: "false",
  zonk: "null",
  mbuh: "undefined",
  jajal: "try",
  ketangkep: "catch",
  sambi: "async",
  enteni: "await",
  spill: "console.log"
};

// DOM Elements
const exampleSelect = document.getElementById("example-select");
const btnCheatsheet = document.getElementById("btn-cheatsheet");
const btnShare = document.getElementById("btn-share");
const btnRun = document.getElementById("btn-run");
const btnReset = document.getElementById("btn-reset");
const btnClearConsole = document.getElementById("btn-clear-console");
const cheatsheetDrawer = document.getElementById("cheatsheet-drawer");
const activeFilename = document.getElementById("active-filename");
const gutter = document.getElementById("gutter");
const editor = document.getElementById("editor");
const tabConsole = document.getElementById("tab-console");
const tabJs = document.getElementById("tab-js");
const consoleOutput = document.getElementById("console-output");
const jsOutput = document.getElementById("js-output");
const statusIndicator = document.getElementById("status-indicator");
const cursorPos = document.getElementById("cursor-pos");

let currentPresetKey = "nongkrong";
let activeWorker = null;
let executionTimer = null;

// ============================================================================
// Transpiler & Error Translator
// ============================================================================

function transpileNexaToJS(source) {
  // Tokenize strings, comments, and identifiers so keywords inside strings/comments aren't replaced
  const tokenRegex = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|\/\*[\s\S]*?\*\/|\.[a-zA-Z_$][\w$]*|\b[a-zA-Z_$][\w$]*\b)/g;

  return source.replace(tokenRegex, (token) => {
    // Ignore strings, comments, and object property access (.spill, .kiye, etc.)
    if (
      token.startsWith('"') ||
      token.startsWith("'") ||
      token.startsWith("`") ||
      token.startsWith("//") ||
      token.startsWith("/*") ||
      token.startsWith(".")
    ) {
      return token;
    }

    if (Object.prototype.hasOwnProperty.call(KEYWORD_MAP, token)) {
      return KEYWORD_MAP[token];
    }

    return token;
  });
}

function translateErrorMessage(msg) {
  if (!msg) return "Ana kesalahan ora dikenal nang kode.";
  if (msg.includes("Assignment to constant variable")) {
    return "Waduh bre! Variabel sing nganggo 'aja_diubah' kuwe ora olih diubah maning nilaine.";
  }
  if (msg.includes("is not defined")) {
    const varName = msg.split(" ")[0];
    return `Variabel utawa fungsi '${varName}' durung dideklarasikna. Jajal cek maning ketikane!`;
  }
  if (msg.includes("Unexpected token")) {
    return `Sintaks ora pas (${msg}). Cek kurung kurawal, tanda kutip, utawa titik koma.`;
  }
  if (msg.includes("Unexpected end of input")) {
    return "Blok kode durung ditutup lengkap. Kayane ana kurung '}' utawa ')' sing keri.";
  }
  return `Error: ${msg}`;
}

// ============================================================================
// URL Hash Encoding / Decoding (Share Code via URL)
// ============================================================================

function encodeCodeToHash(code) {
  const bytes = new TextEncoder().encode(code);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeCodeFromHash(hash) {
  try {
    const match = hash.match(/code=([A-Za-z0-9\-_]+)/);
    if (!match) return null;
    let base64 = match[1].replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) base64 += "=";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

// ============================================================================
// Console & Output Rendering
// ============================================================================

function clearConsole(showPlaceholder = false) {
  consoleOutput.innerHTML = "";
  if (showPlaceholder) {
    const muted = document.createElement("div");
    muted.className = "log-muted";
    muted.textContent = 'Klik "Jalankan" utawa pencet Ctrl + Enter nggo ndeleng hasil.';
    consoleOutput.appendChild(muted);
  }
}

function appendLog(args, isError = false) {
  const muted = consoleOutput.querySelector(".log-muted");
  if (muted) muted.remove();

  if (isError) {
    const errBox = document.createElement("div");
    errBox.className = "log-error-box";
    errBox.textContent = args.join(" ");
    consoleOutput.appendChild(errBox);
  } else {
    const row = document.createElement("div");
    row.className = "log-entry";

    const prefix = document.createElement("span");
    prefix.className = "log-prefix";
    prefix.textContent = ">";

    const content = document.createElement("span");
    content.textContent = args.join(" ");

    row.appendChild(prefix);
    row.appendChild(content);
    consoleOutput.appendChild(row);
  }

  consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

function updateCompiledJsPreview() {
  try {
    const compiled = transpileNexaToJS(editor.value);
    jsOutput.textContent = compiled;
  } catch (err) {
    jsOutput.textContent = `// Gagal kompilasi: ${err.message}`;
  }
}

// ============================================================================
// Sandboxed Web Worker Execution
// ============================================================================

function terminateRunningWorker() {
  if (activeWorker) {
    activeWorker.terminate();
    activeWorker = null;
  }
  if (executionTimer) {
    clearTimeout(executionTimer);
    executionTimer = null;
  }
}

function runNexaCode() {
  terminateRunningWorker();
  clearConsole(false);

  const sourceCode = editor.value;
  let compiledJs = "";

  try {
    compiledJs = transpileNexaToJS(sourceCode);
    jsOutput.textContent = compiledJs;
  } catch (err) {
    appendLog([translateErrorMessage(err.message)], true);
    statusIndicator.textContent = "Error Kompilasi";
    return;
  }

  statusIndicator.textContent = "Mlayu...";

  const workerBootstrap = `
    const formatArg = (val) => {
      if (val === null) return "zonk (null)";
      if (val === undefined) return "mbuh (undefined)";
      if (typeof val === "object") {
        try { return JSON.stringify(val); } catch { return String(val); }
      }
      return String(val);
    };

    console.log = (...args) => {
      self.postMessage({ type: "log", payload: args.map(formatArg) });
    };
    console.warn = (...args) => {
      self.postMessage({ type: "log", payload: ["[Peringatan]", ...args.map(formatArg)] });
    };
    console.error = (...args) => {
      self.postMessage({ type: "error", payload: args.map(formatArg) });
    };

    self.onmessage = async (e) => {
      try {
        const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
        const fn = new AsyncFunction(e.data);
        await fn();
        self.postMessage({ type: "done" });
      } catch (err) {
        self.postMessage({ type: "runtime_error", message: err && err.message ? err.message : String(err) });
      }
    };
  `;

  const blob = new Blob([workerBootstrap], { type: "application/javascript" });
  const workerUrl = URL.createObjectURL(blob);
  activeWorker = new Worker(workerUrl);
  URL.revokeObjectURL(workerUrl);

  // Timeout 3 detik untuk mencegah infinite loop membekukan browser
  executionTimer = setTimeout(() => {
    terminateRunningWorker();
    appendLog(["Eksekusi dihentikan otomatis (melebihi batas 3 detik). Cek perulangan 'muter' utawa 'selagine' mbok ana infinite loop!"], true);
    statusIndicator.textContent = "Timeout";
  }, 3000);

  activeWorker.onmessage = (event) => {
    const { type, payload, message } = event.data;
    if (type === "log") {
      appendLog(payload, false);
    } else if (type === "error") {
      appendLog(payload, true);
    } else if (type === "runtime_error") {
      terminateRunningWorker();
      appendLog([translateErrorMessage(message)], true);
      statusIndicator.textContent = "Error Runtime";
    } else if (type === "done") {
      terminateRunningWorker();
      if (consoleOutput.children.length === 0) {
        const info = document.createElement("div");
        info.className = "log-muted";
        info.textContent = "Program rampung tanpa output.";
        consoleOutput.appendChild(info);
      }
      statusIndicator.textContent = "Rampung";
    }
  };

  activeWorker.onerror = (err) => {
    terminateRunningWorker();
    appendLog([translateErrorMessage(err.message)], true);
    statusIndicator.textContent = "Error Sintaks";
  };

  activeWorker.postMessage(compiledJs);
}

// ============================================================================
// Editor UI Helpers (Line Numbers, Cursor, Snippets, Presets)
// ============================================================================

function updateLineNumbers() {
  const lines = editor.value.split("\n").length;
  let numbers = "";
  for (let i = 1; i <= lines; i++) {
    numbers += i + "\n";
  }
  gutter.textContent = numbers;
}

function updateCursorStatus() {
  const textBeforeCursor = editor.value.substring(0, editor.selectionStart);
  const lines = textBeforeCursor.split("\n");
  const line = lines.length;
  const col = lines[lines.length - 1].length + 1;
  cursorPos.textContent = `Ln ${line}, Col ${col}`;
}

function loadExample(key) {
  const preset = EXAMPLES[key] || EXAMPLES.nongkrong;
  currentPresetKey = key;
  activeFilename.textContent = preset.filename;
  editor.value = preset.code;
  updateLineNumbers();
  updateCursorStatus();
  updateCompiledJsPreview();
  clearConsole(true);
  statusIndicator.textContent = "Siap";
}

function insertSnippetAtCursor(snippet) {
  const start = editor.selectionStart;
  const end = editor.selectionEnd;
  const value = editor.value;
  editor.value = value.substring(0, start) + snippet + value.substring(end);
  editor.selectionStart = editor.selectionEnd = start + snippet.length;
  editor.focus();
  updateLineNumbers();
  updateCursorStatus();
  updateCompiledJsPreview();
}

// ============================================================================
// Event Listeners
// ============================================================================

editor.addEventListener("input", () => {
  updateLineNumbers();
  updateCursorStatus();
  updateCompiledJsPreview();
});

editor.addEventListener("scroll", () => {
  gutter.scrollTop = editor.scrollTop;
});

editor.addEventListener("click", updateCursorStatus);
editor.addEventListener("keyup", updateCursorStatus);

editor.addEventListener("keydown", (e) => {
  // Ctrl + Enter / Cmd + Enter to run code
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    runNexaCode();
    return;
  }

  // Tab key inserts 2 spaces
  if (e.key === "Tab") {
    e.preventDefault();
    insertSnippetAtCursor("  ");
  }
});

btnRun.addEventListener("click", runNexaCode);

btnReset.addEventListener("click", () => {
  window.history.replaceState(null, "", window.location.pathname);
  loadExample(currentPresetKey);
});

btnClearConsole.addEventListener("click", () => {
  clearConsole(true);
  statusIndicator.textContent = "Siap";
});

btnCheatsheet.addEventListener("click", () => {
  cheatsheetDrawer.classList.toggle("hidden");
  btnCheatsheet.classList.toggle("active");
});

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const snippet = chip.getAttribute("data-insert") || "";
    insertSnippetAtCursor(snippet);
  });
});

exampleSelect.addEventListener("change", (e) => {
  window.history.replaceState(null, "", window.location.pathname);
  loadExample(e.target.value);
});

// Output Tabs Switching
tabConsole.addEventListener("click", () => {
  tabConsole.classList.add("active");
  tabJs.classList.remove("active");
  consoleOutput.classList.remove("hidden");
  jsOutput.classList.add("hidden");
});

tabJs.addEventListener("click", () => {
  tabJs.classList.add("active");
  tabConsole.classList.remove("active");
  jsOutput.classList.remove("hidden");
  consoleOutput.classList.add("hidden");
  updateCompiledJsPreview();
});

// Share Code via URL Button
if (btnShare) {
  btnShare.addEventListener("click", async () => {
    const encoded = encodeCodeToHash(editor.value);
    const shareUrl = `${window.location.origin}${window.location.pathname}#code=${encoded}`;
    window.history.replaceState(null, "", `#code=${encoded}`);

    try {
      await navigator.clipboard.writeText(shareUrl);
      const originalText = btnShare.textContent;
      btnShare.textContent = "Link Tersalin!";
      btnShare.classList.add("active");
      setTimeout(() => {
        btnShare.textContent = originalText;
        btnShare.classList.remove("active");
      }, 1800);
    } catch {
      window.prompt("Salin tautan kode Nexa berikut:", shareUrl);
    }
  });
}

// ============================================================================
// Initialize Playground
// ============================================================================

const sharedCode = decodeCodeFromHash(window.location.hash);
if (sharedCode !== null) {
  activeFilename.textContent = "shared.ngpk";
  editor.value = sharedCode;
  updateLineNumbers();
  updateCursorStatus();
  updateCompiledJsPreview();
  setTimeout(runNexaCode, 150);
} else {
  loadExample("nongkrong");
}