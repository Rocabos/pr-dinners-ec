(function () {
  if (window.VpPlpCardVariants) return;

  var SCRIPT_SELECTOR = 'script[data-vp-plp-variants]';
  var CARD_SELECTOR = 'product-card';
  var PRICE_SELECTOR = '.card__information .price, .price';
  var SWATCH_SELECTOR = 'button.swatch[data-variant-media]';

  function parseData(script) {
    try {
      return JSON.parse(script.textContent);
    } catch (e) {
      return null;
    }
  }

  function buildMediaMap(variants) {
    var map = new Map();
    variants.forEach(function (variant) {
      if (!variant.featuredMedia) return;
      var existing = map.get(variant.featuredMedia);
      if (!existing || (!existing.available && variant.available)) {
        map.set(variant.featuredMedia, variant);
      }
    });
    return map;
  }

  function hideUnavailableSwatches(card, variants) {
    var availableMedia = new Set();

    variants.forEach(function (variant) {
      if (variant.available && variant.featuredMedia) {
        availableMedia.add(variant.featuredMedia);
      }
    });

    card.querySelectorAll(SWATCH_SELECTOR).forEach(function (swatch) {
      var media = swatch.dataset.variantMedia;
      if (!media || availableMedia.has(media)) return;
      swatch.hidden = true;
      swatch.setAttribute('aria-hidden', 'true');
      swatch.style.display = 'none';
    });
  }

  function renderPriceHtml(variant) {
    var onSale = Boolean(variant.compareAt);
    var html = '<div class="price__container">';
    html += '<div class="price__regular">';
    html += '<span class="price-item price-item--regular font-bold">' + variant.price + '</span>';
    html += '</div>';

    if (onSale) {
      html += '<div class="price__sale">';
      html += '<span class="price-item price-item--sale price-item--last">' + variant.price + '</span>';
      html += '<span><s class="price-item price-item--regular">' + variant.compareAt + '</s></span>';
      html += '</div>';
    }

    html += '</div>';
    return { html: html, onSale: onSale };
  }

  function applyPrice(priceEl, variant) {
    if (!priceEl || !variant) return;
    var result = renderPriceHtml(variant);
    priceEl.innerHTML = result.html;
    priceEl.classList.toggle('price--on-sale', result.onSale);
  }

  function withVariantParam(url, variantId) {
    try {
      var parsed = new URL(url, window.location.origin);
      parsed.searchParams.set('variant', String(variantId));
      return parsed.pathname + parsed.search + parsed.hash;
    } catch (e) {
      return url;
    }
  }

  function collectProductLinks(card) {
    var links = [];
    var handleEl = card.querySelector('[data-product-handle]');
    var handle = handleEl ? handleEl.getAttribute('data-product-handle') : '';

    card.querySelectorAll('a[href*="/products/"]').forEach(function (anchor) {
      var href = anchor.getAttribute('href');
      if (!href) return;
      if (handle && href.indexOf('/products/' + handle) === -1) return;
      links.push({ el: anchor, href: href, attr: 'href' });
    });

    card.querySelectorAll('[data-product-url]').forEach(function (el) {
      var href = el.getAttribute('data-product-url');
      if (!href) return;
      if (handle && href.indexOf('/products/' + handle) === -1) return;
      links.push({ el: el, href: href, attr: 'data-product-url' });
    });

    return links;
  }

  function applyLinks(links, variantId) {
    links.forEach(function (item) {
      item.el.setAttribute(item.attr, withVariantParam(item.href, variantId));
    });
  }

  function restoreLinks(links) {
    links.forEach(function (item) {
      item.el.setAttribute(item.attr, item.href);
    });
  }

  function bindCard(card) {
    if (!card || card.dataset.vpPlpVariantsBound === 'true') return;

    var script = card.querySelector(SCRIPT_SELECTOR);
    if (!script) return;

    var data = parseData(script);
    if (!data || !data.variants || !data.variants.length) return;

    var priceEl = card.querySelector(PRICE_SELECTOR);
    if (!priceEl) return;

    card.dataset.vpPlpVariantsBound = 'true';

    var mediaMap = buildMediaMap(data.variants);
    var defaultPriceHtml = priceEl.innerHTML;
    var defaultPriceClass = priceEl.className;
    var productLinks = collectProductLinks(card);

    hideUnavailableSwatches(card, data.variants);

    function onSwatch(event) {
      var swatch = event.target.closest(SWATCH_SELECTOR);
      if (!swatch || swatch.hidden) return;

      var variant = mediaMap.get(swatch.dataset.variantMedia);
      if (!variant || !variant.available) return;

      applyPrice(priceEl, variant);
      applyLinks(productLinks, variant.id);
    }

    function onLeave(event) {
      if (event.type === 'focusout' && card.contains(event.relatedTarget)) return;
      priceEl.innerHTML = defaultPriceHtml;
      priceEl.className = defaultPriceClass;
      restoreLinks(productLinks);
    }

    card.addEventListener('mouseover', onSwatch, { passive: true });
    card.addEventListener('focusin', onSwatch, { passive: true });
    card.addEventListener('touchstart', onSwatch, { passive: true });
    card.addEventListener('mouseleave', onLeave, { passive: true });
    card.addEventListener('focusout', onLeave, { passive: true });
  }

  function init(root) {
    var scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll(CARD_SELECTOR).forEach(bindCard);
  }

  window.VpPlpCardVariants = { init: init };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      init(document);
    });
  } else {
    init(document);
  }

  document.addEventListener('shopify:section:load', function (event) {
    init(event.target);
  });
})();
