(() => {
  const root = document.documentElement;
  const LANG_KEY = "homepage_lang";
  const THEME_KEY = "homepage_theme";

  function applyLang(lang) {
    const normalized = lang === "zh" ? "zh" : "en";
    root.dataset.lang = normalized;
    root.lang = normalized === "zh" ? "zh-CN" : "en";
    const title = root.dataset[normalized === "zh" ? "titleZh" : "titleEn"];
    if (title) document.title = title;
    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) {
      langBtn.textContent = normalized === "zh" ? "EN" : "中文";
      langBtn.setAttribute(
        "aria-label",
        normalized === "zh" ? "Switch to English" : "切换到中文"
      );
    }
  }

  function applyTheme(theme) {
    const normalized = theme === "dark" ? "dark" : "light";
    root.dataset.theme = normalized;
    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.setAttribute(
        "aria-label",
        normalized === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }

  let toastTimer = null;
  function showToast(enMsg, zhMsg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = root.dataset.lang === "zh" ? zhMsg : enMsg;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 1900);
  }

  async function copyText(text, enMsg, zhMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(enMsg, zhMsg);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      showToast(enMsg, zhMsg);
    }
  }

  // Sync button labels with initial head-script state
  applyLang(root.dataset.lang || "en");
  applyTheme(root.dataset.theme || "light");

  // Language switcher
  const langToggle = document.getElementById("lang-toggle");
  if (langToggle) {
    langToggle.addEventListener("click", () => {
      const next = root.dataset.lang === "zh" ? "en" : "zh";
      try {
        localStorage.setItem(LANG_KEY, next);
      } catch {}
      applyLang(next);
    });
  }

  // Theme switcher
  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {}
      applyTheme(next);
    });
  }

  // Mobile nav drawer
  const menuToggle = document.getElementById("menu-toggle");
  const navRight = document.getElementById("nav-right");
  if (menuToggle && navRight) {
    menuToggle.addEventListener("click", () => {
      const open = navRight.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    navRight.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navRight.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Copyable email pill (middle/right or normal click with copy option)
  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const email = btn.getAttribute("data-copy-email");
      if (!email) return;
      e.preventDefault();
      copyText(email, `Copied ${email}`, `已复制邮箱 ${email}`);
    });
  });

  // BibTeX toggles and copy buttons
  document.querySelectorAll("[data-bibtex-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-bibtex-target");
      const drawer = id ? document.getElementById(id) : null;
      if (!drawer) return;
      const isHidden = drawer.hasAttribute("hidden");
      if (isHidden) {
        drawer.removeAttribute("hidden");
        btn.setAttribute("aria-expanded", "true");
      } else {
        drawer.setAttribute("hidden", "");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  });

  document.querySelectorAll("[data-copy-bibtex]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-copy-bibtex");
      const code = id ? document.getElementById(id) : null;
      if (!code) return;
      copyText(code.textContent || "", "BibTeX copied", "已复制 BibTeX");
    });
  });

  // Subtle active anchor highlighting on scroll
  const sections = [...document.querySelectorAll("section[id]")];
  const anchorLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  if (sections.length && anchorLinks.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          anchorLinks.forEach((a) => {
            a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-25% 0px -65% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
  }
})();
