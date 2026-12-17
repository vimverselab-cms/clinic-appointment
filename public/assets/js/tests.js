/* ==========================================================================
   Upasham — tests catalogue
   Category/search/sort filters, expandable preparation notes, health package
   details and the shared test bag summary.
   ========================================================================== */
(function () {
  "use strict";

  var $ = function (sel) { return document.querySelector(sel); };
  var Store = window.Store;
  var esc = Store.esc;
  var money = Store.money;
  var TESTS = window.TESTS || [];
  var PACKS = window.PACKAGES || [];

  var state = { tab: "tests", cat: "", q: "", sort: "recommended", shown: 12 };

  var CATS = (function () {
    var list = [];
    TESTS.forEach(function (t) {
      if (list.indexOf(t.category) < 0) list.push(t.category);
    });
    return list;
  })();

  function addButton(type, id) {
    var key = type + ":" + id;
    var inBag = Store.has(key);
    return '<button type="button" class="add-btn' + (inBag ? " is-added" : "") + '" data-add="' + esc(key) + '">' +
      '<i data-lucide="' + (inBag ? "check" : "plus") + '"></i> ' + (inBag ? "Added" : "Add") +
    "</button>";
  }

  function syncAddButtons() {
    document.querySelectorAll("[data-add]").forEach(function (btn) {
      if (!btn.classList.contains("add-btn")) return;
      var inBag = Store.has(btn.getAttribute("data-add"));
      btn.classList.toggle("is-added", inBag);
      btn.innerHTML = '<i data-lucide="' + (inBag ? "check" : "plus") + '"></i> ' + (inBag ? "Added" : "Add");
    });
    if (window.lucide) lucide.createIcons();
  }

  /* ---------------- category chips ---------------- */
  function renderChips() {
    var box = $("#category-chips");
    if (!box) return;
    box.innerHTML = '<button type="button" class="chip" data-cat="" aria-pressed="true">All tests <span class="opacity-60">' + TESTS.length + "</span></button>" +
      CATS.map(function (cat) {
        var n = TESTS.filter(function (t) { return t.category === cat; }).length;
        return '<button type="button" class="chip" data-cat="' + esc(cat) + '" aria-pressed="false">' + esc(cat) + ' <span class="opacity-60">' + n + "</span></button>";
      }).join("");
    syncChips();
  }

  function syncChips() {
    document.querySelectorAll("#category-chips [data-cat]").forEach(function (btn) {
      var active = btn.getAttribute("data-cat") === state.cat;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  /* ---------------- test list ---------------- */
  function matches(test) {
    if (state.cat && test.category !== state.cat) return false;
    if (state.q) {
      var hay = (test.name + " " + test.category + " " + test.sampleType + " " + test.preparation).toLowerCase();
      if (hay.indexOf(state.q.toLowerCase()) < 0) return false;
    }
    return true;
  }

  function sortTests(list) {
    var copy = list.slice();
    if (state.sort === "price-low") copy.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === "price-high") copy.sort(function (a, b) { return b.price - a.price; });
    else if (state.sort === "name") copy.sort(function (a, b) { return a.name.localeCompare(b.name); });
    else copy.sort(function (a, b) { return (b.popular ? 1 : 0) - (a.popular ? 1 : 0) || a.name.localeCompare(b.name); });
    return copy;
  }

  function rowHTML(test) {
    var panelId = "prep-" + test.id;
    return (
      '<div class="test-row">' +
        '<div class="test-main">' +
          '<div class="min-w-0">' +
            '<p class="test-name">' + esc(test.name) + "</p>" +
            '<div class="test-sub">' +
              '<span class="badge badge-teal !text-[8.5px] !py-[3px] !px-2">' + esc(test.category) + "</span>" +
              "<span>" + esc(test.sampleType) + " sample</span><span>·</span><span>" + esc(test.reportTime) + "</span>" +
              (test.homeCollection
                ? '<span>·</span><span class="flex items-center gap-1 text-teal"><i data-lucide="home" class="h-2.5 w-2.5"></i>Home collection</span>'
                : '<span>·</span><span class="text-muted">At clinic only</span>') +
            "</div>" +
            '<button type="button" class="prep-btn mt-1.5" data-prep="' + panelId + '" aria-expanded="false" aria-controls="' + panelId + '">' +
              'Preparation <i data-lucide="chevron-down"></i>' +
            "</button>" +
          "</div>" +
          '<div class="flex items-center justify-between gap-4 sm:justify-end">' +
            '<span class="test-price">' + money(test.price) + "</span>" +
            addButton("test", test.id) +
          "</div>" +
        "</div>" +
        '<div class="prep-panel" id="' + panelId + '"><div><p class="prep-inner"><strong>Before the sample:</strong> ' + esc(test.preparation) + "</p></div></div>" +
      "</div>"
    );
  }

  function renderTests() {
    var list = $("#tests-list");
    if (!list) return;
    var filtered = sortTests(TESTS.filter(matches));
    var visible = filtered.slice(0, state.shown);

    list.innerHTML = visible.map(rowHTML).join("");
    list.classList.toggle("hidden", filtered.length === 0);
    list.setAttribute("aria-busy", "false");

    var empty = $("#tests-empty");
    if (empty) empty.classList.toggle("hidden", filtered.length > 0);

    var count = $("#test-count");
    if (count) {
      count.textContent = (state.q || state.cat)
        ? "Showing " + visible.length + " of " + filtered.length + " matching tests"
        : "Showing " + visible.length + " of " + TESTS.length + " tests";
    }

    var chip = $("#test-query-chip");
    var chipText = $("#test-query-text");
    if (chip && chipText) {
      chip.classList.toggle("hidden", !state.q);
      chipText.textContent = state.q;
    }

    var more = $("#test-more");
    if (more) more.classList.toggle("hidden", state.shown >= filtered.length || filtered.length === 0);

    syncChips();
    if (window.lucide) lucide.createIcons();
    if (Store.observe) Store.observe();
  }

  /* ---------------- packages ---------------- */
  function packageHTML(pkg) {
    var included = pkg.testIds.map(function (id) { return Store.findTest(id); }).filter(Boolean);
    var save = pkg.oldPrice ? Math.round((1 - pkg.price / pkg.oldPrice) * 100) : 0;
    var panelId = "pkg-tests-" + pkg.id;

    return (
      '<article class="pkg-card">' +
        '<div class="flex flex-wrap items-start justify-between gap-4">' +
          '<div class="min-w-0 max-w-[54ch]">' +
            '<p class="pkg-for">' + esc(pkg.for) + "</p>" +
            '<h3 class="pkg-title mt-1.5">' + esc(pkg.name) + "</h3>" +
            '<p class="mt-2 text-[11.5px] leading-relaxed text-muted">' + esc(pkg.description) + "</p>" +
          "</div>" +
          '<div class="text-right">' +
            '<div class="flex items-baseline justify-end gap-2"><span class="pkg-price">' + money(pkg.price) + '</span><span class="pkg-old">' + money(pkg.oldPrice) + "</span></div>" +
            (save ? '<span class="pkg-save mt-1 inline-flex">Save ' + save + "%</span>" : "") +
          "</div>" +
        "</div>" +

        '<div class="mt-4 flex flex-wrap items-center gap-1.5">' +
          included.slice(0, 5).map(function (t) { return '<span class="pkg-test">' + esc(t.name.replace(/\s*\(.*\)\s*$/, "")) + "</span>"; }).join("") +
          (included.length > 5 ? '<span class="pkg-test">+' + (included.length - 5) + " more</span>" : "") +
        "</div>" +

        '<button type="button" class="prep-btn mt-3 self-start" data-pkg-more="' + panelId + '" aria-expanded="false" aria-controls="' + panelId + '">' +
          "See all " + included.length + " included tests <i data-lucide=\"chevron-down\"></i>" +
        "</button>" +

        '<div class="prep-panel mt-2" id="' + panelId + '"><div><div class="grid gap-1 rounded-xl border border-line bg-surface2/50 p-3 sm:grid-cols-2">' +
          included.map(function (t) {
            return '<div class="flex items-center justify-between gap-3 px-1 py-1 text-[10.5px]"><span class="truncate text-muted">' + esc(t.name) + '</span><span class="whitespace-nowrap font-semibold">' + money(t.price) + "</span></div>";
          }).join("") +
        "</div></div></div>" +

        '<div class="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">' +
          '<p class="text-[9.5px] text-muted">Individual value ' + money(pkg.oldPrice) + " · includes a consultant review</p>" +
          addButton("package", pkg.id) +
        "</div>" +
      "</article>"
    );
  }

  function renderPackages() {
    var grid = $("#packages-grid");
    if (!grid) return;
    grid.innerHTML = PACKS.map(packageHTML).join("");
    if (window.lucide) lucide.createIcons();
  }

  /* ---------------- sidebar bag ---------------- */
  function renderMini() {
    var box = $("#bag-mini");
    if (!box) return;
    var items = Store.entries();
    if (!items.length) {
      box.innerHTML =
        '<div class="rounded-xl border border-dashed border-line bg-surface2/40 px-3 py-4 text-center">' +
          '<p class="text-[11px] font-semibold">Your bag is empty</p>' +
          '<p class="mt-1 text-[9.5px] leading-relaxed text-muted">Add a test or package and it will appear here.</p>' +
        "</div>";
      return;
    }
    box.innerHTML = items.slice(0, 4).map(function (item, i) {
      return '<div class="order-mini">' +
        '<span class="idx">' + (i + 1) + "</span>" +
        '<div class="min-w-0 flex-1"><p class="truncate font-semibold">' + esc(item.name) + '</p><p class="text-[9px] text-muted">' + (item.type === "package" ? "Health package" : "Test") + "</p></div>" +
        '<span class="whitespace-nowrap font-bold">' + money(item.price) + "</span>" +
        '<button type="button" data-remove="' + esc(item.key) + '" class="ml-1 text-muted transition hover:text-red" aria-label="Remove ' + esc(item.name) + '"><i data-lucide="x" class="h-3 w-3"></i></button>' +
      "</div>";
    }).join("") + (items.length > 4 ? '<button type="button" data-open-bag class="mt-2 text-[10px] font-bold text-teal">View all ' + items.length + " items</button>" : "");
    if (window.lucide) lucide.createIcons();
  }

  /* ---------------- mobile bar ---------------- */
  function syncBar() {
    var bar = document.querySelector(".mobile-bar");
    var hasItems = Store.count() > 0;
    if (bar) bar.hidden = !hasItems;
    document.body.classList.toggle("has-sticky-bar", hasItems);
    document.body.classList.toggle("page-with-bar", hasItems);
  }

  /* ---------------- tabs ---------------- */
  function setTab(tab, updateHash) {
    state.tab = tab === "packages" ? "packages" : "tests";
    var testPanel = $("#panel-tests");
    var pkgPanel = $("#panel-packages");
    var testBtn = $("#tab-tests");
    var pkgBtn = $("#tab-packages");
    if (!testPanel || !pkgPanel) return;

    var isTests = state.tab === "tests";
    testPanel.classList.toggle("hidden", !isTests);
    pkgPanel.classList.toggle("hidden", isTests);
    testBtn.setAttribute("aria-selected", isTests ? "true" : "false");
    pkgBtn.setAttribute("aria-selected", isTests ? "false" : "true");

    if (updateHash) {
      try {
        history.replaceState(null, "", isTests ? "#all-tests" : "#packages");
      } catch (err) {
        window.location.hash = isTests ? "#all-tests" : "#packages";
      }
    }
    if (window.lucide) lucide.createIcons();
  }

  /* ---------------- filters ---------------- */
  function bindEvents() {
    var search = $("#test-search");
    if (search) {
      var timer;
      search.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          state.q = search.value.trim();
          state.shown = 12;
          renderTests();
        }, 170);
      });
    }

    var chips = $("#category-chips");
    if (chips) {
      chips.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-cat]");
        if (!btn) return;
        state.cat = btn.getAttribute("data-cat");
        state.shown = 12;
        renderTests();
      });
    }

    var sort = $("#test-sort");
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        state.shown = 12;
        renderTests();
      });
    }

    function reset() {
      state.cat = "";
      state.q = "";
      state.sort = "recommended";
      state.shown = 12;
      if (search) search.value = "";
      if (sort) sort.value = "recommended";
      renderTests();
    }
    if ($("#test-reset")) $("#test-reset").addEventListener("click", reset);
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-test-reset]")) reset();
      if (e.target.closest("#test-query-chip")) {
        state.q = "";
        if (search) search.value = "";
        state.shown = 12;
        renderTests();
      }
      if (e.target.closest("[data-quick]")) {
        var term = e.target.closest("[data-quick]").getAttribute("data-quick");
        state.q = term;
        state.cat = "";
        state.shown = 12;
        if (search) search.value = term;
        renderTests();
      }
    });

    if ($("#test-more")) {
      $("#test-more").addEventListener("click", function () {
        state.shown += 12;
        renderTests();
      });
    }

    var tabButtons = Array.prototype.slice.call(document.querySelectorAll("[data-tab]"));
    tabButtons.forEach(function (tabBtn) {
      tabBtn.addEventListener("keydown", function (e) {
        var index = tabButtons.indexOf(document.activeElement);
        if (index < 0) return;
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % tabButtons.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + tabButtons.length) % tabButtons.length;
        if (e.key === "Home") next = 0;
        if (e.key === "End") next = tabButtons.length - 1;
        if (next === null) return;
        e.preventDefault();
        tabButtons[next].focus();
        setTab(tabButtons[next].getAttribute("data-tab"), true);
      });
    });

    document.addEventListener("click", function (e) {
      var tabBtn = e.target.closest("[data-tab]");
      if (tabBtn) {
        e.preventDefault();
        setTab(tabBtn.getAttribute("data-tab"), true);
        return;
      }
      var more = e.target.closest("[data-pkg-more]");
      if (more) {
        e.preventDefault();
        var panel = document.getElementById(more.getAttribute("data-pkg-more"));
        var expanded = more.getAttribute("aria-expanded") === "true";
        more.setAttribute("aria-expanded", expanded ? "false" : "true");
        if (panel) panel.classList.toggle("is-open", !expanded);
      }
    });

    window.addEventListener("hashchange", function () {
      if (window.location.hash === "#packages") {
        setTab("packages", false);
        var target = $("#panel-packages");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  /* ---------------- boot ---------------- */
  function init() {
    var stat = $("#stat-tests");
    if (stat) stat.textContent = String(TESTS.length);
    var tabCount = $("#tab-test-count");
    if (tabCount) tabCount.textContent = String(TESTS.length);

    renderChips();
    renderTests();
    renderPackages();
    renderMini();
    bindEvents();

    Store.onChange(function () {
      renderMini();
      syncAddButtons();
      syncBar();
    });

    syncBar();

    if (window.location.hash === "#packages") {
      setTab("packages", false);
      setTimeout(function () {
        var target = $("#panel-packages");
        if (target) target.scrollIntoView({ block: "start" });
      }, 120);
    } else {
      setTab("tests", false);
    }

    if (window.lucide) lucide.createIcons();
    if (Store.observe) Store.observe();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
