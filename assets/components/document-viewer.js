(() => {
  const reportIds = new Set([
    "msdos-installeren",
    "mappen-maken",
    "naam-veranderen",
    "partities-maken",
    "wachtwoord-instellen",
    "doom-installeren"
  ]);
  const reportId = new URLSearchParams(window.location.search).get("id");
  const destination = reportIds.has(reportId)
    ? `demo-${reportId}.html`
    : "werkplaats.html";

  window.location.replace(destination);
})();
