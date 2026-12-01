/* =====================================================================
   MARUTHI WOOD BEADINGS — SHARED STATE ENGINE  (store.js)
   ---------------------------------------------------------------------
   Single source of truth shared by index.html and admin.html.

   • localStorage persistence .............. key: "maruthi_beadings_v2"
   • Factory-seeded with five architectural showcase photographs
   • Client-side canvas image compressor
       (large phone photos are resized to 1200px max width and
        re-encoded as JPEG at 0.82 quality so localStorage never
        overflows)
   • Cross-tab synchronisation via the window "storage" event,
     plus an in-page "mwb:store-updated" event for same-tab widgets
   • Elegant brand-consistent SVG fallback artwork for offline or
     broken image URLs
   • Shared utilities: INR formatting, storage metering

   Exposed globally as window.MWBStore
   ===================================================================== */

(function (global) {
  'use strict';

  /* ===================================================================
     1. CONSTANTS
  =================================================================== */

  var STORAGE_KEY = 'maruthi_beadings_v2';
  var UPDATE_EVENT = 'mwb:store-updated';

  /* Central brand card — edit these once and every page updates. */
  var BRAND = {
    name: 'Maruthi Wood Beadings',
    tagline: 'Architectural Wood Beadings & Custom Timber Moldings',
    whatsapp: '919845000000',
    phoneDisplay: '+91 98450 00000',
    email: 'info@maruthiwoodbeadings.com',
    address: 'Survey No. 12/3, 2nd Main, Peenya Industrial Area, Bengaluru — 560058, Karnataka, India',
    hours: 'Mon – Sat · 9:30 AM – 7:00 PM',
    domain: 'https://maruthiwoodbeadings.com/'
  };

  /* Full-bleed hero photograph — moulding profiles laid across a sunlit
     craftsman workbench (owner-supplied artwork, local file hero-bg.jpg). */
  var HERO_IMAGE = './hero-bg.jpg';

  /* Factory default showcase items — five architectural profiles. */
  var DEFAULT_ITEMS = [
    {
      id: 'mwb-001',
      profile: 'half-round',
      title: 'Classic Half-Round Door Beading',
      description: 'Smoothly milled solid teak half-round beading designed for flush door panels, glass partitions, and traditional cabinet framing.',
      image: './gallery/beading-1.jpg',
      createdAt: '2026-01-05T09:00:00.000Z',
      updatedAt: '2026-01-05T09:00:00.000Z'
    },
    {
      id: 'mwb-002',
      profile: 'ogee',
      title: 'Architectural Ogee Wall Molding',
      description: 'Deep S-curve decorative timber molding crafted for living room wainscoting, wall frames, and classic ceiling cornices.',
      image: './gallery/beading-2.jpg',
      createdAt: '2026-01-05T09:00:00.000Z',
      updatedAt: '2026-01-05T09:00:00.000Z'
    },
    {
      id: 'mwb-003',
      profile: 'fluted',
      title: 'Fluted Timber Panel Strip',
      description: 'Precision-grooved vertical reed beading strips ideal for feature walls, reception counters, and wardrobe shutters.',
      image: './gallery/beading-3.jpg',
      createdAt: '2026-01-05T09:00:00.000Z',
      updatedAt: '2026-01-05T09:00:00.000Z'
    },
    {
      id: 'mwb-004',
      profile: 'cove',
      title: 'Cove Scotia Ceiling Trim',
      description: 'Concave quarter-hollow wood beading engineered for seamless wall-to-ceiling transitions and staircase stringers.',
      image: './gallery/beading-4.jpg',
      createdAt: '2026-01-05T09:00:00.000Z',
      updatedAt: '2026-01-05T09:00:00.000Z'
    },
    {
      id: 'mwb-005',
      profile: 'chamfer',
      title: 'Shadow-Gap Chamfer Beading',
      description: 'Clean 45-degree beveled hardwood edge beading for contemporary minimalist door frames and architectural reveals.',
      image: './gallery/beading-5.jpg',
      createdAt: '2026-01-05T09:00:00.000Z',
      updatedAt: '2026-01-05T09:00:00.000Z'
    }
  ];

  /* ===================================================================
     2. SMALL HELPERS
  =================================================================== */

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeJSON(str) {
    try { return JSON.parse(str); } catch (e) { return null; }
  }

  function notifyLocal() {
    try { global.dispatchEvent(new Event(UPDATE_EVENT)); } catch (e) { /* older engines */ }
  }

  /* ===================================================================
     3. STATE CORE — localStorage persistence
  =================================================================== */

  function persist(items) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 2, items: items }));
      notifyLocal();
      return { ok: true };
    } catch (err) {
      var quota = err && (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014);
      return { ok: false, error: quota ? 'QUOTA' : String(err && err.message || err) };
    }
  }

  function getAll() {
    var raw = null;
    try { raw = global.localStorage.getItem(STORAGE_KEY); } catch (e) { /* private mode */ }
    if (raw === null) {
      /* First visit on this device — seed the showcase. */
      persist(clone(DEFAULT_ITEMS));
      return clone(DEFAULT_ITEMS);
    }
    var data = safeJSON(raw);
    if (!data || typeof data !== 'object' || !Array.isArray(data.items)) {
      /* Corrupted payload — repair with the factory archive. */
      persist(clone(DEFAULT_ITEMS));
      return clone(DEFAULT_ITEMS);
    }
    /* NOTE: an intentionally emptied gallery is respected — the owner
       may delete every photo from the Admin Portal on purpose. */
    return data.items;
  }

  function getById(id) {
    var all = getAll();
    for (var i = 0; i < all.length; i++) {
      if (all[i] && all[i].id === id) { return all[i]; }
    }
    return null;
  }

  function makeId() {
    return 'mwb-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  /* Guess a profile shape from the title so new uploads get a
     meaningful fallback schematic even when no profile was chosen. */
  function profileFromTitle(title) {
    var t = String(title || '').toLowerCase();
    if (t.indexOf('ogee') > -1) { return 'ogee'; }
    if (t.indexOf('flut') > -1 || t.indexOf('reed') > -1) { return 'fluted'; }
    if (t.indexOf('cove') > -1 || t.indexOf('scotia') > -1) { return 'cove'; }
    if (t.indexOf('chamfer') > -1 || t.indexOf('bevel') > -1 || t.indexOf('shadow') > -1) { return 'chamfer'; }
    if (t.indexOf('half') > -1 || t.indexOf('round') > -1 || t.indexOf('bead') > -1) { return 'half-round'; }
    var shapes = ['half-round', 'ogee', 'fluted', 'cove', 'chamfer'];
    var h = 0;
    for (var i = 0; i < t.length; i++) { h = (h * 31 + t.charCodeAt(i)) % 997; }
    return shapes[h % shapes.length];
  }

  function upsert(item) {
    item = item || {};
    var title = String(item.title || '').trim();
    var description = String(item.description || '').trim();
    var image = String(item.image || '').trim();
    if (!title) { return { ok: false, error: 'Please give this beading a title.' }; }
    if (!image) { return { ok: false, error: 'Please add a photo first (upload from your phone or paste an image URL).' }; }

    var all = getAll();
    var record = null;
    var i;

    if (item.id) {
      for (i = 0; i < all.length; i++) {
        if (all[i] && all[i].id === item.id) { record = all[i]; break; }
      }
    }

    if (record) {
      record.title = title;
      record.description = description;
      record.image = image;
      if (item.profile) { record.profile = item.profile; }
      record.updatedAt = new Date().toISOString();
    } else {
      record = {
        id: makeId(),
        title: title,
        description: description,
        image: image,
        profile: item.profile || profileFromTitle(title),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      all.push(record);
    }

    var res = persist(all);
    if (!res.ok) { return res; }
    return { ok: true, item: record, items: all };
  }

  function remove(id) {
    var all = getAll();
    var next = [];
    var found = false;
    for (var i = 0; i < all.length; i++) {
      if (all[i] && all[i].id === id) { found = true; continue; }
      next.push(all[i]);
    }
    if (!found) { return { ok: false, error: 'That item no longer exists.' }; }
    return persist(next);
  }

  function resetDefaults() {
    return persist(clone(DEFAULT_ITEMS));
  }

  /* Cross-tab + same-tab subscription. Returns an unsubscribe fn. */
  function subscribe(fn) {
    if (typeof fn !== 'function') { return function () {}; }
    var onStorage = function (e) {
      if (e && e.key && e.key !== STORAGE_KEY) { return; }
      fn(getAll());
    };
    var onLocal = function () { fn(getAll()); };
    global.addEventListener('storage', onStorage);
    global.addEventListener(UPDATE_EVENT, onLocal);
    return function () {
      global.removeEventListener('storage', onStorage);
      global.removeEventListener(UPDATE_EVENT, onLocal);
    };
  }

  /* Rough bytes occupied by the gallery in this browser. */
  function storageBytes() {
    try { return (global.localStorage.getItem(STORAGE_KEY) || '').length; } catch (e) { return 0; }
  }

  /* ===================================================================
     4. CLIENT-SIDE IMAGE COMPRESSION (HTML5 Canvas)
        Large phone photos are downscaled to maxWidth (default 1200px)
        and re-encoded as JPEG at 0.82 quality — small enough for
        localStorage, sharp enough for a full-width gallery.
  =================================================================== */

  function loadViaObjectUrl(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        resolve(img);
        setTimeout(function () { URL.revokeObjectURL(url); }, 0);
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('That photo could not be read. Please try a different image.'));
      };
      img.src = url;
    });
  }

  /* Modern browsers honour EXIF orientation here; object-URL Image is
     the fallback for older Safari / Android WebView. */
  function loadBitmap(file) {
    return new Promise(function (resolve, reject) {
      if (typeof global.createImageBitmap === 'function') {
        global.createImageBitmap(file, { imageOrientation: 'from-image' })
          .then(resolve)
          .catch(function () {
            global.createImageBitmap(file)
              .then(resolve)
              .catch(function () { loadViaObjectUrl(file).then(resolve, reject); });
          });
      } else {
        loadViaObjectUrl(file).then(resolve, reject);
      }
    });
  }

  function compressImage(file, opts) {
    opts = opts || {};
    var maxWidth = opts.maxWidth || 1200;
    var maxHeight = opts.maxHeight || 1800;
    var quality = (typeof opts.quality === 'number') ? opts.quality : 0.82;

    return new Promise(function (resolve, reject) {
      if (!file) {
        reject(new Error('No photo selected.'));
        return;
      }
      if (!/^image\//.test(file.type)) {
        reject(new Error('Please choose an image file (JPG, PNG or WebP).'));
        return;
      }

      loadBitmap(file).then(function (bmp) {
        var w = bmp.width || bmp.naturalWidth || 0;
        var h = bmp.height || bmp.naturalHeight || 0;
        if (!w || !h) {
          reject(new Error('That photo could not be measured. Please try a different image.'));
          return;
        }

        var scale = Math.min(1, maxWidth / w);
        if (h * scale > maxHeight) { scale = maxHeight / h; }

        var cw = Math.max(1, Math.round(w * scale));
        var ch = Math.max(1, Math.round(h * scale));

        var canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        var ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        if ('imageSmoothingQuality' in ctx) { ctx.imageSmoothingQuality = 'high'; }
        ctx.fillStyle = '#FFFFFF'; /* flatten PNG transparency */
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(bmp, 0, 0, cw, ch);

        if (typeof bmp.close === 'function') { try { bmp.close(); } catch (e) { /* noop */ } }

        var dataUrl;
        try {
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        } catch (e) {
          dataUrl = null;
        }
        if (!dataUrl || dataUrl.length < 128) {
          reject(new Error('That photo could not be processed. Please try a different image.'));
          return;
        }

        resolve({
          dataUrl: dataUrl,
          width: cw,
          height: ch,
          kb: Math.round(dataUrl.length * 0.75 / 1024)
        });
      }).catch(function (err) {
        reject(err instanceof Error ? err : new Error('That photo could not be processed.'));
      });
    });
  }

  /* ===================================================================
     5. SVG FALLBACK ARTWORK
        When a remote photograph fails (offline, expired URL), a clean
        drafting-plate schematic of the beading profile is shown in the
        brand palette instead of a broken-image icon.
  =================================================================== */

  var PROFILE_SHAPES = {
    'half-round': '<path d="M 470 520 L 470 468 C 470 384 536 326 600 326 C 664 326 730 384 730 468 L 730 520 Z"/>',
    'ogee': '<path d="M 470 520 L 470 384 C 500 350 540 352 566 380 C 592 408 620 430 656 424 C 696 417 722 396 730 378 L 730 520 Z"/>',
    'fluted': '<path d="M 470 520 L 470 366 L 730 366 L 730 520 Z"/>' +
      '<g stroke-width="9" opacity="0.5">' +
      '<line x1="506" y1="372" x2="506" y2="514"/><line x1="537" y1="372" x2="537" y2="514"/>' +
      '<line x1="568" y1="372" x2="568" y2="514"/><line x1="600" y1="372" x2="600" y2="514"/>' +
      '<line x1="632" y1="372" x2="632" y2="514"/><line x1="663" y1="372" x2="663" y2="514"/>' +
      '<line x1="694" y1="372" x2="694" y2="514"/></g>',
    'cove': '<path d="M 470 520 L 470 418 C 470 486 730 486 730 418 L 730 520 Z"/>',
    'chamfer': '<path d="M 470 520 L 470 424 L 556 340 L 730 340 L 730 520 Z"/>'
  };

  function fallbackImage(opts) {
    opts = opts || {};
    var title = String(opts.title || 'Maruthi Wood Beadings').slice(0, 46);
    var shape = PROFILE_SHAPES[opts.profile] || PROFILE_SHAPES['half-round'];
    var dark = !!opts.dark;

    var C = dark ? {
      bg: '#16100C', frame: '#3A2C1F', grain: '#221912', grainLine: '#2A1F16',
      wood: '#B88955', woodEdge: '#D4A974', text: '#E6DDD0', muted: '#9C8C7B'
    } : {
      bg: '#F0EAE0', frame: '#D8CCB8', grain: '#E4DACB', grainLine: '#E9E0D2',
      wood: '#B98A5E', woodEdge: '#8A6543', text: '#3D2F26', muted: '#8A7A6A'
    };

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice">' +
      '<rect width="1200" height="900" fill="' + C.bg + '"/>' +
      /* ambient grain */
      '<g fill="none" stroke="' + C.grain + '" stroke-width="3">' +
      '<path d="M -20 150 C 300 128 700 176 1220 146"/><path d="M -20 300 C 340 282 660 322 1220 292"/>' +
      '<path d="M -20 620 C 320 600 680 642 1220 610"/><path d="M -20 760 C 300 742 740 782 1220 752"/>' +
      '</g>' +
      /* drafting plate frame */
      '<rect x="26" y="26" width="1148" height="848" fill="none" stroke="' + C.frame + '" stroke-width="2"/>' +
      '<text x="56" y="72" font-family="Arial, Helvetica, sans-serif" font-size="19" letter-spacing="6" fill="' + C.muted + '">MARUTHI WOOD BEADINGS — WORKSHOP SHOWCASE</text>' +
      '<line x1="56" y1="90" x2="250" y2="90" stroke="' + C.wood + '" stroke-width="3"/>' +
      /* profile cross-section */
      '<g transform="translate(0,64)">' +
      '<g fill="' + C.wood + '" stroke="' + C.woodEdge + '" stroke-width="5" stroke-linejoin="round">' + shape + '</g>' +
      '<g fill="none" stroke="' + C.woodEdge + '" stroke-width="2.5" opacity="0.45">' +
      '<path d="M 492 492 C 540 486 600 484 660 492"/><path d="M 496 452 C 545 444 610 442 668 452"/></g>' +
      '</g>' +
      /* caption */
      '<text x="600" y="712" text-anchor="middle" font-family="Georgia, \'Times New Roman\', serif" font-size="40" fill="' + C.text + '">' + escapeXml(title) + '</text>' +
      '<text x="600" y="754" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" letter-spacing="4" fill="' + C.muted + '">PHOTOGRAPH UNAVAILABLE — PROFILE SCHEMATIC</text>' +
      '</svg>';

    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function escapeXml(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }

  /* Attach to any <img>: swaps in the fallback schematic if the photo
     fails to load (or has already failed before we attached). */
  function guardImage(img, opts) {
    if (!img || img.nodeType !== 1) { return; }
    var swapped = false;
    function swap() {
      if (swapped) { return; }
      swapped = true;
      try { img.removeEventListener('error', swap); } catch (e) { /* noop */ }
      img.src = fallbackImage(opts || {});
    }
    img.addEventListener('error', swap);
    if (img.getAttribute('src') && img.complete && img.naturalWidth === 0) {
      swap();
    }
  }

  /* ===================================================================
     6. FORMATTING UTILITIES
  =================================================================== */

  function formatINR(n) {
    n = Number(n);
    if (!isFinite(n)) { n = 0; }
    return '\u20B9 ' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  /* ===================================================================
     7. PUBLIC API
  =================================================================== */

  global.MWBStore = {
    version: 2,
    STORAGE_KEY: STORAGE_KEY,
    BRAND: BRAND,
    HERO_IMAGE: HERO_IMAGE,
    DEFAULT_ITEMS: DEFAULT_ITEMS,
    getAll: getAll,
    getById: getById,
    upsert: upsert,
    remove: remove,
    resetDefaults: resetDefaults,
    subscribe: subscribe,
    compressImage: compressImage,
    fallbackImage: fallbackImage,
    guardImage: guardImage,
    formatINR: formatINR,
    storageBytes: storageBytes,
    profileFromTitle: profileFromTitle
  };

})(typeof window !== 'undefined' ? window : this);
