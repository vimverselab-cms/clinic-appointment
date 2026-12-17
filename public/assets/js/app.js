/* ==========================================================================
   Upasham — landing page
   Renders departments, doctors, popular tests and packages from data.js,
   then adds search/filter/sort, 3D tilt, hero parallax, stories and FAQ.
   ========================================================================== */
(function () {
  "use strict";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = window.Store.esc;
  var money = window.Store.money;
  var DEPS = window.DEPARTMENTS || [];
  var DOCS = window.DOCTORS || [];
  var TESTS = window.TESTS || [];
  var PACKS = window.PACKAGES || [];

  var state = { dept: "", day: "", gender: "", q: "", sort: "featured", shown: 8 };

  var reduced = function () {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  };
  var finePointer = function () {
    return window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  };

  /* ---------------- departments ---------------- */
  function doctorCount(deptId) {
    return DOCS.filter(function (d) { return d.departmentId === deptId; }).length;
  }

  function deptCard(dept, index) {
    var dark = index === 9;
    var count = doctorCount(dept.id);
    return (
      '<a href="#doctors" data-dept-filter="' + esc(dept.id) + '" class="dept-card' + (dark ? " dark-card" : "") + '">' +
        '<span class="dept-ico"><i data-lucide="' + esc(dept.icon) + '"></i></span>' +
        '<div>' +
          '<h3>' + esc(dept.name) + "</h3>" +
          '<p class="mt-1.5">' + esc(dept.description) + "</p>" +
        "</div>" +
        '<span class="dept-link">' + count + (count === 1 ? " doctor" : " doctors") + ' <i data-lucide="arrow-right"></i></span>' +
      "</a>"
    );
  }

  function renderDepartments() {
    var grid = $("#dept-grid");
    if (!grid) return;
    grid.innerHTML = DEPS.map(deptCard).join("");
    if (window.lucide) lucide.createIcons();
  }

  /* ---------------- doctor cards ---------------- */
  function chamberChips(doctor) {
    var days = [];
    doctor.chambers.forEach(function (c) {
      (c.days || []).forEach(function (d) { if (days.indexOf(d) < 0) days.push(d); });
    });
    var order = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
    days.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
    var visible = days.slice(0, 3);
    var chips = visible.map(function (d) { return '<span class="chip chip-day">' + d + "</span>"; });
    if (days.length > 3) chips.push('<span class="chip chip-day">+' + (days.length - 3) + "</span>");
    return chips.join("");
  }

  function doctorCard(doctor) {
    var dept = window.Store.departmentName(doctor.departmentId);
    var url = "/doctor?id=" + encodeURIComponent(doctor.id);
    return (
      '<article class="doc-card" data-tilt>' +
        '<a href="' + url + '" class="doc-photo block" aria-label="View profile of ' + esc(doctor.name) + '">' +
          '<img class="photo" src="' + esc(doctor.photo) + '" alt="Portrait of ' + esc(doctor.name) + ', ' + esc(doctor.designation) + '" width="700" height="800" loading="lazy" data-fallback="/assets/img/doctor-fallback.svg">' +
          '<span class="doc-dept">' + esc(dept) + "</span>" +
          '<span class="doc-fee">' + money(doctor.fee) + "</span>" +
          '<span class="doc-glare" aria-hidden="true"></span>' +
        "</a>" +
        '<div class="doc-info">' +
          '<h3 class="doc-name"><a href="' + url + '">' + esc(doctor.name) + "</a></h3>" +
          '<p class="doc-degrees">' + esc(doctor.degrees) + "</p>" +
          '<div class="doc-chips">' + chamberChips(doctor) + "</div>" +
          '<div class="doc-meta">' +
            '<div><span class="doc-fee-label block">New visit</span><span class="doc-fee-value">' + money(doctor.fee) + "</span></div>" +
            '<a href="' + url + '" class="doc-cta">Request <i data-lucide="arrow-up-right"></i></a>' +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function matches(doctor) {
    if (state.dept && doctor.departmentId !== state.dept) return false;
    if (state.gender && doctor.gender !== state.gender) return false;
    if (state.day) {
      var hasDay = doctor.chambers.some(function (c) { return (c.days || []).indexOf(state.day) >= 0; });
      if (!hasDay) return false;
    }
    if (state.q) {
      var hay = [
        doctor.name,
        doctor.degrees,
        doctor.designation,
        window.Store.departmentName(doctor.departmentId),
        doctor.about
      ].join(" ").toLowerCase();
      if (hay.indexOf(state.q.toLowerCase()) < 0) return false;
    }
    return true;
  }

  function sortDoctors(list) {
    var copy = list.slice();
    if (state.sort === "fee-low") copy.sort(function (a, b) { return a.fee - b.fee; });
    else if (state.sort === "fee-high") copy.sort(function (a, b) { return b.fee - a.fee; });
    else if (state.sort === "experience") copy.sort(function (a, b) { return b.experience - a.experience; });
    else if (state.sort === "name") copy.sort(function (a, b) { return a.name.localeCompare(b.name); });
    else copy.sort(function (a, b) { return b.rating - a.rating; });
    return copy;
  }

  function syncFilterUI() {
    var dept = $("#doc-dept");
    var day = $("#doc-day");
    var sort = $("#doc-sort");
    var search = $("#doc-search");
    if (dept) dept.value = state.dept;
    if (day) day.value = state.day;
    if (sort) sort.value = state.sort;
    if (search && search.value.trim() !== state.q) search.value = state.q;
    $$("#gender-filter [data-gender]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-gender") === state.gender ? "true" : "false");
    });
    var chip = $("#query-chip");
    var chipText = $("#query-chip-text");
    if (chip && chipText) {
      chip.classList.toggle("hidden", !state.q);
      chipText.textContent = state.q;
    }
  }

  function renderDoctors() {
    var grid = $("#doctor-grid");
    if (!grid) return;
    var filtered = sortDoctors(DOCS.filter(matches));
    var visible = filtered.slice(0, state.shown);

    grid.innerHTML = visible.map(doctorCard).join("");
    var empty = $("#doctor-empty");
    if (empty) empty.classList.toggle("hidden", filtered.length > 0);
    grid.classList.toggle("hidden", filtered.length === 0);

    var countEl = $("#doctor-count");
    if (countEl) {
      var hasFilter = state.dept || state.day || state.gender || state.q;
      countEl.textContent = hasFilter
        ? "Showing " + visible.length + " of " + filtered.length + " matching consultants"
        : "Showing " + visible.length + " of " + DOCS.length + " consultants";
    }

    var more = $("#doctor-more");
    if (more) more.hidden = state.shown >= filtered.length || filtered.length === 0;

    syncFilterUI();
    bindTilt();
    if (window.lucide) lucide.createIcons();
    if (window.Store.observe) window.Store.observe();
  }

  /* ---------------- 3D tilt ---------------- */
  function bindTilt() {
    if (!finePointer() || reduced()) return;
    $$("[data-tilt]").forEach(function (card) {
      if (card._tiltBound) return;
      card._tiltBound = true;
      var frame = null;
      card.addEventListener("pointermove", function (e) {
        if (frame) return;
        frame = requestAnimationFrame(function () {
          var rect = card.getBoundingClientRect();
          var px = (e.clientX - rect.left) / rect.width;
          var py = (e.clientY - rect.top) / rect.height;
          var ry = (px - 0.5) * 8;
          var rx = (0.5 - py) * 8;
          card.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateY(-4px)";
          card.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
          card.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
          frame = null;
        });
      });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
        card.style.removeProperty("--gx");
        card.style.removeProperty("--gy");
      });
    });
  }

  /* ---------------- popular tests ---------------- */
  function testRow(test, compact) {
    var panelId = "prep-" + (compact ? "home-" : "all-") + test.id;
    return (
      '<div class="test-row">' +
        '<div class="test-main">' +
          '<div class="min-w-0">' +
            '<p class="test-name">' + esc(test.name) + "</p>" +
            '<div class="test-sub">' +
              '<span class="badge badge-teal !text-[8.5px] !py-[3px] !px-2">' + esc(test.category) + "</span>" +
              "<span>" + esc(test.sampleType) + "</span><span>·</span><span>" + esc(test.reportTime) + "</span>" +
              (test.homeCollection ? '<span>·</span><span class="text-teal">Home collection</span>' : "") +
            "</div>" +
            '<button type="button" class="prep-btn mt-1.5" data-prep="' + panelId + '" aria-expanded="false" aria-controls="' + panelId + '">' +
              "Preparation <i data-lucide=\"chevron-down\"></i>" +
            "</button>" +
          "</div>" +
          '<div class="flex items-center justify-between gap-4 sm:justify-end">' +
            '<span class="test-price">' + money(test.price) + "</span>" +
            '<button type="button" class="add-btn" data-add="test:' + esc(test.id) + '"><i data-lucide="plus"></i> Add</button>' +
          "</div>" +
        "</div>" +
        '<div class="prep-panel" id="' + panelId + '"><div><p class="prep-inner"><strong>Before the sample:</strong> ' + esc(test.preparation) + "</p></div></div>" +
      "</div>"
    );
  }

  function renderPopularTests() {
    var box = $("#popular-tests");
    if (!box) return;
    var popular = TESTS.filter(function (t) { return t.popular; }).slice(0, 8);
    box.innerHTML = popular.map(function (t) { return testRow(t, true); }).join("");
    if (window.lucide) lucide.createIcons();
  }

  /* ---------------- packages ---------------- */
  function packageCard(pkg) {
    var testNames = pkg.testIds.map(function (id) {
      var t = window.Store.findTest(id);
      return t ? t.name.replace(/\s*\(.*\)\s*$/, "") : "";
    }).filter(Boolean);
    var shownTests = testNames.slice(0, 6);
    var extra = testNames.length - shownTests.length;
    var save = pkg.oldPrice ? Math.round((1 - pkg.price / pkg.oldPrice) * 100) : 0;

    return (
      '<article class="pkg-card' + (pkg.featured ? " featured" : "") + '">' +
        '<div class="flex items-start justify-between gap-3">' +
          "<div>" +
            '<p class="pkg-for">' + esc(pkg.for) + "</p>" +
            '<h3 class="pkg-title mt-1.5">' + esc(pkg.name) + "</h3>" +
          "</div>" +
          (save ? '<span class="pkg-save">Save ' + save + "%</span>" : "") +
        "</div>" +
        '<p class="mt-2.5 text-[11.5px] leading-relaxed' + (pkg.featured ? " text-white/60" : " text-muted") + '">' + esc(pkg.description) + "</p>" +
        '<div class="pkg-tests">' +
          shownTests.map(function (n) { return '<span class="pkg-test">' + esc(n) + "</span>"; }).join("") +
          (extra > 0 ? '<span class="pkg-test">+' + extra + " more</span>" : "") +
        "</div>" +
        '<div class="pkg-price-row">' +
          '<span class="pkg-price">' + money(pkg.price) + "</span>" +
          '<span class="pkg-old">' + money(pkg.oldPrice) + "</span>" +
          '<button type="button" class="add-btn ml-auto' + (pkg.featured ? " featured-add" : "") + '" data-add="package:' + esc(pkg.id) + '"><i data-lucide="plus"></i> Add</button>' +
        "</div>" +
        '<p class="mt-2 text-[9.5px]' + (pkg.featured ? " text-white/45" : " text-muted") + '">Includes a consultant review of your results.</p>' +
      "</article>"
    );
  }

  function renderPackages() {
    var grid = $("#package-grid");
    if (!grid) return;
    var ordered = PACKS.slice().sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
    grid.innerHTML = ordered.map(packageCard).join("");
    if (window.lucide) lucide.createIcons();
  }

  /* ---------------- hero search + filters ---------------- */
  function populateSelects() {
    var heroDept = $("#hero-dept");
    var docDept = $("#doc-dept");
    var options = DEPS.map(function (d) { return '<option value="' + esc(d.id) + '">' + esc(d.name) + "</option>"; }).join("");
    if (heroDept) heroDept.insertAdjacentHTML("beforeend", options);
    if (docDept) docDept.insertAdjacentHTML("beforeend", options);

    var dayOptions = window.Store.days.map(function (d) { return '<option value="' + d + '">' + d + "</option>"; }).join("");
    if ($("#hero-day")) $("#hero-day").insertAdjacentHTML("beforeend", dayOptions);
    if ($("#doc-day")) $("#doc-day").insertAdjacentHTML("beforeend", dayOptions);
  }

  function applyHeroSearch() {
    var dept = $("#hero-dept");
    var name = $("#hero-name");
    var day = $("#hero-day");
    state.dept = dept ? dept.value : "";
    state.day = day ? day.value : "";
    state.q = name ? name.value.trim() : "";
    state.shown = 8;
    renderDoctors();
    var target = $("#doctors");
    if (target) target.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
  }

  function bindFilters() {
    var form = $("#hero-search");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        applyHeroSearch();
      });
    }

    var search = $("#doc-search");
    if (search) {
      var timer;
      search.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          state.q = search.value.trim();
          state.shown = 8;
          renderDoctors();
        }, 180);
      });
    }

    ["doc-dept", "doc-day", "doc-sort"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", function () {
        if (id === "doc-dept") state.dept = el.value;
        if (id === "doc-day") state.day = el.value;
        if (id === "doc-sort") state.sort = el.value;
        state.shown = 8;
        renderDoctors();
      });
    });

    var genderWrap = $("#gender-filter");
    if (genderWrap) {
      genderWrap.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-gender]");
        if (!btn) return;
        state.gender = btn.getAttribute("data-gender");
        state.shown = 8;
        renderDoctors();
      });
    }

    function resetAll() {
      state = { dept: "", day: "", gender: "", q: "", sort: "featured", shown: 8 };
      var s = $("#doc-search");
      if (s) s.value = "";
      renderDoctors();
      var target = $("#doctors");
      if (target && target.getBoundingClientRect().top < 0) {
        target.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
      }
    }

    if ($("#filter-reset")) $("#filter-reset").addEventListener("click", resetAll);
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-reset-doctors]")) resetAll();
      var chip = e.target.closest("#query-chip");
      if (chip) {
        state.q = "";
        var s = $("#doc-search");
        if (s) s.value = "";
        state.shown = 8;
        renderDoctors();
      }
    });

    if ($("#doctor-more")) {
      $("#doctor-more").addEventListener("click", function () {
        state.shown += 4;
        renderDoctors();
      });
    }

    var grid = $("#dept-grid");
    if (grid) {
      grid.addEventListener("click", function (e) {
        var link = e.target.closest("[data-dept-filter]");
        if (!link) return;
        e.preventDefault();
        state.dept = link.getAttribute("data-dept-filter");
        state.day = "";
        state.gender = "";
        state.q = "";
        state.shown = 8;
        renderDoctors();
        var target = $("#doctors");
        if (target) target.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
      });
    }
  }

  /* ---------------- hero parallax ---------------- */
  function bindParallax() {
    var stage = $("#hero-stage");
    if (!stage || reduced() || !finePointer() || window.innerWidth < 1024) return;
    var layers = $$("[data-depth]", stage);
    var frame = null;
    var latest = { x: 0, y: 0 };

    stage.addEventListener("pointermove", function (e) {
      var rect = stage.getBoundingClientRect();
      latest.x = (e.clientX - rect.left) / rect.width - 0.5;
      latest.y = (e.clientY - rect.top) / rect.height - 0.5;
      if (frame) return;
      frame = requestAnimationFrame(function () {
        layers.forEach(function (layer) {
          var depth = Number(layer.getAttribute("data-depth")) || 1;
          layer.style.transform = "translate3d(" + (latest.x * depth * 16).toFixed(2) + "px," + (latest.y * depth * 12).toFixed(2) + "px,0)";
        });
        frame = null;
      });
    });

    stage.addEventListener("pointerleave", function () {
      layers.forEach(function (layer) { layer.style.transform = ""; });
    });
  }

  /* ---------------- testimonials ---------------- */
  var STORIES = [
    {
      quote: "My father had been on six medicines for years. Dr. Farhana stopped two, explained why, and wrote the new plan on paper. He finally understands what he is taking.",
      name: "Shahana Karim",
      role: "Daughter of a cardiology patient · Uttara",
      tag: "Cardiology",
      img: "https://i.pravatar.cc/96?img=47"
    },
    {
      quote: "The home collection technician arrived at 7:10 AM, was gentle with my mother, and the report came on WhatsApp before lunch. No traffic, no waiting room.",
      name: "Rashed Ahmed",
      role: "Home sample collection · Bashundhara",
      tag: "Home collection",
      img: "https://i.pravatar.cc/96?img=12"
    },
    {
      quote: "I came for a second opinion on my knee. Dr. Tanvir showed me the scan himself and said surgery could wait six months. That honesty is rare.",
      name: "Nusrat Jahan",
      role: "Orthopaedics patient · Sector 7",
      tag: "Orthopaedics",
      img: "https://i.pravatar.cc/96?img=32"
    }
  ];
  var storyIndex = 0;

  function renderStory(index, animate) {
    var body = $("#quote-body");
    if (!body) return;
    storyIndex = index;
    var story = STORIES[index];
    var set = function () {
      $("#quote-text").textContent = "“" + story.quote + "”";
      $("#quote-name").textContent = story.name;
      $("#quote-role").textContent = story.role;
      $("#quote-tag").textContent = story.tag;
      var img = $("#quote-img");
      img.src = story.img;
      img.alt = story.name + ", an Upasham patient";
      $("#quote-dots").innerHTML = STORIES.map(function (_, i) {
        return '<button type="button" data-dot="' + i + '" aria-label="Show story ' + (i + 1) + '" aria-current="' + (i === index ? "true" : "false") + '" class="h-1.5 rounded-full transition-all ' + (i === index ? "w-7 bg-teal" : "w-1.5 bg-line hover:bg-teal/50") + '"></button>';
      }).join("");
      body.classList.remove("swapping");
      if (window.lucide) lucide.createIcons();
    };
    if (animate && !reduced()) {
      body.classList.add("swapping");
      setTimeout(set, 190);
    } else {
      set();
    }
  }

  function bindStories() {
    if (!$("#quote-body")) return;
    renderStory(0, false);
    $("#quote-next").addEventListener("click", function () {
      renderStory((storyIndex + 1) % STORIES.length, true);
    });
    $("#quote-prev").addEventListener("click", function () {
      renderStory((storyIndex - 1 + STORIES.length) % STORIES.length, true);
    });
    $("#quote-dots").addEventListener("click", function (e) {
      var dot = e.target.closest("[data-dot]");
      if (dot) renderStory(Number(dot.getAttribute("data-dot")), true);
    });
  }

  /* ---------------- FAQ ---------------- */
  function bindFAQ() {
    $$(".faq-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var open = btn.getAttribute("aria-expanded") === "true";
        $$(".faq-btn").forEach(function (other) {
          var panel = document.getElementById(other.getAttribute("aria-controls"));
          if (other === btn) return;
          other.setAttribute("aria-expanded", "false");
          if (panel) panel.classList.remove("is-open");
        });
        btn.setAttribute("aria-expanded", open ? "false" : "true");
        var target = document.getElementById(btn.getAttribute("aria-controls"));
        if (target) target.classList.toggle("is-open", !open);
      });
    });
  }

  /* ---------------- boot ---------------- */
  function init() {
    populateSelects();
    renderDepartments();
    renderPopularTests();
    renderPackages();
    renderDoctors();
    bindFilters();
    bindParallax();
    bindStories();
    bindFAQ();
    if (window.lucide) lucide.createIcons();
    if (window.Store.observe) window.Store.observe();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
