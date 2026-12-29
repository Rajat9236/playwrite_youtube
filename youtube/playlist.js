// One round of a browser's playlist, built from its steps in config.js
const config = require('./config');
const { playFromSearch, playUrl } = require('./player');
const { sleep, shuffle, retry } = require('./utils');

/**
 * Runs every step of this browser's playlist once.
 * - session: the browser from openBrowser()
 * - playlist: its entry in config.browsers ({ name, topics, steps })
 * - round: starts at 0; steps whose result is a function use it to pick a different result each round
 * A failing step is retried (config.retries); if it still fails, it is skipped
 * and the round carries on with the next step.
 * Returns how many steps were skipped.
 */
async function playRound(session, playlist, round) {
  const { page, log } = session;
  const topics = shuffle(playlist.topics); // new random order every round
  let skipped = 0;

  for (const [i, step] of playlist.steps.entries()) {
    // Work out what this step does, and give it a readable name for the logs
    const topic = step.url ? null : topics[step.topic];
    const resultNumber = typeof step.result === 'function' ? step.result(round) : step.result;
    const label = step.url
      ? `step ${i + 1}: play ${step.url}`
      : `step ${i + 1}: play result #${resultNumber} for "${topic}"`;

    try {
      await retry(
        () => (step.url ? playUrl(page, step.url, log) : playFromSearch(page, topic, resultNumber, log)),
        { times: config.retries, delaySeconds: config.retryDelaySeconds, label, log },
      );
    } catch {
      // retry() already logged why; skip this step and go on with the next one
      log(`Skipping ${label}`);
      skipped++;
      continue; // no point waiting for a video that isn't playing
    }

    if (step.waitSeconds) await sleep(step.waitSeconds);
  }
  return skipped;
}

module.exports = { playRound };
