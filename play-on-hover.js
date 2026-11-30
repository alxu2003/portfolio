(function () {
  const videos = document.querySelectorAll('video.video-card-screen');
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  // Mouse/trackpad: play while hovered.
  videos.forEach(vid => {
    vid.addEventListener('mouseenter', () => {
      if (canHover.matches) vid.play();
    });
    vid.addEventListener('mouseleave', () => {
      if (canHover.matches) vid.pause();
    });
  });

  // Touch screens: no hover, so play while at least half the video is on screen.
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    if (canHover.matches) return;
    entries.forEach(entry => {
      const vid = entry.target;
      if (entry.isIntersecting) {
        vid.play().catch(() => {});
        vid.classList.add('hover');
      } else {
        vid.pause();
        vid.classList.remove('hover');
      }
    });
  }, { threshold: 0.5 });

  videos.forEach(vid => observer.observe(vid));
})();
