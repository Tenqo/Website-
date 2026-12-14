(function () {
  const status = document.getElementById("github-repo-status");
  if (!status) return;

  fetch("https://api.github.com/repos/Tenqo/NumCals", {
    headers: {
      Accept: "application/vnd.github+json"
    }
  })
    .then(function (response) {
      if (!response.ok) {
        throw new Error("GitHub API returned HTTP " + response.status);
      }

      return response.json();
    })
    .then(function (repository) {
      if (
        !repository ||
        repository.full_name !== "Tenqo/NumCals" ||
        !Number.isInteger(repository.stargazers_count) ||
        !Number.isInteger(repository.forks_count) ||
        typeof repository.updated_at !== "string"
      ) {
        throw new Error("GitHub returned an unexpected repository response.");
      }

      const updatedAt = new Date(repository.updated_at);
      if (Number.isNaN(updatedAt.getTime())) {
        throw new Error("GitHub returned an invalid repository update date.");
      }

      const stars = document.querySelector('[data-repo-stat="stars"]');
      const starLabel = document.querySelector('[data-repo-label="stars"]');
      const forks = document.querySelector('[data-repo-stat="forks"]');
      const language = document.querySelector('[data-repo-stat="language"]');
      const license = document.querySelector('[data-repo-stat="license"]');
      const updated = document.querySelector('[data-repo-stat="updated"]');

      stars.textContent = new Intl.NumberFormat("nl-NL").format(repository.stargazers_count);
      starLabel.textContent = repository.stargazers_count === 1 ? "ster" : "sterren";
      forks.textContent = new Intl.NumberFormat("nl-NL").format(repository.forks_count);
      language.textContent = repository.language || "Onbekend";
      license.textContent =
        repository.license && typeof repository.license.spdx_id === "string"
          ? repository.license.spdx_id
          : "Niet vermeld";
      updated.dateTime = repository.updated_at;
      updated.textContent = new Intl.DateTimeFormat("nl-NL", {
        year: "numeric",
        month: "short",
        day: "numeric"
      }).format(updatedAt);
      status.textContent = "Live gegevens van GitHub.";
    })
    .catch(function (error) {
      console.error("NumCals GitHub-gegevens konden niet worden geladen.", error);
      status.textContent =
        "Live GitHub-gegevens zijn niet beschikbaar. Bekijk de repository voor de actuele informatie.";
    });
})();
