(() => {
  const returnHomeLinks = document.querySelectorAll("[data-return-home]");
  const preview = document.querySelector("[data-docx-preview]");
  const status = document.querySelector("[data-document-status]");
  const toolbar = document.querySelector(".document-demo-toolbar");
  document.querySelectorAll("[data-zoom-reset]").forEach(button => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const arc = document.createElementNS("http://www.w3.org/2000/svg", "path");
    arc.setAttribute("d", "M3 12a9 9 0 1 0 3-6.7L3 8");
    const arrow = document.createElementNS("http://www.w3.org/2000/svg", "path");
    arrow.setAttribute("d", "M3 3v5h5");
    svg.append(arc, arrow);
    button.replaceChildren(svg);
  });
  document.querySelectorAll("[data-tooltip][title]").forEach(element => {
    element.removeAttribute("title");
  });

  const pageCount = document.createElement("span");
  pageCount.textContent = "Document laden…";
  const toolbarStatus = document.createElement("div");
  toolbarStatus.className = "document-demo-toolbar-status";
  toolbarStatus.innerHTML = "<strong>Word-document</strong>";
  toolbarStatus.append(pageCount);
  if (toolbar) toolbar.insertBefore(toolbarStatus, toolbar.querySelectorAll(".document-demo-toolbar-group")[1] || null);
  const zoomLabel = document.querySelector("[data-zoom-value]");
  const zoomValues = [0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.6];
  let zoomIndex = 3;

  returnHomeLinks.forEach(link => {
    link.addEventListener("click", event => {
      if (!window.opener || window.opener.closed || !document.referrer) return;
      if (new URL(document.referrer).origin !== window.location.origin) return;

      event.preventDefault();
      window.opener.location.assign(new URL("index.html", window.location.href).href);
      window.close();
    });
  });

  if (preview) {
    const renderDocument = async () => {
      if (!window.docx || typeof window.docx.renderAsync !== "function") {
        throw new Error("The Word preview renderer is unavailable.");
      }

      const source = preview.dataset.docxSrc;
      if (!source) throw new Error("The Word preview file is not configured.");

      const response = await fetch(source);
      if (!response.ok) throw new Error(`The Word preview returned HTTP ${response.status}.`);

      const file = await response.arrayBuffer();
      await window.docx.renderAsync(file, preview, preview, {
        breakPages: true,
        ignoreLastRenderedPageBreak: false,
        renderHeaders: true,
        renderFooters: true,
      });
      pageCount.textContent = `${preview.querySelectorAll(".docx").length} pagina's`;
      if (status) status.hidden = true;
    };

    renderDocument().catch(error => {
      console.error("Could not render the Word demo.", error);
      pageCount.textContent = "Preview niet geladen";
      if (status) status.textContent = "Het Word-bestand kon niet worden weergegeven. Probeer de Word-download.";
    });

    const updateZoom = () => {
      const zoom = zoomValues[zoomIndex];
      preview.style.zoom = String(zoom);
      if (zoomLabel) zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
    };

    document.querySelector("[data-zoom-out]")?.addEventListener("click", () => {
      zoomIndex = Math.max(0, zoomIndex - 1);
      updateZoom();
    });
    document.querySelector("[data-zoom-in]")?.addEventListener("click", () => {
      zoomIndex = Math.min(zoomValues.length - 1, zoomIndex + 1);
      updateZoom();
    });
    document.querySelector("[data-zoom-reset]")?.addEventListener("click", () => {
      zoomIndex = 3;
      updateZoom();
    });

    const fullscreenButton = document.querySelector("[data-fullscreen]");
    const viewerFrame = document.querySelector("[data-document-frame]");
    fullscreenButton?.addEventListener("click", () => {
      const fullscreenAction = document.fullscreenElement
        ? document.exitFullscreen()
        : viewerFrame?.requestFullscreen();
      fullscreenAction?.catch(error => {
        console.error("Could not toggle document preview fullscreen.", error);
      });
    });
  }
})();
