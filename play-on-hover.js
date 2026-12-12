(function () {
  const videos = document.querySelectorAll('video.video-card-screen');
  const HOLD_MS = 150; // how long a finger must stay still before it counts as a hold
  const hasIO = 'IntersectionObserver' in window;
  const state = new WeakMap();

  videos.forEach(vid => {
    const s = { holding: false, visible: !hasIO, timer: null };
    state.set(vid, s);

    const startHold = () => {
      s.holding = true;
      vid.pause();
    };

    vid.addEventListener('pointerdown', e => {
      vid.setPointerCapture(e.pointerId); // still get pointerup if the pointer leaves the video
      clearTimeout(s.timer);

      if (e.pointerType === 'mouse') {
        if (e.button !== 0) return;       // left button only
        startHold();
        return;
      }
      // Touch/pen: wait to see whether this is a hold or a swipe
      s.timer = setTimeout(startHold, HOLD_MS);
    });

    // Once holding, block scrolling. Must be non-passive for preventDefault() to work.
    vid.addEventListener('touchmove', e => {
      if (s.holding) e.preventDefault();
    }, { passive: false });

    const release = () => {
      clearTimeout(s.timer);
      if (!s.holding) return;
      s.holding = false;
      if (s.visible) vid.play().catch(() => {});
    };
    vid.addEventListener('pointerup', release);
    vid.addEventListener('pointercancel', release); // fires when a swipe turns into a scroll

    vid.addEventListener('contextmenu', e => e.preventDefault());
  });

  if (!hasIO) return;

  // Play videos while at least half is on screen; pause them when they leave.
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const vid = entry.target;
      const s = state.get(vid);
      s.visible = entry.isIntersecting;

      if (entry.isIntersecting) {
        vid.classList.add('play');
        if (!s.holding) vid.play().catch(() => {});
      } else {
        vid.pause();
        vid.classList.remove('play');
      }
    });
  }, { threshold: 0.5 });

  videos.forEach(vid => observer.observe(vid));
})();