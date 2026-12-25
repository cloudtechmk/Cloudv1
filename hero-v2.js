/* ===== CloudTech hero v2: the house switches its lights on as you scroll =====
   Load AFTER app.js. The hero is pinned (sticky) inside #heroTrack; scrolling
   through the track scrubs the lights-on film from dark to fully lit and the
   HUD counts the lights. Falls back to scrolling between the two stills if the
   video can't load, and to the plain lit still with reduced motion. */
(function () {
  'use strict';
  var body = document.body, root = document.documentElement;
  var track = document.getElementById('heroTrack');
  var v = document.querySelector('.hero__video');
  var scene = document.getElementById('heroScene');
  if (!track || !v) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  if (reduce) { v.remove(); return; }           /* lit still, no pinning */

  body.classList.add('hero-scrub');               /* CSS: tall track + sticky hero */

  /* KNX scene readout, timed to the cascade in the film (seconds → label) */
  var steps = [
    [0.0, 'SCROLL TO SWITCH ON ↓', 0],
    [0.8, 'SCENE · WELCOME HOME', 3],
    [2.0, 'KITCHEN · ON', 7],
    [3.2, 'DINING · 40%', 11],
    [4.2, 'LIVING · FIREPLACE', 15],
    [5.4, 'BEDROOM · 30%', 19],
    [6.6, 'GARDEN + POOL · ON', 24]
  ];
  var TOTAL = 24, last = -1, DUR = 8;
  var show = function (t) {
    if (!scene) return;
    var i = 0; while (i + 1 < steps.length && t >= steps[i + 1][0]) i++;
    if (i === last) return; last = i;
    var n = ('0' + steps[i][2]).slice(-2);
    scene.innerHTML = steps[i][1] + (i ? ' &nbsp;<b>' + n + '/' + TOTAL + '</b>' : '');
  };

  /* scroll progress through the track: 0 = top (dark), 1 = fully lit */
  var progress = function () {
    var r = track.getBoundingClientRect(), span = r.height - window.innerHeight;
    return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
  };

  var ready = false, target = 0, cur = 0, raf = 0;
  var paint = function () {
    raf = 0;
    var p = progress();
    root.style.setProperty('--hero-p', p.toFixed(3));
    target = p * DUR;
    if (!ready) {                                  /* no video (yet): crossfade the stills */
      root.style.setProperty('--hero-lit', p.toFixed(3));
      show(target);
      return;
    }
    cur += (target - cur) * 0.25;                  /* ease toward the scroll position */
    if (Math.abs(target - cur) < 0.01) cur = target;
    var t = Math.min(cur, DUR - 0.04);
    if (!v.seeking && Math.abs(v.currentTime - t) > 0.03) v.currentTime = t;
    show(cur);
    if (cur !== target) raf = requestAnimationFrame(paint);
  };
  var kick = function () { if (!raf) raf = requestAnimationFrame(paint); };
  /* keep the nav transparent while it still sits over the pinned dark hero */
  var nav = document.getElementById('nav');
  var navOverHero = function () {
    if (nav && track.getBoundingClientRect().bottom > nav.offsetHeight) nav.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', navOverHero, { passive: true });
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);
  v.addEventListener('seeked', kick);
  paint();

  if (saveData) { v.remove(); return; }           /* stills only, still driven by scroll */

  var fail = function () { ready = false; body.classList.remove('has-video'); if (v.parentNode) v.remove(); kick(); };
  var mobile = window.matchMedia('(max-width: 640px)').matches;
  v.addEventListener('error', fail);
  v.addEventListener('loadeddata', function () {
    DUR = v.duration || DUR;
    /* iOS only paints frames of a video that has been played once */
    var p = v.play();
    var go = function () {
      v.pause(); ready = true; cur = target = progress() * DUR;
      v.currentTime = Math.min(cur, DUR - 0.04);
      body.classList.add('has-video'); kick();
    };
    if (p && p.then) p.then(go).catch(go); else go();
  }, { once: true });
  /* the film starts to load after the page itself, so the first view is fast */
  var start = function () { v.preload = 'auto'; v.src = v.getAttribute(mobile ? 'data-src-m' : 'data-src'); v.load(); };
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
})();
