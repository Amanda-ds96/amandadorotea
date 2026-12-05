/**
 * Amanda.com — Homepage transition & interaction controller
 * Transitions Desktop - 1 ("Hi, welcome to my story") to Desktop - 3 ("Driven by curiosity...")
 * after a short delay, and allows replaying the transition by clicking the wing mark.
 */
(function () {
  const skyHero = document.getElementById('sky-hero');
  const wingToggle = document.getElementById('wing-toggle');

  if (!skyHero) return;

  const TRANSITION_DELAY_MS = 1800;
  let timerId = null;

  function showStatement() {
    skyHero.classList.add('is-story-ready');
  }

  function scheduleTransition() {
    clearTimeout(timerId);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      showStatement();
      return;
    }
    timerId = setTimeout(showStatement, TRANSITION_DELAY_MS);
  }

  // Initial timed transition from Desktop - 1 to Desktop - 3
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleTransition);
  } else {
    scheduleTransition();
  }

  // Clicking the wing mark toggles or replays the intro state
  if (wingToggle) {
    wingToggle.addEventListener('click', function () {
      if (skyHero.classList.contains('is-story-ready')) {
        skyHero.classList.remove('is-story-ready');
        scheduleTransition();
      } else {
        clearTimeout(timerId);
        showStatement();
      }
    });
  }

  // Bird click/tap toggle for touch devices (alongside CSS :hover)
  const birdArch = document.getElementById('bird-arch');
  const birdTrigger = document.getElementById('bird-trigger');

  if (birdArch && birdTrigger) {
    birdTrigger.addEventListener('click', function (e) {
      e.stopPropagation();
      const isActive = birdArch.classList.toggle('is-bird-active');
      birdTrigger.setAttribute('aria-expanded', String(isActive));
    });

    document.addEventListener('click', function (e) {
      if (birdArch.classList.contains('is-bird-active') && !birdArch.contains(e.target)) {
        birdArch.classList.remove('is-bird-active');
        birdTrigger.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && birdArch.classList.contains('is-bird-active')) {
        birdArch.classList.remove('is-bird-active');
        birdTrigger.setAttribute('aria-expanded', 'false');
        birdTrigger.blur();
      }
    });
  }
})();
