// Small helpers used across the project

// Waits for the given number of seconds: await sleep(30)
function sleep(seconds) {
  return new Promise(resolve => setTimeout(resolve, seconds * 1000));
}

// Returns a shuffled copy of the list (Fisher-Yates), leaving the original unchanged
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Turns text into something safe for a file name, e.g. "travel video" -> "travel-video"
function fileTag(text) {
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/**
 * A logger whose lines start with its tags in brackets:
 *   const log = logger('Browser 1');
 *   log('Now playing ...')        -> [Browser 1] Now playing ...
 *   log.error('Failed ...')       -> same, but as an error (console.error)
 *   log.child('travel video')     -> a new logger: [Browser 1] [travel video] ...
 *   log.label                     -> 'Browser 1', for file names
 * Each browser has its own logger, so you can tell their lines apart when they run together.
 */
function logger(...tags) {
  const prefix = tags.map(tag => `[${tag}]`).join(' ');
  const log = (...args) => console.log(prefix, ...args);
  log.error = (...args) => console.error(prefix, ...args);
  log.child = tag => logger(...tags, tag);
  log.label = tags.join(' ');
  return log;
}

// Saves a screenshot of a failed step and returns its file name, for use in error messages.
// e.g. screenshot(page, 'results', 'travel video') -> youtube-results-failure-travel-video.png
async function screenshot(page, step, tag = '') {
  const file = `youtube-${step}-failure${tag ? '-' + fileTag(tag) : ''}.png`;
  await page.screenshot({ path: file }).catch(() => {}); // never let the screenshot hide the real error
  return file;
}

/**
 * Runs fn(); if it throws, waits and tries again, up to `times` extra tries.
 * Returns fn's result, or throws the last error if every try failed.
 * log: the browser's logger, so the messages say which browser failed.
 * e.g. await retry(() => playUrl(page, url, log), { times: 2, delaySeconds: 5, label: 'play url', log })
 */
async function retry(fn, { times = 2, delaySeconds = 5, label = 'step', log = logger('retry') } = {}) {
  const tries = times + 1;
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const reason = err.message.split('\n')[0]; // first line is enough; the full log is long
      if (attempt === tries) {
        log.error(`"${label}" failed after ${tries} tries: ${reason}`);
        throw err;
      }
      log(`"${label}" failed (try ${attempt}/${tries}): ${reason}. Retrying in ${delaySeconds}s`);
      await sleep(delaySeconds);
    }
  }
}

module.exports = { sleep, shuffle, fileTag, logger, screenshot, retry };
