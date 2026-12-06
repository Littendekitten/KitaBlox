(() => {
  "use strict";
  const config = window.KITABLOX_SITE_CONFIG || {};
  const repo = String(config.gameRepository || "").trim();
  const validRepo = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo);

  const versionEl = document.getElementById("release-version");
  const statusEl = document.getElementById("release-status");
  const dateEl = document.getElementById("release-date");
  const downloadEl = document.getElementById("download-windows");
  const releaseEl = document.getElementById("view-release");
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  function disableLink(element, message) {
    if (!element) return;
    element.href = "#downloads";
    element.classList.add("is-disabled");
    element.setAttribute("aria-disabled", "true");
    if (message) element.title = message;
  }

  function enableLink(element, url) {
    if (!element || !url) return;
    element.href = url;
    element.classList.remove("is-disabled");
    element.removeAttribute("aria-disabled");
    element.target = "_blank";
    element.rel = "noopener noreferrer";
  }

  if (!validRepo) {
    if (versionEl) versionEl.textContent = config.fallbackVersion || "Alpha build";
    if (statusEl) statusEl.textContent = "The game-release repository has not been connected yet. The download will appear here after it is configured.";
    if (dateEl) dateEl.textContent = "Waiting for game repository setup";
    disableLink(downloadEl, "Configure gameRepository in site-config.js first.");
    disableLink(releaseEl, "Configure gameRepository in site-config.js first.");
    return;
  }

  const repoUrl = `https://github.com/${repo}`;
  const releasesUrl = `${repoUrl}/releases`;
  enableLink(releaseEl, releasesUrl);
  if (statusEl) statusEl.textContent = "Checking the latest published release…";
  if (dateEl) dateEl.textContent = "Loading release information";

  async function loadLatestRelease() {
    try {
      // Read the release list rather than /releases/latest so alpha/prerelease
      // builds are eligible to appear on this alpha game's download page.
      const response = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=20`, {
        headers: { Accept: "application/vnd.github+json" }
      });
      if (!response.ok) {
        if (response.status === 404) throw new Error("No public releases found yet. Publish a GitHub Release and attach the Windows build.");
        if (response.status === 403 || response.status === 429) throw new Error("GitHub is temporarily limiting release lookups. Use the Releases page instead.");
        throw new Error(`GitHub release lookup failed (${response.status}). Use the Releases page instead.`);
      }

      const releases = await response.json();
      const release = Array.isArray(releases)
        ? releases.filter(item => !item.draft).sort((a, b) => Date.parse(b.published_at || b.created_at) - Date.parse(a.published_at || a.created_at))[0]
        : null;
      if (!release) throw new Error("No published release found yet. Publish a GitHub Release and attach the Windows build.");
      if (versionEl) versionEl.textContent = release.name || release.tag_name || config.fallbackVersion || "Latest release";
      if (statusEl) statusEl.textContent = release.prerelease ? "Latest preview / alpha release." : "Latest published release.";
      if (dateEl) {
        if (release.published_at) {
          const date = new Date(release.published_at);
          dateEl.textContent = `Published ${date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}`;
        } else dateEl.textContent = "Publication date not provided";
      }
      enableLink(releaseEl, release.html_url || releasesUrl);

      const assets = Array.isArray(release.assets) ? release.assets : [];
      const requestedName = String(config.windowsAssetName || "").trim().toLowerCase();
      let asset = requestedName ? assets.find(item => String(item.name).toLowerCase() === requestedName) : null;
      if (!asset) {
        asset = assets.find(item => /\.exe$/i.test(item.name))
          || assets.find(item => /\.msi$/i.test(item.name))
          || assets.find(item => /windows|win64|win-x64|x64/i.test(item.name) && /\.zip$/i.test(item.name));
      }

      if (asset?.browser_download_url) {
        enableLink(downloadEl, asset.browser_download_url);
        if (downloadEl) downloadEl.textContent = `Download for Windows (${asset.name})`;
        if (statusEl) statusEl.textContent = `${assets.length} release file${assets.length === 1 ? "" : "s"} available. ${release.prerelease ? "This is a preview build." : ""}`.trim();
      } else {
        disableLink(downloadEl, "No Windows executable or archive was attached to the latest release.");
        if (statusEl) statusEl.textContent = "Release found, but no Windows .exe, .msi or Windows-labelled .zip asset was attached. Open the release page to inspect files.";
      }
    } catch (error) {
      if (versionEl) versionEl.textContent = config.fallbackVersion || "Alpha build";
      if (statusEl) statusEl.textContent = error instanceof Error ? error.message : "Could not load release information.";
      if (dateEl) dateEl.textContent = "Release information unavailable";
      enableLink(releaseEl, releasesUrl);
      disableLink(downloadEl);
    }
  }

  loadLatestRelease();
})();
