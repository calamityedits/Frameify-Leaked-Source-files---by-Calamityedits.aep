const sizes = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });
const dates = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });
const stableSummary = document.querySelector('[data-stable-summary]');
const stableDownload = document.querySelector('[data-stable-download]');
const stableDisabled = document.querySelector('[data-stable-disabled]');

function setUnavailable(channel, message) {
  const status = document.querySelector(`[data-status="${channel}"]`);
  document.querySelector(`[data-release="${channel}"]`).hidden = true;
  status.hidden = false;
  status.textContent = message;
  if (channel === 'stable') {
    stableSummary.textContent = message;
    stableDownload.hidden = true;
    stableDisabled.hidden = false;
  }
}

async function loadRelease(channel, downloadUrl) {
  const status = document.querySelector(`[data-status="${channel}"]`);
  const details = document.querySelector(`[data-release="${channel}"]`);
  try {
    const response = await fetch(`/android/${channel}.json`, { cache: 'no-store' });
    if (!response.headers.get('Content-Type')?.includes('application/json')) {
      throw new Error('Unexpected release response');
    }
    if (response.status === 404) {
      setUnavailable(channel, `No ${channel} APK is available yet.`);
      return;
    }
    if (!response.ok) throw new Error('Release unavailable');
    const release = await response.json();
    if (release.channel !== channel || release.downloadUrl !== downloadUrl || !release.notes?.length) {
      throw new Error('Unexpected release metadata');
    }
    const size = release.sizeBytes < 1_000_000
      ? `${sizes.format(release.sizeBytes / 1_000)} KB`
      : `${sizes.format(release.sizeBytes / 1_000_000)} MB`;
    const date = details.querySelector('[data-date]');
    date.dateTime = release.releaseDate;
    date.textContent = dates.format(new Date(release.releaseDate));
    details.querySelector('[data-version]').textContent = release.version;
    details.querySelector('[data-size]').textContent = size;
    details.querySelector('[data-android]').textContent = `Android ${release.minAndroid}+`;
    details.querySelector('[data-hash]').textContent = release.sha256;
    details.querySelector('[data-notes]').replaceChildren(...release.notes.map((note) => {
      const item = document.createElement('li');
      item.textContent = note;
      return item;
    }));
    status.hidden = true;
    details.hidden = false;
    if (channel === 'stable') {
      stableSummary.textContent = `Stable ${release.version} · ${size} · Android ${release.minAndroid}+`;
      stableDisabled.hidden = true;
      stableDownload.hidden = false;
    }
  } catch {
    setUnavailable(channel, `Couldn’t check the ${channel} release. Refresh the page to try again.`);
  }
}

function loadReleases() {
  void loadRelease('stable', '/android/latest.apk');
  void loadRelease('beta', '/android/beta.apk');
}

loadReleases();
window.addEventListener('pageshow', (event) => {
  if (event.persisted) loadReleases();
});
