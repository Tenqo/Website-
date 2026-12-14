(() => {
  const header = document.querySelector("header.nav");
  if (!header) return;

  const menu = header.querySelector(".menu");
  const links = header.querySelector(".nav-links");
  const search = header.querySelector(".site-search");
  const input = search?.querySelector("input");
  const expandSearch = () => {
    header.classList.add("search-expanded");
    search.classList.add("mobile-open");
    requestAnimationFrame(() => input?.focus());
  };
  const collapseSearch = () => {
    header.classList.remove("search-expanded");
    search?.classList.remove("mobile-open");
  };

  if (menu && links) {
    const closeMenu = (returnFocus = false) => {
      links.classList.remove("open");
      menu.setAttribute("aria-expanded", "false");
      menu.setAttribute("aria-label", "Menu openen");
      if (returnFocus) menu.focus();
    };

    menu.addEventListener("click", () => {
      const isOpen = links.classList.toggle("open");
      menu.setAttribute("aria-expanded", String(isOpen));
      menu.setAttribute("aria-label", isOpen ? "Menu sluiten" : "Menu openen");
    });
    links.addEventListener("click", event => {
      if (event.target.closest("a")) closeMenu();
    });
    document.addEventListener("click", event => {
      if (links.classList.contains("open") && !links.contains(event.target) && !menu.contains(event.target)) {
        closeMenu();
      }
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && links.classList.contains("open")) {
        closeMenu(true);
      }
    });
  }

  if (search && input) {
    const searchButton = search.querySelector("button");
    searchButton?.addEventListener("click", event => {
      if (window.matchMedia("(max-width:600px)").matches && !search.classList.contains("mobile-open")) {
        event.preventDefault();
        expandSearch();
      }
    });
    search.addEventListener("submit", event => {
      if (!input.value.trim()) {
        event.preventDefault();
        if (header.classList.contains("search-expanded")) collapseSearch();
        else expandSearch();
      }
    });
    document.addEventListener("click", event => {
      if (!search.contains(event.target) && !input.value.trim()) collapseSearch();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") collapseSearch();
    });
  }
})();
