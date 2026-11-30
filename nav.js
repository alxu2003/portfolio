(function () {
  var list = document.querySelector('#navbar ul');
  if (!list) return;

  var pill = document.createElement('span');
  pill.className = 'nav-pill';
  pill.setAttribute('aria-hidden', 'true');
  list.prepend(pill);

  var items = Array.prototype.slice.call(list.querySelectorAll('li'));

  function activeItem() {
    // .is-active may be on the <li> itself or on the <a> inside it.
    return items.find(function (li) {
      return li.classList.contains('is-active') || li.querySelector('.is-active');
    }) || items[0];
  }

  function movePillTo(li) {
    pill.style.transform = 'translateX(' + li.offsetLeft + 'px)';
    pill.style.width = li.offsetWidth + 'px';
    pill.style.opacity = '1';
  }

  // Only follow hover on devices with a real hover (mouse/trackpad). On touch
  // screens a tap triggers a "sticky" hover that never ends, which would leave
  // the pill stuck on whatever link was last tapped.
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  items.forEach(function (li) {
    li.addEventListener('mouseenter', function () {
      if (canHover.matches) movePillTo(li);
    });
  });

  // Listening on the <ul> (not each <li>) means moving between adjacent
  // links doesn't trigger a leave-then-enter flicker.
  list.addEventListener('mouseleave', function () {
    movePillTo(activeItem());
  });

  function currentTarget() {
    var hovered = canHover.matches && list.querySelector('li:hover');
    return hovered || activeItem();
  }

  // Re-measure whenever the links' size changes: web font swapping in,
  // viewport/orientation changes, the iOS address bar resizing, etc.
  // Coalesced to one measure+move per frame.
  var remeasureScheduled = false;
  function scheduleRemeasure() {
    if (remeasureScheduled) return;
    remeasureScheduled = true;
    requestAnimationFrame(function () {
      remeasureScheduled = false;
      movePillTo(currentTarget());
    });
  }

  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(scheduleRemeasure);
    ro.observe(list);
    items.forEach(function (li) { ro.observe(li); });
  }
  window.addEventListener('resize', scheduleRemeasure);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(scheduleRemeasure);
  }

  // Place the pill under the active link immediately, with no transition,
  // so it doesn't visibly glide in from the left edge on first paint.
  pill.style.transition = 'none';
  movePillTo(activeItem());
  void pill.offsetHeight; // force a reflow before re-enabling the transition
  pill.style.transition = '';
})();
