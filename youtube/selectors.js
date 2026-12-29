// Every YouTube selector in one place, one set per site:
// - desktop: www.youtube.com
// - mobile:  m.youtube.com (served when config.device is a phone)
// YouTube renames its classes now and then: when a step stops finding something,
// this is the file to fix. Where a string has two selectors, one is for YouTube's
// older layout and one for its newer layout.
const config = require('./config');

const desktop = {
  homeUrl: 'https://www.youtube.com/',

  // Search box at the top of the page
  searchBox: 'input[name="search_query"]',

  // Magnifying-glass icon that opens the search box when it's hidden (narrow window).
  // ":visible" skips the wide layout's hidden submit button, also labelled "Search".
  searchIcon: '#search-button-narrow:visible, button[aria-label="Search"]:visible',

  // Suggestion dropdown under the search box
  suggestions: '.ytSearchboxComponentSuggestionsContainer, .sbdd_a',

  // Video results on the results page. Direct children of #contents only, so ads and
  // shelves are skipped. Only "/watch" links, so Shorts ("/shorts/...") are skipped;
  // in the newer layout links containing "list=" are playlists, also skipped.
  videoResults: [
    'ytd-search ytd-item-section-renderer > #contents > ytd-video-renderer a#video-title[href^="/watch"]',
    'ytd-search ytd-item-section-renderer > #contents > yt-lockup-view-model a.ytLockupMetadataViewModelTitle[href^="/watch"]:not([href*="list="])',
  ].join(', '),

  // Player
  video: 'video',
  adShowing: '#movie_player.ad-showing',
  skipAdButton: '.ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern',
  playerError: '#movie_player .ytp-error',

  // Cookie consent button (shown in some regions), matched by its text
  acceptCookiesText: /accept all/i,
};

// BEST GUESSES: check each one in Chrome DevTools' device mode (see the notes below)
const mobile = {
  homeUrl: 'https://m.youtube.com/',

  // On mobile the search box is always hidden until you tap the search icon
  searchBox: 'input.searchbox-input, input[name="search"]',
  searchIcon: 'button[aria-label="Search YouTube"]:visible, button[aria-label="Search"]:visible',

  // The mobile site shows suggestions as a full list, not a dropdown over the page;
  // null = skip the suggestion step
  suggestions: null,

  // Video results: the link in each video's details. Only "/watch" links, so Shorts are skipped.
  videoResults: [
    'ytm-search ytm-video-with-context-renderer .media-item-metadata a[href^="/watch"]',
    'ytm-search yt-lockup-view-model a[href^="/watch"]:not([href*="list="])',
  ].join(', '),

  // Player. ".html5-video-player" is the player's class on both sites
  video: 'video',
  adShowing: '.html5-video-player.ad-showing',
  skipAdButton: '.ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern',
  playerError: '.html5-video-player .ytp-error',

  acceptCookiesText: /accept all/i,
};

// Everything else imports this file and gets the set for the current device
module.exports = config.device === 'desktop' ? desktop : mobile;
