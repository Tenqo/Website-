(() => {
  const root = document.documentElement;
  const scriptUrl = document.currentScript && document.currentScript.src;
  if (scriptUrl && !document.querySelector('link[data-theme-styles]')) {
    const themeStyles = document.createElement("link");
    themeStyles.rel = "stylesheet";
    themeStyles.href = new URL("theme-mode.css?v=24", scriptUrl).href;
    themeStyles.dataset.themeStyles = "";
    document.head.append(themeStyles);
  }

  let scrollFrame = 0;
  let scrollInputListener;
  const stopSmoothScroll = () => {
    if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    if (scrollInputListener) {
      window.removeEventListener("wheel", scrollInputListener);
      window.removeEventListener("touchstart", scrollInputListener);
      window.removeEventListener("keydown", scrollInputListener);
      scrollInputListener = null;
    }
  };
  const smoothScrollTo = (top, duration = 1400) => {
    stopSmoothScroll();
    const destination = Math.max(0, top);
    const start = window.scrollY;
    const distance = destination - start;
    if (Math.abs(distance) < 1) return;

    if (root.dataset.reduceMotion === "true" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo(0, destination);
      return;
    }

    const startTime = performance.now();
    scrollInputListener = stopSmoothScroll;
    window.addEventListener("wheel", scrollInputListener, { passive: true, once: true });
    window.addEventListener("touchstart", scrollInputListener, { passive: true, once: true });
    window.addEventListener("keydown", scrollInputListener, { once: true });
    const animate = now => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = (1 - Math.cos(Math.PI * progress)) / 2;
      window.scrollTo(0, start + distance * eased);
      if (progress < 1) {
        scrollFrame = window.requestAnimationFrame(animate);
      } else {
        stopSmoothScroll();
      }
    };
    scrollFrame = window.requestAnimationFrame(animate);
  };
  window.clflSmoothScrollTo = smoothScrollTo;
  window.clflSmoothScrollToElement = (element, duration) => {
    if (!(element instanceof Element)) return;
    const scrollMargin = parseFloat(window.getComputedStyle(element).scrollMarginTop) || 0;
    smoothScrollTo(window.scrollY + element.getBoundingClientRect().top - scrollMargin, duration);
  };

  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest("a[href]");
    if (!link || link.target || link.hasAttribute("download")) return;
    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin || destination.pathname !== window.location.pathname
      || destination.search !== window.location.search || !destination.hash) return;
    let target;
    try {
      target = document.getElementById(decodeURIComponent(destination.hash.slice(1)));
    } catch {
      return;
    }
    if (!target) return;

    event.preventDefault();
    if (window.location.hash !== destination.hash) window.history.pushState(null, "", destination.hash);
    window.clflSmoothScrollToElement(target);
  });

  const themeToggle = document.createElement("button");
  themeToggle.className = "theme-toggle";
  themeToggle.type = "button";
  themeToggle.setAttribute("aria-pressed", "false");
  const themeIcon = document.createElement("span");
  themeIcon.setAttribute("aria-hidden", "true");
  themeToggle.append(themeIcon);

  const settingsToggle = document.createElement("button");
  settingsToggle.className = "settings-toggle";
  settingsToggle.type = "button";
  settingsToggle.setAttribute("aria-label", "Instellingen openen");
  settingsToggle.setAttribute("aria-haspopup", "dialog");
  settingsToggle.setAttribute("aria-expanded", "false");
  settingsToggle.title = "Instellingen";
  settingsToggle.innerHTML = '<span aria-hidden="true">⚙</span>';

  const siteControls = document.createElement("div");
  siteControls.className = "site-controls";
  siteControls.append(themeToggle, settingsToggle);

  const themeStatus = document.createElement("span");
  themeStatus.className = "theme-toggle-status";
  themeStatus.setAttribute("role", "status");
  themeStatus.setAttribute("aria-live", "polite");

  const settingsDialog = document.createElement("dialog");
  settingsDialog.className = "site-settings-dialog";
  settingsDialog.setAttribute("aria-labelledby", "site-settings-title");
  settingsDialog.innerHTML = `
    <header class="site-settings-header">
      <div>
        <p class="site-settings-eyebrow">CLFL</p>
        <h2 id="site-settings-title">Instellingen</h2>
      </div>
      <div class="site-settings-actions">
        <button type="button" class="site-settings-expand" aria-label="Instellingen vergroten" aria-pressed="false" title="Groter weergeven">⛶</button>
        <button type="button" class="site-settings-close" aria-label="Instellingen sluiten" title="Sluiten">×</button>
      </div>
    </header>
    <section class="site-settings-section" aria-labelledby="site-settings-motion-title">
      <h3 id="site-settings-motion-title">Weergave</h3>
      <label class="site-settings-option" for="site-reduce-motion">
        <span><strong>Minder beweging</strong><small>Schakel animaties en soepel scrollen uit.</small></span>
        <input id="site-reduce-motion" type="checkbox">
      </label>
    </section>
    <details class="site-settings-details">
      <summary>Privacy</summary>
      <p class="site-settings-lead">Jij kiest zelf of je anonieme gebruiksanalyse toestaat. Als analyse later wordt ingericht, kan het bijvoorbeeld gaan om bezochte pagina’s en aangeklikte onderdelen. Toestemming is optioneel en staat standaard uit.</p>
      <label class="site-settings-option site-settings-consent" for="site-analytics-consent">
        <span><strong>Sta anonieme gebruiksanalyse toe</strong><small>Je kunt dit vinkje later altijd weer uitzetten.</small></span>
        <input id="site-analytics-consent" type="checkbox">
      </label>
      <p>Analyse is op dit moment niet actief en er worden geen klikgegevens verstuurd. Dit vinkje bewaart alleen je keuze in deze browser; het schakelt momenteel geen analyse in.</p>
      <p>Je thema-, bewegings- en privacyvoorkeuren worden alleen in deze browser opgeslagen. Hosting- en infrastructuurproviders kunnen technische gegevens verwerken om de website te leveren en te beveiligen. Lees meer bij <a href="https://www.strato.com/" target="_blank" rel="noopener noreferrer">STRATO</a> en <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare</a>.</p>
    </details>
    <details class="site-settings-details">
      <summary>Providers</summary>
      <p class="site-settings-lead">Diensten die helpen de website te hosten en te beveiligen zijn iets anders dan de licentie op de websitecode.</p>
      <div class="site-settings-provider-grid">
        <article class="site-settings-provider">
          <span class="site-settings-tag">Hostingprovider</span>
          <h4>STRATO</h4>
          <p>Hosting en domeindiensten voor de website.</p>
          <a href="https://www.strato.com/" target="_blank" rel="noopener noreferrer">Website STRATO <span aria-hidden="true">↗</span></a>
        </article>
        <article class="site-settings-provider">
          <span class="site-settings-tag">Beveiliging & netwerk</span>
          <h4>Cloudflare</h4>
          <p>Netwerk- en beveiligingsdiensten voor het beschikbaar maken van de website.</p>
          <a href="https://www.cloudflare.com/" target="_blank" rel="noopener noreferrer">Website Cloudflare <span aria-hidden="true">↗</span></a>
        </article>
      </div>
    </details>
    <p class="site-settings-status" role="status" aria-live="polite"></p>
    <p class="site-settings-hint">Druk op Escape om dit venster te sluiten.</p>
  `;
  const reduceMotionInput = settingsDialog.querySelector("#site-reduce-motion");
  const analyticsConsentInput = settingsDialog.querySelector("#site-analytics-consent");
  const settingsStatus = settingsDialog.querySelector(".site-settings-status");
  const settingsCloseButton = settingsDialog.querySelector(".site-settings-close");
  const settingsExpandButton = settingsDialog.querySelector(".site-settings-expand");

  const positionCompactSettings = () => {
    const anchor = settingsToggle.getBoundingClientRect();
    const top = anchor.bottom + 8;
    const phoneLayout = window.matchMedia("(max-width: 600px)").matches;
    const availableHeight = window.innerHeight - top - 12;
    const heightLimit = window.innerHeight * (phoneLayout ? 0.58 : 0.76);

    settingsDialog.style.top = `${top}px`;
    settingsDialog.style.right = `${Math.max(8, window.innerWidth - anchor.right)}px`;
    settingsDialog.style.bottom = "auto";
    settingsDialog.style.left = "auto";
    settingsDialog.style.maxHeight = `${Math.max(120, Math.min(heightLimit, availableHeight))}px`;
  };
  const clearCompactSettingsPosition = () => {
    settingsDialog.style.removeProperty("top");
    settingsDialog.style.removeProperty("right");
    settingsDialog.style.removeProperty("bottom");
    settingsDialog.style.removeProperty("left");
    settingsDialog.style.removeProperty("max-height");
  };

  const reduceMotionKey = "clflReduceMotion";
  let reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    const savedMotionPreference = localStorage.getItem(reduceMotionKey);
    if (savedMotionPreference === "true" || savedMotionPreference === "false") {
      reduceMotion = savedMotionPreference === "true";
    }
  } catch {
    settingsStatus.textContent = "De bewegingsvoorkeur kon niet worden gelezen.";
  }
  reduceMotionInput.checked = reduceMotion;
  root.dataset.reduceMotion = String(reduceMotion);

  reduceMotionInput.addEventListener("change", () => {
    reduceMotion = reduceMotionInput.checked;
    root.dataset.reduceMotion = String(reduceMotion);
    try {
      localStorage.setItem(reduceMotionKey, String(reduceMotion));
      settingsStatus.textContent = reduceMotion ? "Beweging is verminderd." : "Beweging is ingeschakeld.";
    } catch {
      settingsStatus.textContent = "De voorkeur is gewijzigd, maar kon niet in deze browser worden opgeslagen.";
    }
  });

  try {
    analyticsConsentInput.checked = localStorage.getItem("clflAnalyticsConsent") === "true";
  } catch {
    settingsStatus.textContent = "De privacyvoorkeur kon niet worden gelezen.";
  }
  analyticsConsentInput.addEventListener("change", () => {
    try {
      localStorage.setItem("clflAnalyticsConsent", String(analyticsConsentInput.checked));
      localStorage.setItem("clflConsentChoiceV1", analyticsConsentInput.checked ? "all" : "necessary");
      root.dataset.analyticsConsent = String(analyticsConsentInput.checked);
      settingsStatus.textContent = analyticsConsentInput.checked
        ? "Je keuze is opgeslagen. Analyse is momenteel niet actief."
        : "Je keuze is opgeslagen. Toestemming voor analyse staat uit.";
    } catch {
      settingsStatus.textContent = "Je keuze is aangepast, maar kon niet in deze browser worden opgeslagen.";
    }
  });
  window.addEventListener("clfl:consent-updated", event => {
    analyticsConsentInput.checked = event.detail.analytics === true;
  });

  const closeSettings = (returnFocus) => {
    if (settingsDialog.open) settingsDialog.close();
    settingsDialog.classList.remove("is-expanded");
    settingsDialog.removeAttribute("aria-modal");
    settingsExpandButton.setAttribute("aria-pressed", "false");
    settingsExpandButton.setAttribute("aria-label", "Instellingen vergroten");
    settingsExpandButton.title = "Groter weergeven";
    settingsToggle.setAttribute("aria-expanded", "false");
    if (returnFocus) settingsToggle.focus();
  };

  settingsToggle.addEventListener("click", () => {
    if (settingsDialog.open) {
      closeSettings(false);
      return;
    }
    settingsDialog.classList.remove("is-expanded");
    settingsDialog.removeAttribute("aria-modal");
    positionCompactSettings();
    settingsDialog.show();
    settingsToggle.setAttribute("aria-expanded", "true");
    settingsCloseButton.focus();
  });

  settingsCloseButton.addEventListener("click", () => closeSettings(true));
  settingsDialog.addEventListener("cancel", event => {
    event.preventDefault();
    closeSettings(true);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && settingsDialog.open) {
      event.preventDefault();
      closeSettings(true);
    }
  });
  settingsDialog.addEventListener("click", event => {
    if (event.target === settingsDialog && settingsDialog.classList.contains("is-expanded")) {
      closeSettings(true);
    }
  });
  settingsExpandButton.addEventListener("click", () => {
    if (settingsDialog.classList.contains("is-expanded")) {
      settingsDialog.close();
      settingsDialog.classList.remove("is-expanded");
      settingsDialog.removeAttribute("aria-modal");
      settingsExpandButton.setAttribute("aria-pressed", "false");
      settingsExpandButton.setAttribute("aria-label", "Instellingen vergroten");
      settingsExpandButton.title = "Groter weergeven";
      clearCompactSettingsPosition();
      window.requestAnimationFrame(() => {
        positionCompactSettings();
        settingsDialog.show();
      });
      return;
    }

    settingsDialog.close();
    clearCompactSettingsPosition();
    settingsDialog.classList.add("is-expanded");
    settingsDialog.setAttribute("aria-modal", "true");
    settingsExpandButton.setAttribute("aria-pressed", "true");
    settingsExpandButton.setAttribute("aria-label", "Instellingen verkleinen");
    settingsExpandButton.title = "Kleiner weergeven";
    window.requestAnimationFrame(() => settingsDialog.showModal());
  });

  window.addEventListener("resize", () => {
    if (settingsDialog.open && !settingsDialog.classList.contains("is-expanded")) {
      positionCompactSettings();
    }
  });

  document.addEventListener("pointerdown", event => {
    if (settingsDialog.open && !settingsDialog.classList.contains("is-expanded")
      && !settingsDialog.contains(event.target) && !settingsToggle.contains(event.target)) {
      closeSettings(false);
    }
  });
  const themeToggleCooldownMs = 2000;
  const themeChangeWindowMs = 60000;
  const maxThemeChangesPerWindow = 5;
  const themeChangeHistoryKey = "clflThemeChangeHistory";
  let themeChangeTimes = [];
  let canPersistThemeChangeHistory = true;

  try {
    const savedHistory = localStorage.getItem(themeChangeHistoryKey);
    if (savedHistory) {
      const parsedHistory = JSON.parse(savedHistory);
      if (!Array.isArray(parsedHistory) || parsedHistory.some(time => !Number.isSafeInteger(time) || time < 0)) {
        throw new Error("Invalid theme change history");
      }
      themeChangeTimes = parsedHistory.filter(time => time > Date.now() - themeChangeWindowMs);
    }
  } catch {
    canPersistThemeChangeHistory = false;
    themeStatus.textContent = "De themalimiet kon niet worden gelezen.";
  }

  const applyTheme = (theme, persist) => {
    const light = theme === "light";
    root.dataset.theme = light ? "light" : "dark";
    themeIcon.textContent = light ? "☾" : "☼";
    const nextMode = light ? "donkere" : "lichte";
    themeToggle.setAttribute("aria-label", `Schakel naar ${nextMode} modus`);
    themeToggle.title = `Schakel naar ${nextMode} modus`;
    themeToggle.setAttribute("aria-pressed", String(light));

    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = light ? "#dce4d3" : "#151d17";

    if (persist) {
      themeStatus.textContent = "";
      try {
        localStorage.setItem("clflTheme", root.dataset.theme);
      } catch {
        themeStatus.textContent = "De modus is gewijzigd, maar wordt niet onthouden.";
      }
    }
  };

  let initialTheme = "dark";
  try {
    const savedTheme = localStorage.getItem("clflTheme");
    if (savedTheme === "light" || savedTheme === "dark") initialTheme = savedTheme;
  } catch {
    initialTheme = "dark";
    themeStatus.textContent = "De opgeslagen modus kon niet worden gelezen.";
  }

  applyTheme(initialTheme, false);
  themeToggle.addEventListener("click", () => {
    if (themeToggle.disabled) return;

    const now = Date.now();
    themeChangeTimes = themeChangeTimes.filter(time => time > now - themeChangeWindowMs);
    if (themeChangeTimes.length >= maxThemeChangesPerWindow) {
      const waitMs = themeChangeTimes[0] + themeChangeWindowMs - now;
      themeToggle.disabled = true;
      themeStatus.textContent = `Je hebt het thema vaak gewijzigd. Probeer over ${Math.ceil(waitMs / 1000)} seconden opnieuw.`;
      window.setTimeout(() => {
        themeToggle.disabled = false;
        themeStatus.textContent = "";
      }, waitMs);
      return;
    }

    themeChangeTimes.push(now);
    if (canPersistThemeChangeHistory) {
      try {
        localStorage.setItem(themeChangeHistoryKey, JSON.stringify(themeChangeTimes));
      } catch {
        canPersistThemeChangeHistory = false;
      }
    }

    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    themeToggle.disabled = true;
    applyTheme(nextTheme, true);
    if (!themeStatus.textContent) {
      themeStatus.textContent = nextTheme === "light" ? "Lichte modus ingeschakeld." : "Donkere modus ingeschakeld.";
    }
    if (!canPersistThemeChangeHistory) {
      themeStatus.textContent += " De themalimiet wordt alleen voor deze pagina bijgehouden.";
    }
    const statusMessage = themeStatus.textContent;
    themeStatus.textContent = `${statusMessage} Je kunt over 2 seconden opnieuw wisselen.`;
    window.setTimeout(() => {
      themeToggle.disabled = false;
      themeStatus.textContent = statusMessage;
    }, themeToggleCooldownMs);
  });
  document.body.append(siteControls, themeStatus, settingsDialog);

  const header = document.querySelector("header.wrap.nav");
  siteControls.style.visibility = "visible";

  if (!header) return;

  const pageName = window.location.pathname.split("/").filter(Boolean).pop() || "index.html";
  header.querySelectorAll(".nav-links a").forEach(link => {
    const linkName = new URL(link.href, window.location.href).pathname.split("/").filter(Boolean).pop() || "index.html";
    if (linkName === pageName) link.setAttribute("aria-current", "page");
  });

  const updateHeader = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
})();
