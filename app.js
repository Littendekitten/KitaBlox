(() => {
  const config = window.KITABLOX_SITE_CONFIG || {};
  const repo = String(config.githubRepository || "").trim();
  const isPlaceholder = !repo || repo.includes("YOUR_GITHUB_USERNAME") || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo);

  const versionEl = document.getElementById("release-version");
  const statusEl = document.getElementById("release-status");
  const dateEl = document.getElementById("release-date");
  const downloadEl = document.getElementById("download-windows");
  const releaseEl = document.getElementById("view-release");
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  function enableLink(element, url) {
    element.href = url;
    element.classList.remove("is-disabled");
    element.removeAttribute("aria-disabled");
    element.target = "_blank";
    element.rel = "noopener noreferrer";
  }

  if (isPlaceholder) {
    versionEl.textContent = config.fallbackVersion || "Alpha build";
    statusEl.textContent = "The site address is configured. Add the separate KitaBlox game repository in site-config.js to enable automatic downloads.";
    dateEl.textContent = "Waiting for repository setup";
    return;
  }

  const repoUrl = `https://github.com/${repo}`;
  const releasesUrl = `${repoUrl}/releases`;
  enableLink(releaseEl, releasesUrl);
  statusEl.textContent = "Checking the latest published release…";
  dateEl.textContent = "Loading release information";

  async function loadLatestRelease() {
    try {
      const response = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
        headers: { Accept: "application/vnd.github+json" }
      });
      if (!response.ok) {
        if (response.status === 404) throw new Error("No published release found yet. Publish a GitHub Release to make downloads appear here.");
        if (response.status === 403 || response.status === 429) throw new Error("GitHub is temporarily limiting release lookups. Use the Releases page instead.");
        throw new Error(`GitHub release lookup failed (${response.status}). Use the Releases page instead.`);
      }
      const release = await response.json();
      versionEl.textContent = release.name || release.tag_name || config.fallbackVersion || "Latest release";
      statusEl.textContent = release.prerelease ? "Latest preview / alpha release." : "Latest published release.";
      if (release.published_at) {
        const date = new Date(release.published_at);
        dateEl.textContent = `Published ${date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}`;
      } else {
        dateEl.textContent = "Publication date not provided";
      }
      enableLink(releaseEl, release.html_url || releasesUrl);

      const assets = Array.isArray(release.assets) ? release.assets : [];
      const requestedName = String(config.windowsAssetName || "").trim().toLowerCase();
      let asset = requestedName ? assets.find(item => item.name.toLowerCase() === requestedName) : null;
      if (!asset) {
        asset = assets.find(item => /\.exe$/i.test(item.name))
          || assets.find(item => /\.msi$/i.test(item.name))
          || assets.find(item => /windows|win64|win-x64|x64/i.test(item.name) && /\.zip$/i.test(item.name));
      }
      if (asset && asset.browser_download_url) {
        enableLink(downloadEl, asset.browser_download_url);
        downloadEl.innerHTML = `Download ${asset.name.toLowerCase().endsWith(".zip") ? "Windows build" : "for Windows"} <span aria-hidden="true">↓</span>`;
        statusEl.textContent = `${assets.length} release file${assets.length === 1 ? "" : "s"} available. ${release.prerelease ? "This is a preview build." : ""}`.trim();
      } else {
        downloadEl.classList.add("is-disabled");
        downloadEl.setAttribute("aria-disabled", "true");
        downloadEl.href = "#downloads";
        statusEl.textContent = "Release found, but no Windows .exe, .msi or Windows-labelled .zip asset was attached. Open the release page to inspect files.";
      }
    } catch (error) {
      versionEl.textContent = config.fallbackVersion || "Alpha build";
      statusEl.textContent = error instanceof Error ? error.message : "Could not load release information.";
      dateEl.textContent = "Release information unavailable";
      if (releaseEl.getAttribute("aria-disabled") === "true") enableLink(releaseEl, releasesUrl);
      downloadEl.classList.add("is-disabled");
      downloadEl.setAttribute("aria-disabled", "true");
      downloadEl.href = "#downloads";
    }
  }

  loadLatestRelease();
})();
