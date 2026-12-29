// Playing videos and handling ads
const config = require('./config');
const selectors = require('./selectors');
const { searchOnPage } = require('./search');

const t = config.timeouts;

/**
 * Searches for a topic and plays one of the results.
 * resultNumber starts at 1 (1 = first result). log: the browser's logger.
 */
async function playFromSearch(page, topic, resultNumber, log) {
  const results = await searchOnPage(page, topic, resultNumber, log);
  const chosen = results.nth(resultNumber - 1);
  // Desktop links carry the title in "title"; mobile ones may only have "aria-label" or text
  const title = (await chosen.getAttribute('title'))
    || (await chosen.getAttribute('aria-label'))
    || (await chosen.innerText()).split('\n')[0];
  log(`Playing result #${resultNumber} for "${topic}":`, title);

  // Open the result's link instead of clicking it: the miniplayer left over from the
  // previous video can sit on top of the result and block the click.
  // 'domcontentloaded': don't wait for every image/ad to finish loading (YouTube may never
  // finish); waitUntilPlaying() below waits for what actually matters.
  const href = await chosen.getAttribute('href');
  // Relative to the current site, so mobile stays on m.youtube.com
  await page.goto(new URL(href, selectors.homeUrl).toString(), { waitUntil: 'domcontentloaded' });
  await waitUntilPlaying(page, log);
}

// Plays exactly this video. log: the browser's logger.
async function playUrl(page, url, log) {
  log('Opening URL:', url);
  await page.goto(url, { waitUntil: 'domcontentloaded' }); // see playFromSearch
  await waitUntilPlaying(page, log);
}

// Waits for the watch page, lets any pre-roll ads finish, and makes sure the video plays
async function waitUntilPlaying(page, log) {
  await page.waitForURL(/watch\?v=|youtu\.be\//, { timeout: t.watchPage, waitUntil: 'commit' });
  const video = page.locator(selectors.video).first();
  await video.waitFor({ timeout: t.watchPage });

  // Short pause first: YouTube can attach the ad a moment after the player appears
  await page.waitForTimeout(3000);
  await page
    .waitForFunction(sel => !document.querySelector(sel), selectors.adShowing, { timeout: t.adsFinish })
    .catch(() => log('Ads still showing after 3 minutes, continuing anyway'));
  await page.waitForTimeout(2000);

  if (await video.evaluate(v => v.paused)) {
    log('Paused, clicking the video');
    await video.click();
  }

  log('Now playing:', page.url());
}

// Checks every second whether YouTube is playing an ad, and clicks "Skip" once it appears.
// Unskippable ads have no Skip button, so they play out on their own.
// Also reloads the video if the player shows its "Something went wrong" error.
// Each browser runs its own watcher on its own page; log is that browser's logger.
function watchAndSkipAds(page, log) {
  const skipButton = page.locator(selectors.skipAdButton).first();
  let busy = false;
  let wasAd = false;

  const timer = setInterval(async () => {
    if (busy || page.isClosed()) return;
    busy = true;
    try {
      const adShowing = await page.evaluate(sel => !!document.querySelector(sel), selectors.adShowing);
      if (adShowing !== wasAd) {
        log(adShowing ? 'Ad started' : 'Ad finished');
        wasAd = adShowing;
      }
      if (adShowing && (await skipButton.isVisible())) {
        await skipButton.click({ timeout: 2000 });
        log('Skipped an ad');
      }

      // Player error: reload the video where it stopped
      const errorAt = await page.evaluate(sel => {
        const err = document.querySelector(sel);
        if (!err || err.offsetParent === null) return null;
        const v = document.querySelector('video');
        return v ? Math.floor(v.currentTime) : 0;
      }, selectors.playerError);
      if (errorAt !== null && /watch\?v=/.test(page.url())) {
        const url = new URL(page.url());
        url.searchParams.set('t', `${errorAt}s`);
        log(`Player error at ${errorAt}s, reloading the video`);
        await page.goto(url.toString());
      }
    } catch {
      // Page navigated or closed mid-check; try again next tick
    } finally {
      busy = false;
    }
  }, 1000);

  page.on('close', () => clearInterval(timer));
}

module.exports = { playFromSearch, playUrl, waitUntilPlaying, watchAndSkipAds };
