(function () {
  var MOBILE_QUERY = '(max-width: 749px)';

  function destroy(section) {
    if (!section) return;
    var track = section.querySelector('[data-vp-bh-track]');
    if (!track) return;
    var clones = track.querySelectorAll('[data-vp-bh-clone]');
    for (var i = 0; i < clones.length; i++) {
      clones[i].remove();
    }
    section.classList.remove('is-marquee');
  }

  function setup(section) {
    if (!section) return;
    destroy(section);

    if (!window.matchMedia(MOBILE_QUERY).matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var track = section.querySelector('[data-vp-bh-track]');
    var list = section.querySelector('[data-vp-bh-list]');
    if (!track || !list || !list.children.length) return;

    var clone = list.cloneNode(true);
    clone.removeAttribute('data-vp-bh-list');
    clone.setAttribute('data-vp-bh-clone', '');
    clone.setAttribute('aria-hidden', 'true');
    var cloneItems = clone.querySelectorAll('*');
    for (var i = 0; i < cloneItems.length; i++) {
      var attrs = cloneItems[i].attributes;
      for (var a = attrs.length - 1; a >= 0; a--) {
        var name = attrs[a].name;
        if (name.indexOf('shopify') !== -1) {
          cloneItems[i].removeAttribute(name);
        }
      }
    }
    track.appendChild(clone);
    section.classList.add('is-marquee');
  }

  function setupAll(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var sections = scope.querySelectorAll('[data-vp-beneficios-home]');
    for (var i = 0; i < sections.length; i++) {
      setup(sections[i]);
    }
    if (scope.matches && scope.matches('[data-vp-beneficios-home]')) {
      setup(scope);
    }
  }

  function onSectionLoad(event) {
    var section = event.target && event.target.querySelector
      ? event.target.querySelector('[data-vp-beneficios-home]')
      : null;
    if (section) setup(section);
  }

  function onSectionUnload(event) {
    var section = event.target && event.target.querySelector
      ? event.target.querySelector('[data-vp-beneficios-home]')
      : null;
    destroy(section);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setupAll(document);
    });
  } else {
    setupAll(document);
  }

  document.addEventListener('shopify:section:load', onSectionLoad);
  document.addEventListener('shopify:section:unload', onSectionUnload);
  window.addEventListener('resize', function () {
    setupAll(document);
  });
})();
