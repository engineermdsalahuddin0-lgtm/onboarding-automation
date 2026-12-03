// Parts of the app (pages, the CV readers) are fetched when first needed. That fetch can fail: a deploy removed
// the old build's files from a tab opened before it, or the connection dropped for a moment. Either way the
// browser remembers the failure for as long as the page is open, so only a reload brings the part back.

const RELOADED_AT = 'reloaded-for-new-version-at';
/** A second failure this soon after reloading means the file is really missing: stop, rather than reload forever. */
const LOOP_GUARD_MS = 30_000;

let holds = 0;
let reloading = false;

/** The browser's words for a build file it could not fetch (Chrome, Firefox, Safari, Vite's CSS preload). */
export function isNewVersionError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS/i.test(message);
}

/** Work on screen that a reload would throw away (CVs dropped for reading) holds the page until it is released. */
export function holdReload(): () => void {
  holds += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    holds -= 1;
  };
}

/** Reloads the page, onto the newest build. False when work on screen holds it, or it reloaded moments ago. */
export function reloadForNewVersion(): boolean {
  if (reloading) return true;
  if (holds > 0) return false;
  try {
    if (Date.now() - Number(sessionStorage.getItem(RELOADED_AT) ?? 0) < LOOP_GUARD_MS) return false;
    sessionStorage.setItem(RELOADED_AT, String(Date.now()));
  } catch {
    // Without storage there is no guard against a reload loop, so do not reload.
    return false;
  }
  reloading = true;
  location.reload();
  return true;
}

/** A build file that could not be fetched, in words the user can act on. Other errors pass through as they are. */
export function explainNewVersionError(error: unknown): unknown {
  if (!isNewVersionError(error)) return error;
  return new Error('The CV reader could not be loaded (the app was updated, or the connection dropped). Reload the page, then add this file again.');
}

/** Vite reports a build file it could not fetch with this event; reload when nothing on screen holds the page. */
export function installNewVersionReload(): void {
  window.addEventListener('vite:preloadError', () => {
    reloadForNewVersion();
  });
}
