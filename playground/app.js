let activeWorker = null;
let executionTimer = null;

function executeNexaCode() {
  switchTab("console");
  consoleOutput.innerHTML = "";

  // Hentikan eksekusi sebelumnya jika masih berjalan
  if (activeWorker) {
    activeWorker.terminate();
    activeWorker = null;
  }
  clearTimeout(executionTimer);

  const source = editor.value;
  if (!source.trim()) {
    appendLog("Editor kosong.", "muted");
    execStatus.textContent = "Kosong";
    return;
  }

  const startTime = performance.now();
  execStatus.textContent = "Mlaku...";

  let compiledJs = "";
  try {
    compiledJs = transpileNexa(source);
    jsPreview.textContent = compiledJs;
  } catch (err) {
    appendLog(formatNgapakError(err), "error");
    execStatus.textContent = "Syntax Error";
    return;
  }

  // Buat isolasi Web Worker di memori (tanpa akses DOM / localStorage)
  const workerScript = `
    const formatVal = (v) => {
      if (typeof v === "object" && v !== null) {
        try { return JSON.stringify(v, null, 2); } catch { return String(v); }
      }
      return String(v);
    };

    const customConsole = {
      log: (...args) => self.postMessage({ type: "log", data: args.map(formatVal).join(" ") }),
      warn: (...args) => self.postMessage({ type: "warn", data: "[WARN] " + args.map(formatVal).join(" ") }),
      error: (...args) => self.postMessage({ type: "error", data: args.map(formatVal).join(" ") })
    };

    self.onmessage = function(e) {
      try {
        const fn = new Function("console", e.data);
        fn(customConsole);
        self.postMessage({ type: "done" });
      } catch (err) {
        self.postMessage({
          type: "runtime_error",
          name: err.name || "Error",
          message: err.message || String(err)
        });
      }
    };
  `;

  const blob = new Blob([workerScript], { type: "application/javascript" });
  const workerUrl = URL.createObjectURL(blob);
  activeWorker = new Worker(workerUrl);

  // Proteksi Infinite Loop: matikan paksa jika lebih dari 2000 ms (2 detik)
  executionTimer = setTimeout(() => {
    if (activeWorker) {
      activeWorker.terminate();
      activeWorker = null;
      appendLog(
        "Waduh kelamaan muter-muter kiye bre (lewat 2 detik)! Dicek maning 'muter' utawa 'selagine'-ne, mbok ana infinite loop.",
        "error"
      );
      execStatus.textContent = "Timeout (2s)";
      URL.revokeObjectURL(workerUrl);
    }
  }, 2000);

  activeWorker.onmessage = (e) => {
    const msg = e.data;

    if (msg.type === "log") {
      appendLog(msg.data);
    } else if (msg.type === "warn") {
      appendLog(msg.data);
    } else if (msg.type === "error") {
      appendLog(msg.data, "error");
    } else if (msg.type === "runtime_error") {
      clearTimeout(executionTimer);
      const errObj = new Error(msg.message);
      errObj.name = msg.name;
      if (msg.name === "SyntaxError") Object.setPrototypeOf(errObj, SyntaxError.prototype);
      if (msg.name === "ReferenceError") Object.setPrototypeOf(errObj, ReferenceError.prototype);
      if (msg.name === "TypeError") Object.setPrototypeOf(errObj, TypeError.prototype);

      appendLog(formatNgapakError(errObj), "error");
      execStatus.textContent = "Error";
      activeWorker.terminate();
      activeWorker = null;
      URL.revokeObjectURL(workerUrl);
    } else if (msg.type === "done") {
      clearTimeout(executionTimer);
      const elapsed = (performance.now() - startTime).toFixed(1);
      execStatus.textContent = `Sukses (${elapsed} ms)`;

      if (consoleOutput.children.length === 0) {
        appendLog("Selesai tanpa output konsol.", "muted");
      }
      activeWorker.terminate();
      activeWorker = null;
      URL.revokeObjectURL(workerUrl);
    }
  };

  activeWorker.postMessage(compiledJs);
}