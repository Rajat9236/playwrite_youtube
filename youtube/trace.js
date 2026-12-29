// Recording a Playwright trace per round, to replay later in Trace Viewer:
//   npx playwright show-trace traces/<file>.zip
// config.trace decides what is kept: 'on-failure', 'always' or 'off'.
// Each browser records its own trace; file names start with the browser name.
const fs = require('fs');
const path = require('path');
const config = require('./config');
const { fileTag } = require('./utils');

// Contexts where tracing.start() was already called (it may only be called once per context)
const tracingStarted = new WeakSet();

// Starts recording a new chunk for this browser's round. Everything until stopRoundTrace() is recorded.
async function startRoundTrace(session, round) {
  if (config.trace === 'off') return;
  const { context } = session;

  if (!tracingStarted.has(context)) {
    await context.tracing.start({
      screenshots: true, // a filmstrip of the page
      snapshots: true,   // the full page (DOM) before and after every action
      sources: true,     // the source code, so you can see which line ran each action
    });
    tracingStarted.add(context);
  }
  // A new chunk per round keeps each trace file to one round instead of the whole run
  await context.tracing.startChunk({ title: `${session.name}, round ${round}` });
}

/**
 * Stops this browser's chunk for the round. Saves it to config.traceDir when config.trace
 * is 'always', or when it's 'on-failure' and the round failed; otherwise throws it away.
 */
async function stopRoundTrace(session, round, failed) {
  if (config.trace === 'off') return;
  const { context, log } = session;
  const keep = config.trace === 'always' || (config.trace === 'on-failure' && failed);

  try {
    if (!keep) {
      await context.tracing.stopChunk(); // no path: the recording is discarded
      return;
    }
    fs.mkdirSync(config.traceDir, { recursive: true });
    const time = new Date().toISOString().replace(/[:.]/g, '-'); // file-name safe
    // e.g. browser-2-round-0-failed-2026-12-18T10-00-00-000Z.zip
    const file = path.join(config.traceDir,
      `${fileTag(session.name)}-round-${round}-${failed ? 'failed' : 'ok'}-${time}.zip`);
    await context.tracing.stopChunk({ path: file });
    log(`Trace saved: ${file}`);
    log(`  Open it with: npx playwright show-trace "${file}"`);
  } catch (err) {
    // A tracing problem should never stop the run itself
    log.error('Could not save the trace:', err.message.split('\n')[0]);
  }
}

module.exports = { startRoundTrace, stopRoundTrace };
