// All settings in one place: change the behaviour here without touching the logic.
const path = require('path');
const device = 'desktop';

module.exports = {
  device,

  // How many times each browser runs its playlist, and how long its last video plays before closing
  rounds: 5,
  finalWaitSeconds: 60,


browsers: [
  {
    name: 'Browser 1',
    topics: [
      'education video', 'travel video', 'pre wedding songs', 'punjabi songs',
      'wedding songs', 'Shubam Priya Prewedding', 'pre wedding',
      'best location to roam', 'love mashups', 'funny videos', 'pre wedding ideas',
    ],
    steps: [
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 100 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 90 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 100 },
      { topic: 0, result: round => round + 1, waitSeconds: 300 },
      { topic: 1, result: 6, waitSeconds: 60 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 100 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 180 },
      { topic: 2, result: round => round + 2, waitSeconds: 60 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 100 },
      { topic: 3, result: round => round + 3, waitSeconds: 100 },
    ],
  },
  {
    name: 'Browser 2',
    topics: ['education video', 'best location to roam', 'travel video', 'funny videos'],
    steps: [
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 180 },
      { topic: 0, result: 1, waitSeconds: 100 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 50 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 100 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 90 },
      { topic: 1, result: round => round + 1, waitSeconds: 100 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 180 },
      { topic: 2, result: 3, waitSeconds: 0 },
    ],
  },
  {
    name: 'Browser 3',
    topics: [
      'education video', 'travel video', 'pre wedding songs', 'punjabi songs',
      'wedding songs', 'Shubam Priya Prewedding', 'pre wedding',
      'best location to roam', 'love mashups', 'funny videos', 'pre wedding ideas',
    ],
    steps: [
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 70 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 100 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 100 },
      { topic: 0, result: round => round + 1, waitSeconds: 60 },
      { topic: 1, result: 6, waitSeconds: 60 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 100 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 180 },
      { topic: 2, result: round => round + 2, waitSeconds: 60 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 70 },
      { topic: 3, result: round => round + 3, waitSeconds: 0 },
    ],
  },
  {
    name: 'Browser 4',
    topics: [
      'punjabi songs', 'travel video', 'funny videos', 'wedding songs',
      'education video', 'pre wedding ideas',
    ],
    steps: [
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 120 },
      { topic: 0, result: round => round + 2, waitSeconds: 80 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 90 },
      { topic: 1, result: 4, waitSeconds: 150 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 60 },
      { topic: 2, result: round => round + 1, waitSeconds: 100 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 130 },
      { topic: 3, result: 5, waitSeconds: 60 },
    ],
  },
  {
    name: 'Browser 5',
    topics: [
      'pre wedding', 'love mashups', 'education video', 'best location to roam',
      'punjabi songs', 'Shubam Priya Prewedding',
    ],
    steps: [
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 110 },
      { topic: 0, result: 3, waitSeconds: 60 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 150 },
      { topic: 1, result: round => round + 1, waitSeconds: 90 },
      { topic: 2, result: round => round + 2, waitSeconds: 180 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 70 },
      { topic: 3, result: 7, waitSeconds: 100 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 120 },
    ],
  },
  {
    name: 'Browser 6',
    topics: [
      'wedding songs', 'funny videos', 'travel video', 'pre wedding songs',
      'education video', 'love mashups',
    ],
    steps: [
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 80 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 140 },
      { topic: 0, result: round => round + 3, waitSeconds: 100 },
      { topic: 1, result: 2, waitSeconds: 60 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 160 },
      { topic: 2, result: round => round + 1, waitSeconds: 90 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 100 },
      { topic: 3, result: 5, waitSeconds: 120 },
    ],
  },
  {
    name: 'Browser 7',
    topics: [
      'Shubam Priya Prewedding', 'punjabi songs', 'best location to roam',
      'education video', 'pre wedding ideas', 'funny videos',
    ],
    steps: [
      { topic: 0, result: 2, waitSeconds: 100 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 90 },
      { topic: 1, result: round => round + 2, waitSeconds: 120 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 180 },
      { topic: 2, result: 4, waitSeconds: 60 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 110 },
      { topic: 3, result: round => round + 1, waitSeconds: 70 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 100 },
    ],
  },
  {
    name: 'Browser 8',
    topics: [
      'travel video', 'wedding songs', 'love mashups', 'pre wedding',
      'education video', 'punjabi songs',
    ],
    steps: [
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 150 },
      { topic: 0, result: round => round + 1, waitSeconds: 80 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 100 },
      { topic: 1, result: 6, waitSeconds: 120 },
      { topic: 2, result: round => round + 3, waitSeconds: 90 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 60 },
      { topic: 3, result: 2, waitSeconds: 180 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 100 },
    ],
  },
  {
    name: 'Browser 9',
    topics: [
      'funny videos', 'education video', 'pre wedding songs',
      'best location to roam', 'Shubam Priya Prewedding', 'travel video',
    ],
    steps: [
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 130 },
      { topic: 0, result: round => round + 1, waitSeconds: 60 },
      { topic: 1, result: 3, waitSeconds: 110 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 90 },
      { topic: 2, result: round => round + 2, waitSeconds: 150 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 100 },
      { topic: 3, result: 5, waitSeconds: 80 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 120 },
    ],
  },
  {
    name: 'Browser 10',
    topics: [
      'pre wedding ideas', 'punjabi songs', 'travel video',
      'love mashups', 'wedding songs', 'education video',
    ],
    steps: [
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 100 },
      { topic: 0, result: 4, waitSeconds: 70 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 160 },
      { topic: 1, result: round => round + 2, waitSeconds: 90 },
      { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 120 },
      { topic: 2, result: 6, waitSeconds: 60 },
      { topic: 3, result: round => round + 1, waitSeconds: 140 },
      { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 80 },
    ],
  },
],


  // The browsers to run at the same time: one Chrome per entry, so 2 entries = 2 Chromes.
  // Each Chrome gets a new, empty profile folder that is deleted when it closes.
  // - name: shown at the start of its log lines and in its trace/screenshot file names (keep it unique)
  // - topics: what this browser searches. They are shuffled every round; step "topic: 0" uses
  //   the first topic of the shuffled list, "topic: 1" the second, and so on.
  // - steps: one round of its playlist, step by step.
  //   - { topic, result }: search a topic and play a result. "result" is the result number
  //     (1 = first), or a function of the round number (round starts at 0).
  //   - { url }: play this exact video.
  //   - waitSeconds: how long to let it play before the next step.
  // browsers: [
  //   {
  //     name: 'Browser 1',
  //     topics: [
  //       'education video', 'travel video', 'pre wedding songs', 'punjabi songs', 'wedding songs',
  //       'Shubam Priya Prewedding', 'pre wedding', 'best location to roam', 'love mashups',
  //       'funny videos', 'pre wedding ideas',
  //     ],
  //     steps: [
  //       { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 100 },
  //       { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 90 },
  //       { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 100 },
  //       { topic: 0, result: round => round + 1, waitSeconds: 300 },
  //       { topic: 1, result: 6, waitSeconds: 60 },
  //       { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 100 },
  //       { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 180 },
  //       { topic: 2, result: round => round + 2, waitSeconds: 60 },
  //       { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 100 },
  //       { topic: 3, result: round => round + 3, waitSeconds: 100 },
  //     ],
  //   },
  //   {
  //     name: 'Browser 2',
  //     topics: ['education video', 'best location to roam', 'travel video', 'funny videos'],
  //     steps: [
  //       { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 180 },  
  //       { topic: 0, result: 1, waitSeconds: 100 },
  //       { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 50 },
  //       { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 100 },
  //       { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 90 },
  //       { topic: 1, result: round => round + 1, waitSeconds: 100 },
  //       { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 180 },
  //       { topic: 2, result: 3, waitSeconds: 0 },
  //     ],
  //   },
  //   {
  //     name: 'Browser 3',
  //     topics: [
  //       'education video', 'travel video', 'pre wedding songs', 'punjabi songs', 'wedding songs',
  //       'Shubam Priya Prewedding', 'pre wedding', 'best location to roam', 'love mashups',
  //       'funny videos', 'pre wedding ideas',
  //     ],
  //     steps: [
  //       { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 70 },
  //       { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 100 },
  //       { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 100 },
  //       { topic: 0, result: round => round + 1, waitSeconds: 60 },
  //       { topic: 1, result: 6, waitSeconds: 60 },
  //       { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 100 },
  //       { url: 'https://youtu.be/IdmE_NniKPw', waitSeconds: 180 },
  //       { topic: 2, result: round => round + 2, waitSeconds: 60 },
  //       { url: 'https://youtu.be/FYZs6r12DjA', waitSeconds: 70 },
  //       { topic: 3, result: round => round + 3, waitSeconds: 0 },
  //     ],
  //   }
  // ],

  // Trace recording, one file per round, for Trace Viewer (npx playwright show-trace <file>):
  // 'on-failure' = keep only rounds where a step was skipped or the round crashed,
  // 'always' = keep every round, 'off' = don't record.
  trace: 'on-failure',
  traceDir: path.join(__dirname, '..', 'traces'),

  // If a step fails, try it again this many times (so 2 = 3 tries in total), waiting
  // retryDelaySeconds between tries. If every try fails, the step is skipped.
  retries: 2,
  retryDelaySeconds: 5,

  // Timeouts, in milliseconds
  timeouts: {
    cookieDialog: 5000,
    searchBoxVisible: 3000,
    suggestionsAppear: 1000,
    suggestionsClose: 2000,
    searchResponse: 15000,
    results: 30000,
    watchPage: 15000,
    adsFinish: 180000,
  },
};
