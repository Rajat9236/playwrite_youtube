// Searching YouTube like a user would
const config = require('./config');
const selectors = require('./selectors');
const { screenshot } = require('./utils');

const t = config.timeouts;

/**
 * Searches YouTube on the given page and returns a locator for the video results.
 * Waits until at least `minResults` results are on screen.
 * browserLog is the browser's logger; lines here start with [browser name] [searchTerm].
 */
async function searchOnPage(page, searchTerm, minResults, browserLog) {
  const log = browserLog.child(searchTerm.trim());
  const searchBox = page.locator(selectors.searchBox);

  await showSearchBox(page, searchBox, log);
  await searchBox.fill(searchTerm);
  await closeSuggestions(page, searchBox, searchTerm, log);
  await submitSearch(page, searchBox, searchTerm, log);
  await fixWrongSearch(page, searchTerm, log);
  await page.waitForTimeout(1000); // let the new results render

  return waitForResults(page, minResults, log);
}

/**
 * Makes sure the search box is on screen.
 * - Desktop, wide window: the box is always shown, nothing to do.
 * - Desktop, narrow window, and mobile: the box is hidden behind a magnifying-glass
 *   icon; click the icon to open it.
 */
async function showSearchBox(page, searchBox, log) {
  // Give the page a moment: right after a navigation the header may still be drawing
  const shown = await searchBox
    .waitFor({ state: 'visible', timeout: t.searchBoxVisible })
    .then(() => true, () => false);
  if (shown) return;

  log('Search box hidden, clicking the search icon');
  try {
    await page.locator(selectors.searchIcon).first().click({ timeout: 10000 });
    await searchBox.waitFor({ state: 'visible', timeout: 5000 });
  } catch (err) {
    const file = await screenshot(page, 'searchbox', log.label);
    log.error(`Could not open the search box; screenshot saved to ${file}`);
    throw err;
  }
}

// The suggestion dropdown can swallow the Enter key, so close it first if it shows up
async function closeSuggestions(page, searchBox, searchTerm, log) {
  if (!selectors.suggestions) return; // the mobile site has no dropdown to close
  const suggestions = page.locator(selectors.suggestions).first();
  // Suggestions arrive from the server a moment after typing, so give them a moment to appear
  const shown = await suggestions
    .waitFor({ state: 'visible', timeout: t.suggestionsAppear })
    .then(() => true, () => false);
  if (!shown) return;

  log('Suggestion box open, pressing Escape');
  await searchBox.press('Escape');
  // Make sure it really closed before pressing Enter
  await suggestions.waitFor({ state: 'hidden', timeout: t.suggestionsClose })
    .catch(() => log('Suggestion box still visible after Escape'));

  // In a narrow window, Escape can also close the whole search bar. Reopen it if so,
  // and type the topic again if the text was cleared.
  if (!(await searchBox.isVisible())) {
    await showSearchBox(page, searchBox, log);
    if ((await searchBox.inputValue()) !== searchTerm) await searchBox.fill(searchTerm);
  }
}

/**
 * Presses Enter and waits for proof the search ran. Either one is enough:
 * - YouTube's server sent back search data (how desktop searches without reloading), or
 * - the page went to a results address (the mobile site may load a whole new page).
 */
async function submitSearch(page, searchBox, searchTerm, log) {
  // Start listening before pressing Enter, so neither signal can be missed
  const searchResponse = page
    .waitForResponse(r => r.url().includes('/youtubei/v1/search'), { timeout: t.searchResponse })
    .then(() => true, () => false);
  // If we're already on a results page (e.g. after a skipped step), the address already
  // matches and would prove nothing, so only use this signal when we're somewhere else
  const resultsPage = /\/results\?/.test(page.url())
    ? Promise.resolve(false)
    : page.waitForURL(/\/results\?search_query=/, { timeout: t.searchResponse, waitUntil: 'commit' })
      .then(() => true, () => false);
  await searchBox.press('Enter');

  if (!(await firstTrue([searchResponse, resultsPage]))) {
    const file = await screenshot(page, 'search', log.label);
    throw new Error(`Search for "${searchTerm}" got no response within ${t.searchResponse / 1000}s. ` +
      `URL was ${page.url()}; screenshot saved to ${file}`);
  }
  log('Search URL:', page.url());
}

// Resolves true as soon as any of the promises resolves true, or false once all resolve false
function firstTrue(promises) {
  return new Promise(resolve => {
    let pending = promises.length;
    for (const p of promises) {
      p.then(ok => {
        if (ok) resolve(true);
        else if (--pending === 0) resolve(false);
      });
    }
  });
}

// Enter can pick a highlighted suggestion instead of our text (e.g. "funny videos" ->
// "funny videos for babies"). If the search YouTube ran isn't ours, open our search directly.
async function fixWrongSearch(page, searchTerm, log) {
  const ranQuery = (new URL(page.url()).searchParams.get('search_query') || '').trim().toLowerCase();
  if (ranQuery === searchTerm.trim().toLowerCase()) return;

  log(`YouTube searched "${ranQuery}" instead, opening the right search directly`);
  const resultsUrl = new URL('/results', selectors.homeUrl); // www. or m.youtube.com
  resultsUrl.searchParams.set('search_query', searchTerm.trim());
  // A full page load: results come with the page, so there's no old list to mix up with
  await page.goto(resultsUrl.toString());
}

// Waits until at least `minResults` video results are on screen and returns them
async function waitForResults(page, minResults, log) {
  const results = page.locator(selectors.videoResults);
  try {
    await results.nth(minResults - 1).waitFor({ timeout: t.results });
  } catch (err) {
    const file = await screenshot(page, 'results', log.label);
    log.error(`Found ${await results.count()} video results at ${page.url()}; ` +
      `screenshot saved to ${file}`);
    throw err;
  }
  return results;
}

module.exports = { searchOnPage };
