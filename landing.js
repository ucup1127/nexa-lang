const btnCopyCli = document.getElementById("btn-copy-cli");
const cliCmd = document.getElementById("cli-cmd");
const tabNgpk = document.getElementById("tab-ngpk");
const tabJs = document.getElementById("tab-js");
const codeNgpk = document.getElementById("code-ngpk");
const codeJs = document.getElementById("code-js");
const langLabel = document.getElementById("lang-label");

// Copy CLI command
btnCopyCli.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(cliCmd.textContent.trim());
    btnCopyCli.textContent = "Tersalin";
    setTimeout(() => {
      btnCopyCli.textContent = "Salin";
    }, 1500);
  } catch {
    btnCopyCli.textContent = "Gagal";
  }
});

// Switch between .ngpk source and compiled .js preview
tabNgpk.addEventListener("click", () => {
  tabNgpk.classList.add("active");
  tabJs.classList.remove("active");
  codeNgpk.classList.remove("hidden");
  codeJs.classList.add("hidden");
  langLabel.textContent = "Nexa Source";
});

tabJs.addEventListener("click", () => {
  tabJs.classList.add("active");
  tabNgpk.classList.remove("active");
  codeJs.classList.remove("hidden");
  codeNgpk.classList.add("hidden");
  langLabel.textContent = "Compiled Output";
});