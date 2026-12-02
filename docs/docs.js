const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const leftSidebar = document.getElementById("left-sidebar");
const sideLinks = document.querySelectorAll(".side-link");
const searchInput = document.getElementById("doc-search");
const sections = document.querySelectorAll(".article-section");
const tocList = document.getElementById("toc-list");

// 1. Generate Right-side Table of Contents automatically from H1 & H2
sections.forEach((section) => {
  const heading = section.querySelector("h1, h2");
  if (!heading) return;

  const li = document.createElement("li");
  const a = document.createElement("a");
  a.href = `#${section.id}`;
  a.textContent = heading.textContent;
  li.appendChild(a);
  tocList.appendChild(li);
});

const tocLinks = tocList.querySelectorAll("a");

// 2. Mobile Drawer Toggle
mobileMenuBtn.addEventListener("click", () => {
  leftSidebar.classList.toggle("open");
});

sideLinks.forEach((link) => {
  link.addEventListener("click", () => {
    leftSidebar.classList.remove("open");
  });
});

// 3. Copy Code Snippet
document.querySelectorAll(".copy-trigger").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const code = btn.closest(".code-card").querySelector("code").textContent;
    try {
      await navigator.clipboard.writeText(code);
      const prev = btn.textContent;
      btn.textContent = "Tersalin";
      setTimeout(() => {
        btn.textContent = prev;
      }, 1400);
    } catch {
      btn.textContent = "Gagal";
    }
  });
});

// 4. Keyboard Shortcut '/' to Focus Search
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement !== searchInput) {
    e.preventDefault();
    searchInput.focus();
  }
});

// 5. Real-time Section Filter
searchInput.addEventListener("input", (e) => {
  const query = e.target.value.toLowerCase().trim();
  sections.forEach((section) => {
    const match = !query || section.textContent.toLowerCase().includes(query);
    section.classList.toggle("hidden-by-search", !match);
  });
});

// 6. Scroll Spy for Left Sidebar & Right TOC
function updateActiveNavigation() {
  let activeId = "";
  sections.forEach((section) => {
    if (section.classList.contains("hidden-by-search")) return;
    if (window.scrollY >= section.offsetTop - 110) {
      activeId = section.id;
    }
  });

  if (!activeId && sections.length > 0) {
    activeId = sections[0].id;
  }

  sideLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
  });

  tocLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
  });
}

window.addEventListener("scroll", updateActiveNavigation, { passive: true });
updateActiveNavigation();