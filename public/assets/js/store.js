/* ==========================================================================
   Upasham — shared store
   One script powers the test bag, theme, mobile menu, bag drawer, toasts,
   WhatsApp bubble and all shared UI on every page.
   No backend: everything lives in localStorage and is handed to WhatsApp.
   ========================================================================== */
(function () {
  "use strict";

  var C = window.CONFIG || {};
  var KEYS = C.storageKeys || {};
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  /* ---------- safe storage ---------- */
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      /* private mode or quota — the site still works, it just forgets */
    }
  }
  function removeKey(key) {
    try { localStorage.removeItem(key); } catch (err) {}
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------- money: ৳1,25,000 ---------- */
  function money(n) {
    var num = Number(n);
    if (!isFinite(num)) return "";
    num = Math.round(num);
    var neg = num < 0;
    var digits = String(Math.abs(num));
    var grouped;
    if (digits.length <= 3) {
      grouped = digits;
    } else {
      var last3 = digits.slice(-3);
      var rest = digits.slice(0, -3);
      grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last3;
    }
    return (neg ? "-" : "") + (C.currency || "৳") + grouped;
  }

  function formatPhone(value) {
    var digits = String(value || "").replace(/\D/g, "");
    if (digits.indexOf("880") === 0) digits = "0" + digits.slice(3);
    if (digits.length === 11) return digits.slice(0, 5) + "-" + digits.slice(5);
    return value || "";
  }
  function telHref(value) {
    var digits = String(value || "").replace(/\D/g, "");
    if (digits.indexOf("880") === 0) return "+" + digits;
    if (digits.charAt(0) === "0") return "+88" + digits;
    return "+" + digits;
  }
  function waLink(message) {
    var text = message || "Hi, I want to book a doctor's appointment";
    return "https://wa.me/" + String(C.whatsappNumber || "").replace(/\D/g, "") + "?text=" + encodeURIComponent(text);
  }

  /* ---------- dates ---------- */
  function pad(n) { return n < 10 ? "0" + n : String(n); }
  function toISODate(date) {
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }
  function parseISO(iso) {
    if (!iso || typeof iso !== "string") return null;
    var parts = iso.split("-");
    if (parts.length !== 3) return null;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return isNaN(d.getTime()) ? null : d;
  }
  function formatDateLong(iso) {
    var d = parseISO(iso);
    if (!d) return "";
    return DAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()];
  }
  function formatDateFull(iso) {
    var d = parseISO(iso);
    if (!d) return "";
    return DAYS[d.getDay()] + ", " + d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear();
  }
  function time12(hhmm) {
    var parts = String(hhmm || "00:00").split(":");
    var h = Number(parts[0] || 0);
    var m = Number(parts[1] || 0);
    var suffix = h >= 12 ? "PM" : "AM";
    var hour = h % 12;
    if (hour === 0) hour = 12;
    return hour + (m ? ":" + pad(m) : "") + " " + suffix;
  }
  function timeRange(start, end) {
    var aParts = String(start || "00:00").split(":");
    var bParts = String(end || "00:00").split(":");
    var aMer = Number(aParts[0] || 0) >= 12 ? "PM" : "AM";
    var bMer = Number(bParts[0] || 0) >= 12 ? "PM" : "AM";
    var a = time12(start).replace(":00", "");
    var b = time12(end).replace(":00", "");
    if (aMer === bMer) {
      return a.replace(" " + aMer, "") + "–" + b;
    }
    return a + "–" + b;
  }
  function nowLabel() {
    var d = new Date();
    return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear() + ", " + time12(pad(d.getHours()) + ":" + pad(d.getMinutes()));
  }
  function nextSevenDays() {
    var list = [];
    var start = new Date();
    start.setHours(0, 0, 0, 0);
    for (var i = 0; i < 7; i++) {
      var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      list.push({
        iso: toISODate(d),
        date: d,
        dow: DAYS[d.getDay()],
        dom: d.getDate(),
        mon: MONTHS[d.getMonth()],
        isToday: i === 0
      });
    }
    return list;
  }
  function chamberForDate(doctor, iso) {
    var d = parseISO(iso);
    if (!d || !doctor || !Array.isArray(doctor.chambers)) return [];
    var dow = DAYS[d.getDay()];
    return doctor.chambers.filter(function (c) {
      return Array.isArray(c.days) && c.days.indexOf(dow) >= 0;
    });
  }

  /* ---------- reference id ---------- */
  function referenceId() {
    var d = new Date();
    var stamp = String(d.getFullYear()).slice(-2) + pad(d.getMonth() + 1) + pad(d.getDate());
    var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var tail = "";
    for (var i = 0; i < 4; i++) tail += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    return (C.refPrefix || "UP") + "-" + stamp + "-" + tail;
  }

  /* ---------- catalogue ---------- */
  function tests() { return Array.isArray(window.TESTS) ? window.TESTS : []; }
  function packages() { return Array.isArray(window.PACKAGES) ? window.PACKAGES : []; }
  function departments() { return Array.isArray(window.DEPARTMENTS) ? window.DEPARTMENTS : []; }
  function doctors() { return Array.isArray(window.DOCTORS) ? window.DOCTORS : []; }
  function findTest(id) { return tests().filter(function (t) { return t.id === id; })[0] || null; }
  function findPackage(id) { return packages().filter(function (p) { return p.id === id; })[0] || null; }
  function findDoctor(id) { return doctors().filter(function (d) { return d.id === id; })[0] || null; }
  function departmentName(id) {
    var dept = departments().filter(function (d) { return d.id === id; })[0];
    return dept ? dept.name : "";
  }

  /* ---------- bag ---------- */
  var bag = [];
  var collection = false;

  function validKey(key) {
    if (typeof key !== "string") return false;
    var parts = key.split(":");
    if (parts.length !== 2) return false;
    if (parts[0] === "test") return !!findTest(parts[1]);
    if (parts[0] === "package") return !!findPackage(parts[1]);
    return false;
  }

  (function load() {
    var stored = read(KEYS.cart, []);
    if (Array.isArray(stored)) {
      stored.forEach(function (key) {
        if (validKey(key) && bag.indexOf(key) < 0) bag.push(key);
      });
    }
    collection = read(KEYS.collection, false) === true;
  })();

  function persist() {
    write(KEYS.cart, bag);
    write(KEYS.collection, collection);
  }

  function entries() {
    return bag.map(function (key) {
      var parts = key.split(":");
      var item = parts[0] === "test" ? findTest(parts[1]) : findPackage(parts[1]);
      if (!item) return null;
      return Object.assign({}, item, { key: key, type: parts[0] });
    }).filter(Boolean);
  }
  function count() { return bag.length; }
  function subtotal() {
    return entries().reduce(function (sum, item) { return sum + Number(item.price || 0); }, 0);
  }
  function fee() { return collection && bag.length ? Number(C.homeCollectionFee || 0) : 0; }
  function total() { return subtotal() + fee(); }
  function has(key) { return bag.indexOf(key) >= 0; }

  var listeners = [];
  function notify() {
    renderBag();
    listeners.forEach(function (fn) { try { fn(); } catch (err) {} });
    document.dispatchEvent(new CustomEvent("upasham:bagchange"));
  }

  function add(type, id, sourceEl) {
    var key = type + ":" + String(id);
    if (!validKey(key)) return;
    if (bag.indexOf(key) >= 0) {
      toast("Already in your test bag");
      return;
    }
    bag.push(key);
    persist();
    notify();
    flyToBag(sourceEl);
    var item = type === "test" ? findTest(id) : findPackage(id);
    toast((item ? item.name : "Item") + " added to your test bag");

    if (sourceEl && sourceEl.classList && sourceEl.classList.contains("add-btn")) {
      if (!sourceEl.dataset.original) sourceEl.dataset.original = sourceEl.innerHTML;
      sourceEl.classList.add("is-added");
      sourceEl.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> Added';
      clearTimeout(sourceEl._addedTimer);
      sourceEl._addedTimer = setTimeout(function () {
        sourceEl.classList.remove("is-added");
        if (sourceEl.dataset.original) sourceEl.innerHTML = sourceEl.dataset.original;
        if (window.lucide) lucide.createIcons();
      }, 1800);
    }
  }

  function remove(key) {
    var index = bag.indexOf(key);
    if (index < 0) return;
    bag.splice(index, 1);
    persist();
    notify();
    toast("Removed from your test bag");
  }

  function clear() {
    if (!bag.length) return;
    bag = [];
    persist();
    notify();
    toast("Test bag cleared");
  }

  function setCollection(on, silent) {
    collection = !!on;
    persist();
    notify();
    if (!silent) toast(collection ? "Home sample collection added" : "Home sample collection removed");
  }

  /* ---------- toast ---------- */
  function toast(msg) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span></span>';
    el.querySelector("span").textContent = msg;
    el.classList.add("show");
    clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.classList.remove("show"); }, 2800);
  }

  /* ---------- fly to bag ---------- */
  function flyToBag(sourceEl) {
    if (!sourceEl || document.documentElement.classList.contains("reduced")) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var target = document.querySelector("[data-bag-target]");
    if (!target) return;
    var a = sourceEl.getBoundingClientRect();
    var b = target.getBoundingClientRect();
    if (!a.width || !b.width) return;
    var dot = document.createElement("span");
    dot.className = "fly-dot";
    dot.setAttribute("aria-hidden", "true");
    dot.style.left = (a.left + a.width / 2) + "px";
    dot.style.top = (a.top + a.height / 2) + "px";
    document.body.appendChild(dot);
    var dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    var dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    requestAnimationFrame(function () {
      dot.style.transform = "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) scale(0.35)";
      dot.style.opacity = "0.15";
    });
    setTimeout(function () { dot.remove(); }, 700);
  }

  function bumpBadges() {
    document.querySelectorAll("[data-bag-count]").forEach(function (badge) {
      badge.classList.remove("is-bumping");
      void badge.offsetWidth;
      badge.classList.add("is-bumping");
      setTimeout(function () { badge.classList.remove("is-bumping"); }, 560);
    });
  }

  /* ---------- render bag UI ---------- */
  function bagRow(item) {
    var isTest = item.type === "test";
    var meta = isTest
      ? esc(item.category) + " · " + esc(item.reportTime)
      : (item.testIds || []).length + " tests included";
    return (
      '<div class="bag-line">' +
        '<span class="bag-ico"><i data-lucide="' + (isTest ? "test-tube" : "clipboard-list") + '"></i></span>' +
        '<div class="min-w-0 flex-1">' +
          '<p class="text-[12.5px] font-bold leading-snug">' + esc(item.name) + "</p>" +
          '<p class="mt-0.5 text-[10px] text-muted">' + meta + "</p>" +
          '<div class="mt-1.5 flex items-center justify-between gap-2">' +
            '<span class="text-[12.5px] font-extrabold">' + money(item.price) + "</span>" +
            '<button type="button" data-remove="' + esc(item.key) + '" class="rounded-full px-2 py-1 text-[10px] font-semibold text-muted transition hover:bg-red/10 hover:text-red" aria-label="Remove ' + esc(item.name) + '">Remove</button>' +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  var EMPTY_BAG =
    '<div class="state-box !border-solid mt-2">' +
      '<span class="state-ico"><i data-lucide="flask-conical"></i></span>' +
      '<h3>Your test bag is empty</h3>' +
      '<p>Add a diagnostic test or a health package. Nothing is paid online.</p>' +
      '<div class="mt-4 flex flex-wrap justify-center gap-2">' +
        '<a href="/tests" class="btn btn-primary btn-sm">Browse tests</a>' +
        '<a href="/#doctors" class="btn btn-ghost btn-sm">Book a doctor</a>' +
      "</div>" +
    "</div>";

  function renderBag() {
    var items = entries();
    var subtotalEls = document.querySelectorAll("[data-bag-subtotal]");
    var totalEls = document.querySelectorAll("[data-bag-total]");
    var feeEls = document.querySelectorAll("[data-bag-fee]");
    var countEls = document.querySelectorAll("[data-bag-count]");
    var labelEls = document.querySelectorAll("[data-bag-label]");

    countEls.forEach(function (el) {
      el.textContent = String(items.length);
      el.setAttribute("data-count", String(items.length));
    });
    labelEls.forEach(function (el) { el.textContent = "(" + items.length + ")"; });
    subtotalEls.forEach(function (el) { el.textContent = money(subtotal()); });
    feeEls.forEach(function (el) { el.textContent = collection ? money(fee()) : "—"; });
    totalEls.forEach(function (el) { el.textContent = money(total()); });

    var body = document.getElementById("bag-body");
    var foot = document.getElementById("bag-foot");
    if (body) {
      body.innerHTML = items.length ? items.map(bagRow).join("") : EMPTY_BAG;
    }
    if (foot) foot.hidden = items.length === 0;

    document.querySelectorAll("[data-collection-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", collection ? "true" : "false");
      btn.setAttribute("aria-label", collection ? "Remove home sample collection" : "Add home sample collection");
    });

    var clearBtn = document.getElementById("bag-clear");
    if (clearBtn) clearBtn.hidden = items.length === 0;

    if (window.lucide) lucide.createIcons();
  }

  /* ---------- overlays ---------- */
  var scrim;
  var activeOverlay = null;
  var opener = null;

  function focusables(container) {
    return Array.prototype.slice.call(container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) {
      return el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement;
    });
  }

  function focusOverlay(el) {
    var target = el.querySelector("[data-autofocus]") || focusables(el)[0] || el;
    if (target && typeof target.focus === "function") {
      try { target.focus({ preventScroll: true }); } catch (err) {}
    }
  }

  function openOverlay(el, trigger) {
    if (!el) return;
    if (activeOverlay && activeOverlay !== el) closeOverlay(true);
    activeOverlay = el;
    opener = (trigger && typeof trigger.focus === "function") ? trigger : document.activeElement;
    document.body.classList.add("is-locked");
    if (scrim) scrim.classList.add("is-open");
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    if (el.id === "bag-drawer") renderBag();
    requestAnimationFrame(function () { focusOverlay(el); });
    setTimeout(function () { focusOverlay(el); }, 80);
    setTimeout(function () {
      if (!el.contains(document.activeElement)) focusOverlay(el);
    }, 460);
  }

  function closeOverlay(keepFocus) {
    if (!activeOverlay) return;
    activeOverlay.classList.remove("is-open");
    activeOverlay.setAttribute("aria-hidden", "true");
    activeOverlay = null;
    if (scrim) scrim.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    if (!keepFocus && opener && typeof opener.focus === "function") {
      opener.focus({ preventScroll: true });
    }
    opener = null;
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && activeOverlay) {
      e.preventDefault();
      closeOverlay();
      return;
    }
    if (e.key === "Tab" && activeOverlay) {
      var list = focusables(activeOverlay);
      if (!list.length) return;
      var first = list[0];
      var last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------- theme ---------- */
  var themeKey = KEYS.theme || "up.theme.v1";
  var metaTheme = document.querySelector('meta[name="theme-color"]');

  function applyTheme(mode, animate) {
    var isDark = mode === "dark";
    var root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.style.colorScheme = isDark ? "dark" : "light";
    if (metaTheme) metaTheme.setAttribute("content", isDark ? "#061518" : "#FCFFFE");
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
      btn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      btn.setAttribute("title", isDark ? "Switch to light theme" : "Switch to dark theme");
    });
    if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("theme-fade");
      clearTimeout(applyTheme._timer);
      applyTheme._timer = setTimeout(function () { root.classList.remove("theme-fade"); }, 320);
    }
  }

  function currentTheme() {
    return document.documentElement.classList.contains("dark") ? "dark" : "light";
  }

  function toggleTheme() {
    var next = currentTheme() === "dark" ? "light" : "dark";
    write(themeKey, next);
    applyTheme(next, true);
  }

  function initTheme() {
    var saved = read(themeKey, null);
    if (saved !== "dark" && saved !== "light") {
      saved = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    applyTheme(saved, false);
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var handler = function (e) {
        if (read(themeKey, null) === null) applyTheme(e.matches ? "dark" : "light", true);
      };
      if (mq.addEventListener) mq.addEventListener("change", handler);
      else if (mq.addListener) mq.addListener(handler);
    }
  }

  /* ---------- config hydration ---------- */
  function hydrateConfig() {
    document.querySelectorAll("[data-config]").forEach(function (el) {
      var key = el.getAttribute("data-config");
      var value = C[key];
      if (value == null) return;
      if (key === "emergencyPhone" || key === "phone") value = formatPhone(value);
      el.textContent = value;
    });
    document.querySelectorAll("[data-config-href]").forEach(function (el) {
      var key = el.getAttribute("data-config-href");
      if (key === "email") el.setAttribute("href", "mailto:" + C.email);
      if (key === "phone") el.setAttribute("href", "tel:" + telHref(C.phone));
      if (key === "emergencyPhone") el.setAttribute("href", "tel:" + telHref(C.emergencyPhone));
      if (key === "mapUrl") el.setAttribute("href", C.mapUrl || "#");
    });
    document.querySelectorAll("[data-tel]").forEach(function (el) {
      var which = el.getAttribute("data-tel");
      el.setAttribute("href", "tel:" + telHref(which === "phone" ? C.phone : C.emergencyPhone));
    });
    document.querySelectorAll("[data-wa]").forEach(function (el) {
      el.setAttribute("href", waLink(el.getAttribute("data-wa") || undefined));
    });
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
    document.querySelectorAll("[data-fee]").forEach(function (el) {
      el.textContent = money(C.homeCollectionFee);
    });
    document.querySelectorAll("[data-brand-name]").forEach(function (el) {
      el.textContent = C.brandName;
    });
    document.querySelectorAll("[data-brand-full]").forEach(function (el) {
      el.textContent = C.brandFull;
    });
    document.querySelectorAll(".brand, a[aria-label$=' home']").forEach(function (el) {
      el.setAttribute("aria-label", (C.brandFull || C.brandName || "Clinic") + " home");
    });
    document.querySelectorAll("[data-disclaimer]").forEach(function (el) {
      el.textContent = C.disclaimer;
    });
  }

  /* ---------- chrome injection (drawer, menu, bubble, toast) ---------- */
  function chromeHTML() {
    var brand = esc(C.brandName || "Upasham");
    var waMessage = "Hi, I want to book a doctor's appointment";
    return (
      '<div id="scrim" class="scrim" aria-hidden="true"></div>' +

      /* Bag drawer */
      '<aside id="bag-drawer" class="drawer" role="dialog" aria-modal="true" aria-labelledby="bag-title" aria-hidden="true" tabindex="-1">' +
        '<div class="drawer-head">' +
          '<div>' +
            '<p class="micro text-teal">Test bag</p>' +
            '<h2 id="bag-title" class="drawer-title">Your tests <span class="text-muted" data-bag-label>(0)</span></h2>' +
          '</div>' +
          '<div class="flex items-center gap-1">' +
            '<button type="button" id="bag-clear" data-bag-clear aria-label="Clear test bag" class="rounded-full px-2.5 py-1.5 text-[10.5px] font-bold text-muted transition hover:bg-red/10 hover:text-red" hidden>Clear</button>' +
            '<button type="button" class="icon-btn" data-bag-close data-autofocus aria-label="Close test bag"><i data-lucide="x"></i></button>' +
          '</div>' +
        '</div>' +
        '<div class="flex items-center gap-2 border-b border-line bg-surface2/60 px-5 py-2.5 text-[10.5px] text-muted">' +
          '<i data-lucide="truck" class="h-3.5 w-3.5 text-teal"></i>' +
          '<span>Home sample collection <span class="font-semibold text-ink">' + esc(C.homeCollectionAreas || "inside Dhaka") + '</span></span>' +
        '</div>' +
        '<div id="bag-body" class="drawer-body"></div>' +
        '<div id="bag-foot" class="drawer-foot" hidden>' +
          '<div class="collection-row mb-3">' +
            '<div>' +
              '<p class="text-[11.5px] font-bold">Home sample collection</p>' +
              '<p class="mt-0.5 text-[10px] text-muted">Add <span data-fee>' + money(C.homeCollectionFee) + '</span> · ' + esc(C.homeCollectionAreas || "selected areas") + '</p>' +
            '</div>' +
            '<button type="button" class="switch" data-collection-toggle aria-pressed="false" aria-label="Add home sample collection"></button>' +
          '</div>' +
          '<div class="space-y-1 text-[12px]">' +
            '<div class="flex items-center justify-between"><span class="text-muted">Tests subtotal</span><span data-bag-subtotal class="font-semibold"></span></div>' +
            '<div class="flex items-center justify-between"><span class="text-muted">Home collection</span><span class="font-semibold"><span data-bag-fee></span></span></div>' +
            '<div class="mt-2 flex items-center justify-between border-t border-line pt-2 text-[14px] font-extrabold"><span>Total</span><span data-bag-total></span></div>' +
          '</div>' +
          '<a href="/checkout" class="btn btn-primary btn-block mt-3">Continue to request <i data-lucide="arrow-right"></i></a>' +
          '<p class="mt-2 text-center text-[10px] leading-relaxed text-muted">Nothing is charged online. We confirm every test and serial on WhatsApp.</p>' +
        '</div>' +
      '</aside>' +

      /* Mobile menu */
      '<aside id="nav-drawer" class="drawer nav-drawer" role="dialog" aria-modal="true" aria-labelledby="nav-title" aria-hidden="true" tabindex="-1">' +
        '<div class="drawer-head">' +
          '<a href="/" class="brand" aria-label="' + brand + ' home">' +
            '<span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h4l2-6 4 12 3-9 2 3h5"/></svg></span>' +
            '<span><span class="brand-name">' + brand + '</span><span class="brand-sub">Clinic &amp; Diagnostics</span></span>' +
          '</a>' +
          '<button type="button" class="icon-btn" data-nav-close data-autofocus aria-label="Close menu"><i data-lucide="x"></i></button>' +
        '</div>' +
        '<div class="drawer-body">' +
          '<div class="stagger">' +
            '<a href="/#departments" data-nav-close class="nav-big-link" style="--i:0"><span><span class="n">01</span>Departments</span><i data-lucide="arrow-up-right"></i></a>' +
            '<a href="/#doctors" data-nav-close class="nav-big-link" style="--i:1"><span><span class="n">02</span>Doctors</span><i data-lucide="arrow-up-right"></i></a>' +
            '<a href="/tests" data-nav-close class="nav-big-link" style="--i:2"><span><span class="n">03</span>Tests</span><i data-lucide="arrow-up-right"></i></a>' +
            '<a href="/tests#packages" data-nav-close class="nav-big-link" style="--i:3"><span><span class="n">04</span>Packages</span><i data-lucide="arrow-up-right"></i></a>' +
            '<a href="/#about" data-nav-close class="nav-big-link" style="--i:4"><span><span class="n">05</span>About</span><i data-lucide="arrow-up-right"></i></a>' +
            '<a href="/#contact" data-nav-close class="nav-big-link" style="--i:5"><span><span class="n">06</span>Contact</span><i data-lucide="arrow-up-right"></i></a>' +
            '<div style="--i:6" class="mt-5 rounded-2xl border border-line bg-surface p-4">' +
              '<div class="flex items-center justify-between gap-3">' +
                '<div><p class="text-[12px] font-bold">Appearance</p><p class="text-[10px] text-muted">Light or dark, your choice</p></div>' +
                '<button type="button" class="icon-btn border border-line" data-theme-toggle aria-label="Switch theme" aria-pressed="false">' +
                  '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>' +
                  '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.8 6.8 0 0 0 9.8 9.8Z"/></svg>' +
                '</button>' +
              '</div>' +
            '</div>' +
            '<a style="--i:7" href="#" data-wa="Hi, I need help booking an appointment" target="_blank" rel="noopener" class="mt-3 flex items-center gap-3 rounded-2xl bg-teal p-4 text-onteal">' +
              '<span class="grid h-10 w-10 place-items-center rounded-full bg-white/15"><svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" class="h-5 w-5"><path d="M16.04 3C8.9 3 3.1 8.8 3.1 15.94c0 2.28.6 4.5 1.73 6.46L3 29l6.77-1.77a12.9 12.9 0 0 0 6.27 1.6h.01c7.14 0 12.94-5.8 12.94-12.94C28.99 8.8 23.18 3 16.04 3Zm0 23.64c-2 0-3.96-.54-5.67-1.55l-.4-.24-4.02 1.05 1.07-3.92-.26-.4a10.7 10.7 0 0 1-1.64-5.7c0-5.93 4.83-10.75 10.77-10.75 2.87 0 5.57 1.12 7.6 3.15a10.67 10.67 0 0 1 3.15 7.6c0 5.94-4.83 10.76-10.76 10.76Zm5.9-8.05c-.32-.16-1.9-.94-2.2-1.05-.29-.1-.5-.16-.72.16-.21.32-.82 1.05-1.01 1.26-.19.21-.37.24-.69.08-.32-.16-1.36-.5-2.6-1.6a9.7 9.7 0 0 1-1.79-2.23c-.19-.32-.02-.49.14-.65.15-.14.32-.37.48-.56.16-.19.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.72-1.74-.99-2.38-.26-.62-.53-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.1-1.12 2.67 0 1.58 1.15 3.1 1.31 3.31.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.83.68.77.24 1.47.21 2.02.13.62-.09 1.9-.78 2.17-1.53.27-.75.27-1.4.19-1.53-.08-.13-.29-.21-.61-.37Z"/></svg></span>' +
              '<span class="min-w-0 flex-1"><span class="block text-[11px] font-bold uppercase tracking-[0.14em] text-white/70">WhatsApp the front desk</span><span class="block text-[12px] font-semibold">Reply usually within 10 minutes</span></span>' +
              '<i data-lucide="arrow-right" class="h-4 w-4"></i>' +
            '</a>' +
          '</div>' +
        '</div>' +
        '<div class="drawer-foot">' +
          '<a href="/#doctors" data-nav-close class="btn btn-primary btn-block">Book an appointment <i data-lucide="calendar-plus"></i></a>' +
          '<a href="#" data-tel="emergencyPhone" class="mt-2.5 flex items-center justify-center gap-2 text-[11px] font-bold text-muted"><i data-lucide="phone" class="h-3.5 w-3.5 text-red"></i> Emergency <span data-config="emergencyPhone"></span></a>' +
        '</div>' +
      '</aside>' +

      /* toast / whatsapp / back to top */
      '<div id="toast" class="toast" role="status" aria-live="polite"></div>' +
      '<a href="#" class="wa-fab" id="wa-fab" data-wa="' + waMessage + '" target="_blank" rel="noopener" aria-label="Chat with ' + brand + ' on WhatsApp">' +
        '<span class="wa-tip" id="wa-tip">Book an appointment</span>' +
        '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16.04 3C8.9 3 3.1 8.8 3.1 15.94c0 2.28.6 4.5 1.73 6.46L3 29l6.77-1.77a12.9 12.9 0 0 0 6.27 1.6h.01c7.14 0 12.94-5.8 12.94-12.94C28.99 8.8 23.18 3 16.04 3Zm0 23.64c-2 0-3.96-.54-5.67-1.55l-.4-.24-4.02 1.05 1.07-3.92-.26-.4a10.7 10.7 0 0 1-1.64-5.7c0-5.93 4.83-10.75 10.77-10.75 2.87 0 5.57 1.12 7.6 3.15a10.67 10.67 0 0 1 3.15 7.6c0 5.94-4.83 10.76-10.76 10.76Zm5.9-8.05c-.32-.16-1.9-.94-2.2-1.05-.29-.1-.5-.16-.72.16-.21.32-.82 1.05-1.01 1.26-.19.21-.37.24-.69.08-.32-.16-1.36-.5-2.6-1.6a9.7 9.7 0 0 1-1.79-2.23c-.19-.32-.02-.49.14-.65.15-.14.32-.37.48-.56.16-.19.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.72-1.74-.99-2.38-.26-.62-.53-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.1-1.12 2.67 0 1.58 1.15 3.1 1.31 3.31.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.83.68.77.24 1.47.21 2.02.13.62-.09 1.9-.78 2.17-1.53.27-.75.27-1.4.19-1.53-.08-.13-.29-.21-.61-.37Z"/></svg>' +
      '</a>' +
      '<button type="button" id="to-top" class="to-top" aria-label="Back to top"><i data-lucide="arrow-up"></i></button>'
    );
  }

  /* ---------- shared event delegation ---------- */
  document.addEventListener("click", function (e) {
    var target = e.target;

    if (target.closest("[data-theme-toggle]")) {
      e.preventDefault();
      toggleTheme();
      return;
    }

    var addBtn = target.closest("[data-add]");
    if (addBtn) {
      e.preventDefault();
      var key = addBtn.getAttribute("data-add") || "";
      var parts = key.split(":");
      add(parts[0], parts[1], addBtn);
      return;
    }

    var rm = target.closest("[data-remove]");
    if (rm) {
      e.preventDefault();
      remove(rm.getAttribute("data-remove"));
      return;
    }

    var prep = target.closest("[data-prep]");
    if (prep) {
      e.preventDefault();
      var panel = document.getElementById(prep.getAttribute("data-prep"));
      var expanded = prep.getAttribute("aria-expanded") === "true";
      prep.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (panel) panel.classList.toggle("is-open", !expanded);
      return;
    }

    if (target.closest("[data-bag-clear]")) {
      e.preventDefault();
      clear();
      return;
    }

    var collectionBtn = target.closest("[data-collection-toggle]");
    if (collectionBtn) {
      e.preventDefault();
      setCollection(!collection);
      return;
    }

    if (target.closest("[data-open-bag]")) {
      e.preventDefault();
      openOverlay(document.getElementById("bag-drawer"), target.closest("[data-open-bag]"));
      return;
    }
    if (target.closest("[data-bag-close]") || target.closest("[data-close-overlays]")) {
      e.preventDefault();
      closeOverlay();
      return;
    }
    if (target.closest("[data-open-nav]")) {
      e.preventDefault();
      openOverlay(document.getElementById("nav-drawer"), target.closest("[data-open-nav]"));
      return;
    }
    if (target.closest("[data-nav-close]")) {
      if (target.closest("a")) {
        closeOverlay(true);
      } else {
        e.preventDefault();
        closeOverlay();
      }
      return;
    }
    if (target.id === "scrim") {
      closeOverlay();
      return;
    }
    if (target.closest("#to-top")) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
  });

  /* ---------- image loading + fallbacks ---------- */
  function markImage(img) {
    img.classList.add("is-loaded");
    var shell = img.closest(".img-shell");
    if (shell) shell.classList.add("is-ready");
  }
  document.addEventListener("load", function (e) {
    if (e.target && e.target.tagName === "IMG") markImage(e.target);
  }, true);
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (!img || img.tagName !== "IMG") return;
    var fallback = img.getAttribute("data-fallback");
    if (fallback && !img.dataset.fallbackUsed) {
      img.dataset.fallbackUsed = "1";
      img.src = fallback;
    }
    markImage(img);
  }, true);

  /* ---------- scroll effects + reveal ---------- */
  var header = document.querySelector(".site-header");

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var toTop = document.getElementById("to-top");
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (toTop) toTop.classList.toggle("is-on", y > 640);
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  var revealObserver = null;
  function initReveal() {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.querySelectorAll("[data-reveal]").forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (items) {
        items.forEach(function (item) {
          if (item.isIntersecting) {
            item.target.classList.add("is-in");
            revealObserver.unobserve(item.target);
          }
        });
      }, { rootMargin: "0px 0px -7% 0px", threshold: 0.08 });
    }
    document.querySelectorAll("[data-reveal]:not(.is-in)").forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    document.body.insertAdjacentHTML("beforeend", chromeHTML());
    scrim = document.getElementById("scrim");
    hydrateConfig();
    initTheme();
    renderBag();
    onScroll();
    initReveal();

    /* one-time WhatsApp hint after 4s */
    var hintKey = KEYS.hint || "up.hint.v1";
    if (!read(hintKey, false)) {
      setTimeout(function () {
        var tip = document.getElementById("wa-tip");
        if (tip) {
          tip.classList.add("is-on");
          setTimeout(function () { tip.classList.remove("is-on"); }, 5000);
        }
        write(hintKey, true);
      }, 4000);
    }

    if (window.lucide) lucide.createIcons();
    document.documentElement.classList.add("js");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  /* ---------- public API ---------- */
  window.Store = {
    add: add,
    remove: remove,
    clear: clear,
    has: has,
    entries: entries,
    count: count,
    subtotal: subtotal,
    fee: fee,
    total: total,
    collection: function () { return collection; },
    setCollection: setCollection,
    refresh: renderBag,
    toast: toast,
    onChange: function (fn) { listeners.push(fn); },
    money: money,
    esc: esc,
    waLink: waLink,
    referenceId: referenceId,
    formatPhone: formatPhone,
    telHref: telHref,
    openOverlay: openOverlay,
    closeOverlay: closeOverlay,
    openBag: function (trigger) { openOverlay(document.getElementById("bag-drawer"), trigger); },
    openNav: function (trigger) { openOverlay(document.getElementById("nav-drawer"), trigger); },
    observe: initReveal,
    hydrate: hydrateConfig,
    departments: departments,
    doctors: doctors,
    tests: tests,
    packages: packages,
    findTest: findTest,
    findPackage: findPackage,
    findDoctor: findDoctor,
    departmentName: departmentName,
    days: DAYS,
    months: MONTHS,
    toISODate: toISODate,
    parseISO: parseISO,
    formatDateLong: formatDateLong,
    formatDateFull: formatDateFull,
    time12: time12,
    timeRange: timeRange,
    nowLabel: nowLabel,
    nextSevenDays: nextSevenDays,
    chamberForDate: chamberForDate,
    theme: { apply: applyTheme, current: currentTheme, toggle: toggleTheme }
  };
})();
