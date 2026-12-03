import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Node has no window: give the module the few browser pieces it uses.
function fakeBrowser() {
  const store = new Map<string, string>();
  const reload = vi.fn();
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  });
  vi.stubGlobal('location', { reload });
  return { reload, store };
}

async function freshModule() {
  vi.resetModules();
  return import('../src/lib/newVersion');
}

describe('reload onto a new build', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('knows a missing build file in each browser', async () => {
    const { isNewVersionError } = await freshModule();
    expect(isNewVersionError(new TypeError('Failed to fetch dynamically imported module: https://x.app/assets/pdf-YwugTw7Y.js'))).toBe(true);
    expect(isNewVersionError(new TypeError('error loading dynamically imported module: https://x.app/assets/a.js'))).toBe(true);
    expect(isNewVersionError(new TypeError('Importing a module script failed.'))).toBe(true);
    expect(isNewVersionError(new Error('This image could not be opened.'))).toBe(false);
  });

  it('reloads once, then stops while the file is still missing', async () => {
    const { reload } = fakeBrowser();
    const { reloadForNewVersion } = await freshModule();
    expect(reloadForNewVersion()).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);

    // The page after the reload fails again at once: the file is really gone, so no loop.
    const next = await freshModule();
    expect(next.reloadForNewVersion()).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);

    // A later deploy reloads again.
    vi.advanceTimersByTime(31_000);
    expect(next.reloadForNewVersion()).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it('never reloads while work on screen holds the page', async () => {
    const { reload } = fakeBrowser();
    const { holdReload, reloadForNewVersion } = await freshModule();
    const release = holdReload();
    expect(reloadForNewVersion()).toBe(false);
    release();
    release();
    expect(reloadForNewVersion()).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('puts the error in words the user can act on', async () => {
    const { explainNewVersionError } = await freshModule();
    const plain = new Error('Unsupported file type.');
    expect(explainNewVersionError(plain)).toBe(plain);
    expect((explainNewVersionError(new TypeError('Failed to fetch dynamically imported module: x')) as Error).message).toMatch(/Reload the page/);
  });
});
