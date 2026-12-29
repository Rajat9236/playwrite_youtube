// Opening and closing browsers. Each call to openBrowser() starts a separate Chrome,
// so several can run at the same time without affecting each other.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { chromium, devices } = require('playwright');
const config = require('./config');
const selectors = require('./selectors');
const { watchAndSkipAds } = require('./player');
const { logger } = require('./utils');

/**
 * Starts a new Chrome (visible, autoplay allowed, English) with its own temporary profile
 * folder, opens YouTube in it and starts its ad watcher.
 * Returns the browser as { name, context, page, log, profileDir }: pass it to the other
 * functions, and to closeBrowser() at the end.
 */
async function openBrowser(name) {
  const log = logger(name);
  // A new, empty folder for this browser only, e.g. C:\Users\...\Temp\youtube-profile-a1B2c3.
  // Two Chromes can't share a profile folder, so every browser needs its own.
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'youtube-profile-'));
  let context;

  try {
    context = await chromium.launchPersistentContext(profileDir, {
      headless: false,
      channel: 'chrome', // installed Google Chrome instead of bundled Chromium
      locale: 'en-US',
      ...screenOptions(),
      // Hide automation markers; YouTube's bot check breaks playback when it sees them
      ignoreDefaultArgs: ['--enable-automation'],
      args: [
        '--autoplay-policy=no-user-gesture-required',
        '--disable-blink-features=AutomationControlled',
      ],
    });
    const page = context.pages()[0] || (await context.newPage());

    await page.goto(selectors.homeUrl);
    await acceptCookies(page);
    log(`Opened ${page.url()} as ${config.device}`);

    // Skips ads for the whole run, for every video played in this tab
    watchAndSkipAds(page, log);

    return { name, context, page, log, profileDir };
  } catch (err) {
    // Starting failed halfway: close what did open and delete the folder, then report the error
    if (context) await context.close().catch(() => {});
    deleteFolder(profileDir);
    throw err;
  }
}

/**
 * Screen settings for config.device.
 * - desktop: use the real window size (resize the window and the page follows).
 * - a phone: Playwright's device profile, which sets the screen size, touch support,
 *   and the phone's user agent (the browser's ID text), so YouTube serves its mobile site.
 */
function screenOptions() {
  if (config.device === 'desktop') return { viewport: null };

  const profile = devices[config.device];
  if (!profile) throw new Error(`Unknown device "${config.device}" in config.js`);
  // defaultBrowserType says which browser the profile is usually tested in (Safari for
  // iPhones). We always use Chrome, so leave it out.
  const { defaultBrowserType, ...options } = profile;
  return options;
}

// Closes this browser and deletes its temporary profile folder. Closing the page also
// stops its ad watcher's timer, so nothing is left running and Node can exit.
async function closeBrowser(session) {
  await session.context.close().catch(err => session.log.error('Could not close Chrome:', err.message));
  deleteFolder(session.profileDir);
  session.log('Browser closed, temporary profile deleted');
}

// Deletes a profile folder. Retries: Windows can hold files for a moment after Chrome exits.
function deleteFolder(dir) {
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
}

// Cookie consent dialog (shown in some regions); ignore if it isn't there
async function acceptCookies(page) {
  const acceptAll = page.getByRole('button', { name: selectors.acceptCookiesText }).first();
  if (await acceptAll.isVisible({ timeout: config.timeouts.cookieDialog }).catch(() => false)) {
    await acceptAll.click();
  }
}

module.exports = { openBrowser, closeBrowser, acceptCookies };
