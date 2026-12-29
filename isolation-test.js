// Do two Chrome browsers started from code affect each other?
// Run with: node isolation-test.js            (visible windows)
//           node isolation-test.js --headless (no windows)
//
// Launches Chrome A and Chrome B, each with its own temporary profile folder, and checks
// cookies, storage, actions and closing. Then checks that a profile folder already in use
// can't be opened by a second Chrome. Uses a small test page served by the script itself,
// so no internet is needed. The temporary profiles are deleted at the end.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { chromium } = require('playwright');

const HEADLESS = process.argv.includes('--headless');
const PAUSE_SECONDS = HEADLESS ? 0 : 5; // time to look at the windows; no pause without windows

// Waits so you can see what's on screen; does nothing in --headless mode
async function pause(message) {
  if (!PAUSE_SECONDS) return;
  console.log(`   ... pausing ${PAUSE_SECONDS}s: ${message}`);
  await new Promise(resolve => setTimeout(resolve, PAUSE_SECONDS * 1000));
}
const TEST_URL = 'http://isolation.test/'; // not a real site: the script answers it itself

// The test page: a text box, a button, and a line that shows what was submitted
const TEST_PAGE = `<!DOCTYPE html>
<title>Isolation test</title>
<h1 id="name"></h1>
<input id="text"> <button id="submit">Submit</button>
<p>Submitted: <span id="output">(nothing)</span></p>
<script>
  document.getElementById('submit').onclick = () => {
    document.getElementById('output').textContent = document.getElementById('text').value;
  };
</script>`;

const results = [];
function check(name, passed, detail) {
  results.push({ check: name, result: passed ? 'PASS' : 'FAIL', detail });
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}: ${detail}`);
}

// Starts one Chrome with its own profile folder and opens the test page in it
async function launchChrome(name, profileDir) {
  const context = await chromium.launchPersistentContext(profileDir, {
    headless: HEADLESS,
    channel: 'chrome',
    viewport: { width: 640, height: 400 },
    timeout: 30000,
  });
  // Answer requests to TEST_URL with our page instead of going to the internet
  await context.route(TEST_URL + '**', route =>
    route.fulfill({ contentType: 'text/html', body: TEST_PAGE }));
  const page = context.pages()[0] || (await context.newPage());
  await page.goto(TEST_URL);
  await page.locator('#name').evaluate((el, n) => { el.textContent = `Chrome ${n}`; }, name);
  return { name, context, page };
}

(async () => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'isolation-test-'));
  const dirA = path.join(tempRoot, 'profile-A');
  const dirB = path.join(tempRoot, 'profile-B');
  let A, B;

  try {
    // Start both at the same time
    [A, B] = await Promise.all([launchChrome('A', dirA), launchChrome('B', dirB)]);
    console.log('Started Chrome A and Chrome B, each with its own profile folder\n');
    await pause('two separate windows, headed "Chrome A" and "Chrome B"');

    // 1. Cookies: set one in A, look for it in B
    await A.page.evaluate(() => { document.cookie = 'who=A; path=/'; });
    const cookiesA = await A.page.evaluate(() => document.cookie);
    const cookiesB = await B.page.evaluate(() => document.cookie);
    check('1. Separate cookies', cookiesA.includes('who=A') && !cookiesB.includes('who=A'),
      `A sees "${cookiesA}", B sees "${cookiesB || '(no cookies)'}"`);

    // 2. localStorage: same idea
    await A.page.evaluate(() => localStorage.setItem('who', 'A'));
    const storageB = await B.page.evaluate(() => localStorage.getItem('who'));
    check('2. Separate storage', storageB === null,
      `A saved who=A; B reads ${storageB === null ? 'nothing' : `"${storageB}"`}`);

    // 3. Both type and click at the same time; each should only see its own text
    await Promise.all([A, B].map(async ({ name, page }) => {
      await page.fill('#text', `typed in ${name}`);
      await page.click('#submit');
    }));
    const outA = await A.page.textContent('#output');
    const outB = await B.page.textContent('#output');
    check('3. Independent actions', outA === 'typed in A' && outB === 'typed in B',
      `A shows "${outA}", B shows "${outB}"`);
    await pause('each window shows only its own "Submitted:" text');

    // 5 (before closing B). A profile folder that's in use can't be opened again:
    // try to start a second Chrome on B's folder while B is still running
    let lockDetail, locked;
    try {
      const extra = await chromium.launchPersistentContext(dirB, {
        headless: HEADLESS, channel: 'chrome', timeout: 30000,
      });
      locked = false;
      lockDetail = 'a second Chrome opened the same profile folder';
      await extra.close();
    } catch (err) {
      locked = true;
      lockDetail = `second Chrome refused: ${err.message.split('\n')[0].slice(0, 120)}`;
    }
    await pause("Chrome B's window now has an extra tab: the refused Chrome handed its request to B");

    // 4. Close A; B should keep working
    await A.context.close();
    A = null;
    await B.page.fill('#text', 'still alive');
    await B.page.click('#submit');
    const afterClose = await B.page.textContent('#output');
    check('4. Closing A leaves B running', afterClose === 'still alive',
      `after A closed, B still works and shows "${afterClose}"`);
    await pause('Chrome A is gone; Chrome B is still open and shows "still alive"');

    check('5. Profile in use is locked', locked, lockDetail);
  } catch (err) {
    console.error('Test stopped early:', err.message.split('\n')[0]);
  } finally {
    if (A) await A.context.close().catch(() => {});
    if (B) await B.context.close().catch(() => {});
    // Delete the temporary profiles (retries: Windows can hold files for a moment after Chrome exits)
    fs.rmSync(tempRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
  }

  console.log();
  console.table(results);
  const failed = results.filter(r => r.result === 'FAIL').length;
  console.log(failed ? `${failed} check(s) failed` : 'All checks passed: the two Chromes are isolated');
})();
