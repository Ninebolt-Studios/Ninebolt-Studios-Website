/* Ninebolt donate tab.
   PUT YOUR DONATION LINK HERE (for example https://ko-fi.com/nineboltstudios). Every game's
   "Support" button opens this page's Donate tab, so this is the only place the link lives. */
(function () {
  'use strict';
  const KOFI = 'https://ko-fi.com/nineboltstudios';
  const PAYMENTS_READY = false; // set to true once Ko-fi can accept payments (Stripe connected)
  const DONATE_URL = PAYMENTS_READY ? KOFI : '';

  const box = document.getElementById('donateBox');
  if (!box) return;
  if (DONATE_URL) {
    box.innerHTML = '<a class="btn go donate-btn" target="_blank" rel="noopener" href="' + DONATE_URL.replace(/"/g, '') + '">☕ Support Ninebolt Studios</a>' +
      '<p class="donate-note">Opens our page on a secure donation site. Thank you!</p>';
  } else {
    box.innerHTML = '<span class="btn ghost donate-btn" aria-disabled="true">☕ Donations open soon</span>' +
      '<p class="donate-note">We\'re setting this up. Check back soon!</p>';
  }
  // games link here with #donate: make sure the section scrolls into view after the cards render
  if (location.hash === '#donate') setTimeout(() => document.getElementById('donate').scrollIntoView({ behavior: 'smooth' }), 400);
})();
