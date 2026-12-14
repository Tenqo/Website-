(() => {
  const maintenancePath = new URL("maintenance.html", window.location.href).pathname;

  window.clflCheckPageStatus = async pageUrl => {
    const target = new URL(pageUrl, window.location.href);
    if (target.origin !== window.location.origin) return "inactive";
    if (target.protocol === "file:") return "active";

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    const request = method => fetch(target.href, {
      method,
      cache: "no-store",
      redirect: "follow",
      signal: controller.signal
    });

    try {
      let response = await request("HEAD");
      if (response.status === 405 || response.status === 501) {
        response = await request("GET");
      }

      const redirectedToMaintenance = response.redirected
        && new URL(response.url).pathname.endsWith(maintenancePath);
      if (response.status === 503 || redirectedToMaintenance) return "maintenance";
      return response.ok ? "active" : "inactive";
    } catch {
      return "inactive";
    } finally {
      window.clearTimeout(timeout);
    }
  };
})();
