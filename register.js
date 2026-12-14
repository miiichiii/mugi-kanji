(() => {
  'use strict';
  if (location.protocol !== 'https:' || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./sw.js', {
    scope: './',
    updateViaCache: 'none'
  }).catch(() => {
    // The game remains usable online if offline storage is unavailable.
  });
})();
