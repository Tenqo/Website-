(() => {
  const root = document.documentElement;
  const header = document.querySelector("header.wrap.nav");
  const links = header?.querySelector(".nav-links");
  if (!header || !links || !window.matchMedia("(min-width: 501px) and (hover: hover)").matches) return;

  const preview = document.createElement("aside");
  preview.className = "nav-page-preview";
  preview.hidden = true;
  preview.setAttribute("aria-hidden", "true");
  preview.setAttribute("role", "link");
  preview.tabIndex = 0;

  const windowFrame = document.createElement("div");
  windowFrame.className = "nav-page-preview-window";

  const currentPageMessage = document.createElement("p");
  currentPageMessage.className = "nav-page-preview-current";
  currentPageMessage.hidden = true;
  currentPageMessage.setAttribute("aria-live", "polite");

  const frame = document.createElement("iframe");
  frame.className = "nav-page-preview-frame";
  frame.tabIndex = -1;
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.setAttribute("aria-hidden", "true");
  frame.loading = "lazy";
  frame.style.opacity = "0";

  const syncPreviewTheme = () => {
    const previewRoot = frame.contentDocument?.documentElement;
    if (!previewRoot) return;
    previewRoot.dataset.theme = root.dataset.theme === "light" ? "light" : "dark";
    frame.style.opacity = "1";
  };
  frame.addEventListener("load", syncPreviewTheme);

  windowFrame.append(frame);
  preview.append(windowFrame, currentPageMessage);
  document.body.append(preview);
  new MutationObserver(syncPreviewTheme).observe(root, {
    attributes: true,
    attributeFilter: ["data-theme"]
  });

  let showTimer = 0;
  let hideTimer = 0;
  let lastUrl = "";
  let currentTab = false;

  const hide = () => {
    window.clearTimeout(showTimer);
    window.clearTimeout(hideTimer);
    preview.hidden = true;
    preview.setAttribute("aria-hidden", "true");
  };

  const scheduleHide = target => {
    window.clearTimeout(showTimer);
    window.clearTimeout(hideTimer);
    if (target instanceof Node && preview.contains(target)) return;
    if (target instanceof Element && header.contains(target) && !target.closest(".nav-links a")) {
      hideTimer = window.setTimeout(hide, 70);
      return;
    }
    hide();
  };

  const show = link => {
    window.clearTimeout(showTimer);
    window.clearTimeout(hideTimer);
    showTimer = window.setTimeout(() => {
      const target = new URL(link.href, window.location.href);
      target.hash = "";
      const pageTitle = link.textContent.trim();
      currentTab = link.getAttribute("aria-current") === "page";
      if (currentTab) {
        lastUrl = "";
        windowFrame.hidden = true;
        currentPageMessage.hidden = false;
        currentPageMessage.textContent = `Dit is de ${pageTitle}-pagina. Klik nogmaals op ${pageTitle} om het tabblad te verversen, of klik hier om naar boven aan de pagina te gaan.`;
        preview.setAttribute("role", "button");
        preview.setAttribute("aria-label", `Dit is de ${pageTitle}-pagina. Klik hier om naar boven aan de pagina te gaan.`);
      } else {
        if (target.href !== lastUrl) {
          frame.style.opacity = "0";
          frame.src = target.href;
          lastUrl = target.href;
        }
        windowFrame.hidden = false;
        currentPageMessage.hidden = true;
        preview.setAttribute("role", "link");
        preview.setAttribute("aria-label", `Open ${pageTitle} in this tab`);
        frame.title = `Preview of ${pageTitle}`;
      }
      const linkRect = link.getBoundingClientRect();
      const previewWidth = 258;
      const left = Math.max(12, Math.min(window.innerWidth - previewWidth - 12, linkRect.left + linkRect.width / 2 - previewWidth / 2));
      preview.style.left = `${left}px`;
      preview.style.top = `${header.getBoundingClientRect().bottom + 10}px`;
      preview.hidden = false;
      preview.setAttribute("aria-hidden", "false");
    }, 320);
  };

  links.querySelectorAll("a").forEach(link => {
    link.addEventListener("pointerenter", () => show(link));
    link.addEventListener("pointerleave", event => scheduleHide(event.relatedTarget));
    link.addEventListener("focus", () => show(link));
    link.addEventListener("blur", event => {
      if (!preview.contains(event.relatedTarget)) hide();
    });
  });

  preview.addEventListener("pointerenter", () => {
    window.clearTimeout(hideTimer);
  });
  preview.addEventListener("pointerleave", event => scheduleHide(event.relatedTarget));
  preview.addEventListener("click", () => {
    if (currentTab) {
      if (typeof window.clflSmoothScrollTo === "function") {
        window.clflSmoothScrollTo(0);
      } else {
        window.scrollTo(0, 0);
      }
    } else if (lastUrl) {
      window.location.assign(lastUrl);
    }
  });
  preview.addEventListener("keydown", event => {
    if (event.key === "Enter" || (currentTab && event.key === " ")) {
      event.preventDefault();
      preview.click();
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") hide();
  });
  window.addEventListener("scroll", hide, { passive: true });
  window.addEventListener("resize", hide);
})();
