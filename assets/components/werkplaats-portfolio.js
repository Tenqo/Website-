(() => {
  const grid = document.querySelector("#werkplaats-demo-grid");
  const loadMoreButton = document.querySelector("#werkplaats-load-more");
  const loadStatus = document.querySelector("#werkplaats-load-status");

  if (!grid || !loadMoreButton || !loadStatus) return;

  loadMoreButton.addEventListener("click", async () => {
    loadMoreButton.disabled = true;
    loadMoreButton.textContent = "Demo’s laden…";
    loadStatus.textContent = "De volgende voorbeelden worden geladen.";

    try {
      const response = await fetch("assets/components/werkplaats-demo-more.html", { cache: "no-store" });
      if (!response.ok) throw new Error(`Demo request failed with status ${response.status}`);

      const template = document.createElement("template");
      template.innerHTML = await response.text();
      const demos = Array.from(template.content.children);
      if (demos.length !== 3 || demos.some(demo => !demo.matches(".werkplaats-demo-card"))) {
        throw new Error("The additional demo file has an unexpected format.");
      }

      grid.append(template.content);
      loadMoreButton.textContent = "Alle demo’s geladen";
      loadStatus.textContent = "Alle 6 demo’s zijn nu zichtbaar.";
    } catch (error) {
      console.error("Could not load additional portfolio demos.", error);
      loadMoreButton.disabled = false;
      loadMoreButton.textContent = "Opnieuw proberen";
      loadStatus.textContent = "De extra demo’s konden niet worden geladen. Controleer je verbinding en probeer opnieuw.";
    }
  });
})();
