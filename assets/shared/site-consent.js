(() => {
  const root = document.documentElement;

  const showLoadError = () => {
    root.removeAttribute("data-consent-loading");
    const message = document.createElement("p");
    message.className = "consent-manager-error";
    message.setAttribute("role", "status");
    message.textContent = "Cookievoorkeuren zijn nu niet beschikbaar. Er is geen analysetool actief. Probeer de privacy-instellingen later opnieuw.";
    document.body.append(message);
  };

  const managerScript = document.createElement("script");
  managerScript.src = "https://cdn.jsdelivr.net/gh/silktide/consent-manager@2.0.1/silktide-consent-manager.js";
  managerScript.onload = () => {
    const manager = window.silktideConsentManager;
    if (!manager || typeof manager.init !== "function") {
      showLoadError();
      return;
    }

    try {
      manager.init({
        namespace: "clfl-website",
        autoShow: true,
        prompt: { position: "center" },
        icon: { position: "bottomLeft" },
        backdrop: { show: true },
        consentTypes: [
          {
            id: "essential",
            label: "Noodzakelijk",
            description: "Onthoudt je privacykeuze en website-instellingen. Dit staat altijd aan.",
            required: true
          },
          {
            id: "analytics",
            label: "Statistieken",
            description: "Er is nog geen analysetool aangesloten. Als die later wordt toegevoegd, werkt die alleen met jouw toestemming.",
            defaultValue: false
          }
        ],
        text: {
          prompt: {
            description: "<p>Deze website gebruikt noodzakelijke opslag om je voorkeuren te onthouden. Statistieken zijn optioneel en staan standaard uit. Je kunt je keuze later wijzigen.</p>",
            acceptAllButtonText: "Alles accepteren",
            acceptAllButtonAccessibleLabel: "Alle cookiecategorieën accepteren",
            rejectNonEssentialButtonText: "Alleen noodzakelijk",
            rejectNonEssentialButtonAccessibleLabel: "Alleen noodzakelijke opslag toestaan",
            preferencesButtonText: "Instellingen",
            preferencesButtonAccessibleLabel: "Cookievoorkeuren instellen"
          },
          preferences: {
            title: "Cookievoorkeuren",
            description: "<p>Kies welke categorieën je toestaat. Noodzakelijke opslag is altijd actief. Er is op dit moment geen analysetool aangesloten.</p>",
            saveButtonText: "Keuze opslaan",
            saveButtonAccessibleLabel: "Cookievoorkeuren opslaan",
            creditLinkText: "Cookiebeheer door Silktide",
            creditLinkAccessibleLabel: "Meer informatie over Silktide Consent Manager"
          }
        }
      });
      root.removeAttribute("data-consent-loading");
    } catch (error) {
      showLoadError();
      throw error;
    }
  };
  managerScript.onerror = showLoadError;
  document.head.append(managerScript);
})();
