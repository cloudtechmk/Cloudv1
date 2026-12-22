/* CloudTech guides: every language has its own page, so the language buttons open the matching page. */
(function () {
  'use strict';
  var save = function (l) { try { localStorage.setItem('ct-lang', l); } catch (e) {} };
  save(document.documentElement.lang); /* the rest of the site opens in the language being read */
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { save(b.dataset.lang); location.href = b.dataset.href; });
  });
})();
