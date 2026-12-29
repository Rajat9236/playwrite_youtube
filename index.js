// Start here: node index.js
// Starts one Chrome per entry in config.browsers, all at the same time. Each runs its own
// playlist config.rounds times in its own temporary profile, then closes and deletes it.
// Settings: youtube/config.js. Selectors: youtube/selectors.js.
const config = require('./youtube/config');
const { openBrowser, closeBrowser } = require('./youtube/browser');
const { playRound } = require('./youtube/playlist');
const { sleep } = require('./youtube/utils');
const { startRoundTrace, stopRoundTrace } = require('./youtube/trace');

const line = '-'.repeat(20);

/**
 * Checks config.browsers before any Chrome starts, so a typo fails straight away
 * instead of minutes into the run.
 */
function checkConfig() {
  const problems = [];
  if (!config.browsers.length) problems.push('config.browsers is empty: add at least one browser');

  const names = config.browsers.map(b => b.name);
  for (const name of new Set(names)) {
    if (names.filter(n => n === name).length > 1) {
      problems.push(`two browsers are named "${name}": names must be unique`);
    }
  }

  for (const { name, topics, steps } of config.browsers) {
    steps.forEach((step, i) => {
      if (!step.url && topics[step.topic] === undefined) {
        problems.push(`"${name}" step ${i + 1} uses topic: ${step.topic}, ` +
          `but "${name}" has ${topics.length} topics (topic: 0 to ${topics.length - 1})`);
      }
    });
  }

  if (problems.length) throw new Error(`Fix youtube/config.js:\n  - ${problems.join('\n  - ')}`);
}

/**
 * Everything one browser does: open it, play its playlist config.rounds times, let the last
 * video play, then close it. Returns a summary line for the table at the end.
 */
async function runBrowser(playlist) {
  const session = await openBrowser(playlist.name);
  const { log } = session;
  const summary = { browser: playlist.name, roundsFinished: 0, stepsSkipped: 0 };

  try {
    for (let round = 0; round < config.rounds; round++) {
      log(`${line} Starting playlist iteration ${round} ${line}`);
      await startRoundTrace(session, round);
      let failed = true; // stays true if playRound crashes
      try {
        const skipped = await playRound(session, playlist, round);
        failed = skipped > 0;
        summary.roundsFinished++;
        summary.stepsSkipped += skipped;
        const note = skipped ? ` (${skipped} step${skipped > 1 ? 's' : ''} skipped)` : '';
        log(`${line} Finished playlist iteration ${round}${note} ${line}`);
      } finally {
        // Runs on success and on crash, so a crashed round's trace is still saved
        await stopRoundTrace(session, round, failed);
      }
    }
    // Let the last video play for a while, like the others, before closing
    await sleep(config.finalWaitSeconds);
    return summary;
  } finally {
    // Runs whether the rounds finished or crashed: closes Chrome and deletes its profile folder
    await closeBrowser(session);
  }
}

(async () => {
  checkConfig();
  console.log(`Starting ${config.browsers.length} browser(s): ${config.browsers.map(b => b.name).join(', ')}`);

  // Start every browser at the same time and wait until all of them are done.
  // allSettled (not Promise.all): if one browser crashes, the others keep going.
  const outcomes = await Promise.allSettled(config.browsers.map(runBrowser));

  // One line per browser: how far it got, or why it stopped
  console.log();
  console.table(outcomes.map((outcome, i) => outcome.status === 'fulfilled'
    ? { ...outcome.value, result: 'OK' }
    : { browser: config.browsers[i].name, result: `Crashed: ${outcome.reason.message.split('\n')[0]}` }));
})().catch(err => console.error(err.message));
