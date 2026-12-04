"use strict";
// Track the last right-clicked element so the background script can extract
// inline <svg> elements or CSS background-image URLs when srcUrl is absent.
document.addEventListener(
  "contextmenu",
  (e) => {
    globalThis.__imageSaverTarget = e.target;
  },
  true
);
