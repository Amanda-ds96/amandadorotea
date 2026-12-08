/**
 * Amanda.com — Homepage transition & interaction controller
 * Transitions Desktop - 1 ("Hi, welcome to my story") to Desktop - 3 ("Driven by curiosity...")
 * after a short delay, and allows replaying the transition by clicking the wing mark.
 */
(function () {
  const skyHero = document.getElementById('sky-hero');
  const wingToggle = document.getElementById('wing-toggle');

  if (skyHero) {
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

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', scheduleTransition);
    } else {
      scheduleTransition();
    }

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

  // Interactive Case Study Carousels
  document.querySelectorAll('[data-carousel]').forEach(function (carousel) {
    const track = carousel.querySelector('.cs-carousel__track');
    const slides = Array.from(carousel.querySelectorAll('.cs-carousel__slide'));
    const prevBtn = carousel.querySelector('[data-carousel-prev]');
    const nextBtn = carousel.querySelector('[data-carousel-next]');
    const dots = Array.from(carousel.querySelectorAll('.cs-carousel__dot'));
    const counter = carousel.querySelector('[data-carousel-counter]');

    if (!track || slides.length === 0) return;

    let current = 0;

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + (current * 100) + '%)';
      slides.forEach(function (slide, idx) {
        slide.setAttribute('aria-hidden', idx === current ? 'false' : 'true');
      });
      dots.forEach(function (dot, idx) {
        dot.classList.toggle('is-active', idx === current);
        dot.setAttribute('aria-selected', idx === current ? 'true' : 'false');
      });
      if (counter) {
        counter.textContent = (current + 1) + ' / ' + slides.length;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goTo(current - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goTo(current + 1);
      });
    }

    dots.forEach(function (dot, idx) {
      dot.addEventListener('click', function () {
        goTo(idx);
      });
    });

    carousel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(current - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goTo(current + 1);
      }
    });

    // Touch & mouse click-to-drag support
    let touchStartX = 0;
    track.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    track.addEventListener('touchend', function (e) {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        goTo(dx < 0 ? current + 1 : current - 1);
      }
    }, { passive: true });

    let isDragging = false;
    let dragStartX = 0;
    let dragDeltaX = 0;

    track.addEventListener('dragstart', function (e) {
      e.preventDefault();
    });

    track.addEventListener('mousedown', function (e) {
      if (e.button !== 0) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragDeltaX = 0;
      track.classList.add('is-dragging');
    });

    window.addEventListener('mousemove', function (e) {
      if (!isDragging) return;
      dragDeltaX = e.clientX - dragStartX;
      track.style.transform = 'translateX(calc(-' + (current * 100) + '% + ' + dragDeltaX + 'px))';
    });

    function endMouseDrag() {
      if (!isDragging) return;
      isDragging = false;
      track.classList.remove('is-dragging');
      if (Math.abs(dragDeltaX) > 40) {
        goTo(dragDeltaX < 0 ? current + 1 : current - 1);
      } else {
        goTo(current);
      }
      dragDeltaX = 0;
    }

    window.addEventListener('mouseup', endMouseDrag);
    window.addEventListener('blur', endMouseDrag);

    goTo(0);
  });
})();
