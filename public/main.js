/* Musicphile landing page — small progressive enhancements only. */
(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Scroll reveal
     Elements are visible by default. The hidden state is only armed once this
     script runs, so content never disappears if JavaScript fails to load.
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (revealItems.length && 'IntersectionObserver' in window && !motionQuery.matches) {
    document.documentElement.classList.add('reveal-ready');

    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          instance.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.1 }
    );

    revealItems.forEach((item) => observer.observe(item));
  }

  /* ------------------------------------------------------------------------
     Copy button for the macOS command
     ------------------------------------------------------------------------ */
  const copyButtons = document.querySelectorAll('[data-copy-target]');
  if (!copyButtons.length) return;

  const status = document.getElementById('copy-status');

  function legacyCopy(text) {
    const proxy = document.createElement('textarea');
    proxy.className = 'copy-proxy';
    proxy.value = text;
    proxy.setAttribute('readonly', '');
    proxy.setAttribute('aria-hidden', 'true');
    proxy.tabIndex = -1;
    document.body.appendChild(proxy);
    proxy.focus({ preventScroll: true });
    proxy.select();
    proxy.setSelectionRange(0, text.length);

    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }

    proxy.remove();
    return copied;
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        // Permission denied or unavailable: try the legacy path below.
      }
    }
    return legacyCopy(text);
  }

  function selectElementText(element) {
    const selection = window.getSelection();
    if (!selection) return;
    const range = document.createRange();
    range.selectNodeContents(element);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  copyButtons.forEach((button) => {
    const target = document.getElementById(button.dataset.copyTarget);
    const label = button.querySelector('.copy-btn__label');
    if (!target) return;

    let resetTimer = 0;

    button.addEventListener('click', async () => {
      const text = target.textContent.trim();
      const copied = await copyText(text);

      window.clearTimeout(resetTimer);

      if (!copied) {
        button.classList.remove('is-copied');
        if (label) label.textContent = 'Copy';
        selectElementText(target);
        if (status) {
          status.textContent =
            'Copying did not work automatically. The command is selected — press Command-C to copy it.';
        }
        return;
      }

      // The legacy fallback briefly moves focus to a proxy textarea.
      if (document.activeElement !== button) {
        button.focus({ preventScroll: true });
      }

      button.classList.add('is-copied');
      if (label) label.textContent = 'Copied';
      if (status) status.textContent = 'Command copied to clipboard.';

      resetTimer = window.setTimeout(() => {
        button.classList.remove('is-copied');
        if (label) label.textContent = 'Copy';
        if (status) status.textContent = '';
      }, 2400);
    });
  });
})();
