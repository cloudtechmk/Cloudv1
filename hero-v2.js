/* ===== CloudTech hero v2: plays the lights-on film when the loader lifts =====
   Load AFTER app.js. Falls back to the still crossfade if video can't play
   (reduced motion, Save-Data, autoplay blocked, slow network). */
(function () {
  'use strict';
  var body = document.body;
  var v = document.querySelector('.hero__video');
  var scene = document.getElementById('heroScene');
  if (!v) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  if (reduce || saveData) { v.remove(); return; }

  /* pick the right file for the screen */
  var mobile = window.matchMedia('(max-width: 640px)').matches;
  v.src = v.getAttribute(mobile ? 'data-src-m' : 'data-src');
  v.load();

  /* KNX scene readout, timed to the cascade in the film (seconds → label) */
  var steps = [
    [0.0, 'SCENE · STANDBY', 0],
    [0.8, 'SCENE · WELCOME HOME', 3],
    [2.0, 'KITCHEN · ON', 7],
    [3.2, 'DINING · 40%', 11],
    [4.2, 'LIVING · FIREPLACE', 15],
    [5.4, 'BEDROOM · 30%', 19],
    [6.6, 'GARDEN + POOL · ON', 24]
  ];
  var TOTAL = 24, last = -1;
  var show = function (t) {
    if (!scene) return;
    var i = 0; while (i + 1 < steps.length && t >= steps[i + 1][0]) i++;
    if (i === last) return; last = i;
    var n = ('0' + steps[i][2]).slice(-2);
    scene.innerHTML = steps[i][1] + ' &nbsp;<b>' + n + '/' + TOTAL + '</b>';
  };

  var started = false;
  var start = function () {
    if (started) return; started = true;
    var p = v.play();
    if (p && p.then) p.then(function () { body.classList.add('has-video'); }).catch(function () { v.remove(); });
    else body.classList.add('has-video');
  };

  v.addEventListener('timeupdate', function () { show(v.currentTime); });
  v.addEventListener('ended', function () { show(99); body.classList.add('video-done'); });
  v.addEventListener('error', function () { v.remove(); body.classList.remove('has-video'); });

  /* start the film exactly when app.js turns the lights on */
  var check = function () {
    if (body.classList.contains('lights-on')) {
      if (v.readyState >= 3) start();
      else v.addEventListener('canplay', start, { once: true });
      /* network too slow → keep the still crossfade, don't pop the video in late */
      setTimeout(function () { if (!started) v.remove(); }, 3500);
      return true;
    }
  };
  if (!check()) new MutationObserver(function (m, o) { if (check()) o.disconnect(); })
    .observe(body, { attributes: true, attributeFilter: ['class'] });
  show(0);
})();
