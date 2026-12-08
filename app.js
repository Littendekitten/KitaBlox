(() => {
  "use strict";
  const config = window.KITABLOX_SITE_CONFIG || {};
  const repo = String(config.gameRepository || "").trim();
  const validRepo = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo);
  const directUrl = String(config.directWindowsDownloadUrl || "").trim();
  const notesUrl = String(config.releaseNotesUrl || "").trim();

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

  function safeHttpsUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" ? url.href : "";
    } catch { return ""; }
  }

  if (versionEl) versionEl.textContent = config.fallbackVersion || "Alpha build";
  if (dateEl) dateEl.textContent = "Windows x64 · source-free player package";

  // Direct hosting is useful for GitHub Pages, Releases, or another HTTPS CDN.
  // It avoids exposing a private development repository on the public site.
  const safeDirectUrl = safeHttpsUrl(directUrl);
  if (safeDirectUrl) {
    enableLink(downloadEl, safeDirectUrl);
    if (downloadEl) downloadEl.textContent = "Download Windows ZIP ↓";
    if (statusEl) statusEl.textContent = "Official Windows x64 player package. Includes the game executable, license and runtime files — no source code or build tools.";
    const safeNotes = safeHttpsUrl(notesUrl);
    if (safeNotes) enableLink(releaseEl, safeNotes);
    else disableLink(releaseEl, "Release notes have not been configured.");
    return;
  }

  if (!validRepo) {
    if (statusEl) statusEl.textContent = "The official player ZIP has not been published or linked yet. The public site is ready; configure its HTTPS download URL or public release repository when the Windows build is available.";
    disableLink(downloadEl, "Set directWindowsDownloadUrl or gameRepository in site-config.js.");
    if (safeHttpsUrl(notesUrl)) enableLink(releaseEl, safeHttpsUrl(notesUrl));
    else disableLink(releaseEl, "Release notes have not been configured.");
    return;
  }

  const repoUrl = `https://github.com/${repo}`;
  const releasesUrl = `${repoUrl}/releases`;
  enableLink(releaseEl, releasesUrl);
  if (statusEl) statusEl.textContent = "Checking the latest published Windows player package…";
  if (dateEl) dateEl.textContent = "Loading release information";

  async function loadLatestRelease() {
    try {
      const response = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=20`, {
        headers: { Accept: "application/vnd.github+json" }
      });
      if (!response.ok) {
        if (response.status === 404) throw new Error("No public releases found yet. Publish a release and attach the source-free Windows ZIP.");
        if (response.status === 403 || response.status === 429) throw new Error("GitHub is temporarily limiting release lookups. Use the Releases page instead.");
        throw new Error(`GitHub release lookup failed (${response.status}). Use the Releases page instead.`);
      }
      const releases = await response.json();
      const release = Array.isArray(releases)
        ? releases.filter(item => !item.draft).sort((a, b) => Date.parse(b.published_at || b.created_at) - Date.parse(a.published_at || a.created_at))[0]
        : null;
      if (!release) throw new Error("No published release found yet. Publish a Windows player ZIP first.");
      if (versionEl) versionEl.textContent = release.name || release.tag_name || config.fallbackVersion || "Latest release";
      if (statusEl) statusEl.textContent = release.prerelease ? "Latest preview / alpha release." : "Latest published release.";
      if (dateEl) {
        const date = release.published_at ? new Date(release.published_at) : null;
        dateEl.textContent = date && !Number.isNaN(date.valueOf())
          ? `Published ${date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}`
          : "Publication date not provided";
      }
      enableLink(releaseEl, release.html_url || releasesUrl);
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const requestedName = String(config.windowsAssetName || "").trim().toLowerCase();
      let asset = requestedName ? assets.find(item => String(item.name).toLowerCase() === requestedName) : null;
      // Only offer the packaged ZIP. Never fall back to a lone EXE or source archive.
      if (!asset) asset = assets.find(item => /windows|win64|win-x64|x64/i.test(item.name) && /\.zip$/i.test(item.name));
      if (asset?.browser_download_url && /\.zip$/i.test(asset.name)) {
        enableLink(downloadEl, asset.browser_download_url);
        if (downloadEl) downloadEl.textContent = `Download Windows ZIP ↓`;
        if (statusEl) statusEl.textContent = `Source-free player package ready (${asset.name}). ${release.prerelease ? "Preview build." : ""}`.trim();
      } else {
        disableLink(downloadEl, "No matching source-free Windows player ZIP was attached to this release.");
        if (statusEl) statusEl.textContent = "Release found, but no matching Windows player ZIP was attached. Publish the ZIP produced by build.bat.";
      }
    } catch (error) {
      if (statusEl) statusEl.textContent = error instanceof Error ? error.message : "Could not load release information.";
      if (dateEl) dateEl.textContent = "Release information unavailable";
      enableLink(releaseEl, releasesUrl);
      disableLink(downloadEl);
    }
  }
  loadLatestRelease();
})();
