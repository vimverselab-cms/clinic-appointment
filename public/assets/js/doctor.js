/* ==========================================================================
   Upasham — doctor profile
   Reads ?id=..., renders the chamber schedule and the next-7-days booking
   picker (chamber days only), then hands the request to checkout or WhatsApp.
   ========================================================================== */
(function () {
  "use strict";

  var $ = function (sel) { return document.querySelector(sel); };
  var Store = window.Store;
  var esc = Store.esc;
  var money = Store.money;
  var D = window.DOCTORS || [];

  var params = new URLSearchParams(window.location.search);
  var doctor = Store.findDoctor(params.get("id") || "");

  var FOCUS = {
    cardiology: ["Hypertension", "Heart failure", "Preventive cardiology", "ECG review"],
    paediatrics: ["Newborn care", "Growth & nutrition", "Childhood asthma", "Vaccination advice"],
    orthopaedics: ["Knee & shoulder pain", "Fracture follow-up", "Sports injury", "Post-op rehab"],
    neurology: ["Migraine", "Stroke follow-up", "Epilepsy", "Nerve pain"],
    ophthalmology: ["Cataract assessment", "Glaucoma follow-up", "Diabetic eye screening", "Refraction"],
    ent: ["Sinusitis", "Ear infection", "Tonsil & voice", "Hearing concerns"],
    medicine: ["Diabetes", "Thyroid", "Adult health check", "Medicine review"],
    gynaecology: ["Antenatal care", "Menstrual health", "PCOS & fertility", "Menopause"],
    dermatology: ["Acne", "Eczema", "Hair loss", "Fungal infection"],
    diagnostics: ["Report review", "Lab quality", "Test preparation", "Home collection"]
  };

  var state = { date: "", chamber: 0, visit: "new" };
  var reference = Store.referenceId();
  var visits = [];

  function visitOptions() {
    if (!doctor) return [];
    return [
      { key: "new", label: "New visit", hint: "First consultation with this doctor", fee: doctor.fee },
      { key: "followup", label: "Follow-up", hint: "Within 30 days of your last visit", fee: doctor.followUpFee },
      { key: "report", label: "Report review", hint: "Bring an outside report to discuss", fee: doctor.followUpFee }
    ];
  }

  function currentVisit() {
    return visits.filter(function (v) { return v.key === state.visit; })[0] || visits[0];
  }

  function matchingChambers(dateISO) {
    if (!doctor) return [];
    return Store.chamberForDate(doctor, dateISO).map(function (chamber) {
      return { chamber: chamber, index: doctor.chambers.indexOf(chamber) };
    }).filter(function (entry) { return entry.index >= 0; });
  }

  function selectedEntry() {
    var matches = matchingChambers(state.date);
    return matches.filter(function (m) { return m.index === state.chamber; })[0] || matches[0] || null;
  }

  function availableDays() {
    return Store.nextSevenDays().map(function (day) {
      var matches = matchingChambers(day.iso);
      return matches.length ? { day: day, matches: matches } : null;
    }).filter(Boolean);
  }

  function nextAvailable() {
    var days = availableDays();
    if (!days.length) return null;
    return days[0];
  }

  function notFound() {
    var title = $("#doctor-title");
    var subtitle = $("#doctor-subtitle");
    if (title) title.textContent = "Consultant not found";
    if (subtitle) subtitle.textContent = "This profile link is not valid. Browse the full team to see current chamber days.";
    var content = $("#doctor-content");
    if (content) content.hidden = true;
    var panel = $("#doctor-notfound");
    if (panel) panel.classList.remove("hidden");
    var bar = $("#doctor-bar");
    if (bar) bar.hidden = true;
    document.body.classList.remove("has-sticky-bar", "page-with-bar");

    var links = $("#notfound-links");
    if (links) {
      links.innerHTML = (window.DEPARTMENTS || []).slice(0, 5).map(function (d) {
        return '<a href="/#doctors" class="chip">' + esc(d.name) + "</a>";
      }).join("");
    }
    document.title = "Consultant not found — Upasham Clinic & Diagnostics";
    if (window.lucide) lucide.createIcons();
  }

  function portraitHTML() {
    return (
      '<div class="doctor-portrait img-shell">' +
        '<img class="photo" src="' + esc(doctor.photo) + '" alt="Portrait of ' + esc(doctor.name) + ', ' + esc(doctor.designation) + '" width="700" height="800" loading="eager" data-fallback="/assets/img/doctor-fallback.svg">' +
        '<div class="portrait-badge">' +
          '<span class="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.12em]"><i data-lucide="badge-check" class="h-3.5 w-3.5 text-[#9BF2E5]"></i> Verified consultant</span>' +
          '<span class="text-[9px] uppercase tracking-[0.12em] text-white/55">ID ' + esc(doctor.id) + "</span>" +
        "</div>" +
      "</div>"
    );
  }

  function scheduleRows() {
    return doctor.chambers.map(function (c) {
      var today = Store.days[new Date().getDay()];
      var isToday = (c.days || []).indexOf(today) >= 0;
      return (
        "<tr>" +
          "<td>" + (c.days || []).map(function (d) {
            return '<span class="chip chip-day mr-1">' + esc(d) + "</span>";
          }).join("") + (isToday ? ' <span class="badge badge-teal !text-[8px] !px-1.5 !py-0.5">Today</span>' : "") + "</td>" +
          '<td class="whitespace-nowrap font-semibold">' + esc(Store.timeRange(c.start, c.end)) + "</td>" +
          '<td class="text-muted">' + esc(c.room) + "</td>" +
        "</tr>"
      );
    }).join("");
  }

  function relatedDoctors() {
    var same = D.filter(function (d) { return d.departmentId === doctor.departmentId && d.id !== doctor.id; });
    var others = D.filter(function (d) { return d.departmentId !== doctor.departmentId && d.id !== doctor.id; })
      .sort(function (a, b) { return b.rating - a.rating; });
    return same.concat(others).slice(0, 3);
  }

  function miniCard(d) {
    return (
      '<a href="/doctor?id=' + encodeURIComponent(d.id) + '" class="group flex items-center gap-3 rounded-2xl border border-line bg-surface p-2.5 transition hover:border-teal/40 hover:shadow-soft">' +
        '<span class="img-shell h-[78px] w-[64px] flex-none overflow-hidden rounded-xl">' +
          '<img class="photo h-full w-full object-cover" src="' + esc(d.photo) + '" alt="Portrait of ' + esc(d.name) + '" width="140" height="170" loading="lazy" data-fallback="/assets/img/doctor-fallback.svg">' +
        "</span>" +
        '<span class="min-w-0 flex-1 py-0.5">' +
          '<span class="block truncate text-[12px] font-bold">' + esc(d.name) + "</span>" +
          '<span class="mt-0.5 block truncate text-[9.5px] text-muted">' + esc(Store.departmentName(d.departmentId)) + "</span>" +
          '<span class="mt-1.5 block text-[10.5px] font-bold text-teal">' + money(d.fee) + ' <span class="font-medium text-muted">/ visit</span></span>' +
        "</span>" +
        '<i data-lucide="arrow-up-right" class="h-4 w-4 flex-none text-muted transition group-hover:text-teal"></i>' +
      "</a>"
    );
  }

  function recentDoctors() {
    var key = (window.CONFIG.storageKeys || {}).recent || "up.recent.v1";
    var list = [];
    try {
      var raw = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(raw)) list = raw;
    } catch (err) {}
    list = list.filter(function (id) {
      return id !== doctor.id && D.some(function (d) { return d.id === id; });
    });
    list.unshift(doctor.id);
    try { localStorage.setItem(key, JSON.stringify(list.slice(0, 6))); } catch (err) {}
    return list.slice(1, 5).map(function (id) { return Store.findDoctor(id); }).filter(Boolean);
  }

  function renderContent() {
    var dept = Store.departmentName(doctor.departmentId);
    var next = nextAvailable();
    var nextLabel = "—";
    if (next) {
      nextLabel = next.day.isToday ? "Today" : next.day.dow + " " + next.day.dom;
    }
    var focus = FOCUS[doctor.departmentId] || [];
    var content = $("#doctor-content");

    content.innerHTML =
      '<div class="grid gap-8 lg:grid-cols-[370px_minmax(0,1fr)] xl:gap-12">' +

        /* left rail */
        '<aside class="space-y-4 lg:sticky lg:top-[100px] lg:self-start">' +
          portraitHTML() +
          '<div class="card p-5">' +
            '<p class="micro">At a glance</p>' +
            '<dl class="mt-3 space-y-3 text-[12px]">' +
              '<div class="flex items-center justify-between gap-3"><dt class="text-muted">Department</dt><dd class="font-semibold">' + esc(dept) + "</dd></div>" +
              '<div class="flex items-center justify-between gap-3"><dt class="text-muted">Experience</dt><dd class="font-semibold">' + doctor.experience + " years</dd></div>" +
              '<div class="flex items-center justify-between gap-3"><dt class="text-muted">Languages</dt><dd class="font-semibold">' + esc(doctor.languages.join(", ")) + "</dd></div>" +
              '<div class="flex items-center justify-between gap-3"><dt class="text-muted">Patients seen</dt><dd class="font-semibold">' + doctor.patients.toLocaleString("en-US") + "</dd></div>" +
            "</dl>" +
            '<div class="mt-4 space-y-2 border-t border-line pt-4 text-[12px]">' +
              '<div class="flex items-center justify-between"><span class="text-muted">New visit</span><span class="font-extrabold">' + money(doctor.fee) + "</span></div>" +
              '<div class="flex items-center justify-between"><span class="text-muted">Follow-up</span><span class="font-bold">' + money(doctor.followUpFee) + "</span></div>" +
              '<p class="text-[10px] leading-relaxed text-muted">Pay at the desk after the visit. Nothing is charged online.</p>' +
            "</div>" +
            '<a href="#booking-card" class="btn btn-primary btn-block mt-4">Request appointment <i data-lucide="calendar-plus"></i></a>' +
            '<a href="' + Store.waLink("Hi, I want to ask about " + doctor.name + "'s chamber.") + '" target="_blank" rel="noopener" class="btn btn-ghost btn-block mt-2"><i data-lucide="message-circle"></i> Ask on WhatsApp</a>' +
          "</div>" +
          '<div class="card p-5">' +
            '<p class="micro">Where to find us</p>' +
            '<p class="mt-2 flex items-start gap-2 text-[11.5px] leading-relaxed"><i data-lucide="map-pin" class="mt-0.5 h-3.5 w-3.5 flex-none text-teal"></i><span data-config="address"></span></p>' +
            '<p class="mt-2 flex items-start gap-2 text-[11.5px] leading-relaxed"><i data-lucide="clock-3" class="mt-0.5 h-3.5 w-3.5 flex-none text-teal"></i><span data-config="hours"></span></p>' +
            '<a href="#" data-config-href="mapUrl" target="_blank" rel="noopener" class="link-arrow mt-3">Open in maps <i data-lucide="arrow-up-right"></i></a>' +
          "</div>" +
        "</aside>" +

        /* right column */
        '<div class="min-w-0 space-y-5">' +
          '<div class="card grid grid-cols-2 divide-x divide-line sm:grid-cols-4 sm:divide-y-0">' +
            '<div class="p-4"><p class="text-[22px] font-extrabold leading-none tracking-[-0.04em]">' + doctor.experience + '</p><p class="mt-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">Years practising</p></div>' +
            '<div class="p-4"><p class="text-[22px] font-extrabold leading-none tracking-[-0.04em]">' + doctor.rating.toFixed(1) + '</p><p class="mt-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">Patient rating</p></div>' +
            '<div class="p-4"><p class="text-[22px] font-extrabold leading-none tracking-[-0.04em]">' + doctor.patients.toLocaleString("en-US") + '</p><p class="mt-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">Patients seen</p></div>' +
            '<div class="p-4"><p class="text-[22px] font-extrabold leading-none tracking-[-0.04em]">' + esc(nextLabel) + '</p><p class="mt-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">Next chamber</p></div>' +
          "</div>" +

          '<div class="card p-5 sm:p-6">' +
            '<h2 class="!text-[19px]">About ' + esc(doctor.name) + "</h2>" +
            '<p class="mt-3 text-[12.5px] leading-[1.75] text-muted">' + esc(doctor.about) + "</p>" +
            '<div class="mt-4 flex flex-wrap gap-1.5">' + focus.map(function (f) {
              return '<span class="chip chip-soft !text-[10px]">' + esc(f) + "</span>";
            }).join("") + "</div>" +
            '<div class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-[10.5px] text-muted">' +
              '<span class="flex items-center gap-1.5"><i data-lucide="languages" class="h-3.5 w-3.5 text-teal"></i> Consults in ' + esc(doctor.languages.join(" & ")) + "</span>" +
              '<span class="flex items-center gap-1.5"><i data-lucide="graduation-cap" class="h-3.5 w-3.5 text-teal"></i> ' + esc(doctor.degrees) + "</span>" +
            "</div>" +
          "</div>" +

          '<div class="card overflow-hidden">' +
            '<div class="flex items-center justify-between gap-3 border-b border-line px-5 py-4">' +
              '<div><span class="micro">Chamber schedule</span><h2 class="mt-1 !text-[18px]">When you can see ' + esc(doctor.name.split(" ").slice(0, 2).join(" ")) + "</h2></div>" +
              '<span class="hidden badge badge-teal sm:inline-flex"><i data-lucide="calendar-check-2" class="h-3 w-3"></i> Next 7 days</span>' +
            "</div>" +
            '<div class="overflow-x-auto"><table class="schedule-table"><thead><tr><th scope="col">Days</th><th scope="col">Time</th><th scope="col">Chamber</th></tr></thead><tbody>' + scheduleRows() + "</tbody></table></div>" +
            '<p class="border-t border-line px-5 py-3 text-[10px] leading-relaxed text-muted"><i data-lucide="info" class="mr-1 inline h-3 w-3 align-[-2px]"></i> Times can shift on public holidays and during Ramadan. The front desk confirms the final time on WhatsApp.</p>' +
          "</div>" +

          '<div class="booking-panel" id="booking-card">' +
            '<div class="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-surface2/60 px-5 py-4">' +
              '<div><span class="micro">Request an appointment</span><h2 class="mt-1 !text-[20px]">Pick a chamber day</h2></div>' +
              '<span class="badge badge-teal">Serial confirmed on WhatsApp</span>' +
            "</div>" +
            '<div class="p-5 sm:p-6">' +
              '<div id="booking-body"></div>' +
            "</div>" +
          "</div>" +

          '<p class="flex items-start gap-2 px-1 text-[10.5px] leading-relaxed text-muted"><i data-lucide="shield-check" class="mt-0.5 h-3.5 w-3.5 flex-none text-teal"></i> This is a request, not a confirmed booking. The front desk replies with a serial and arrival time. Nothing is charged on this website.</p>' +
        "</div>" +
      "</div>";

    content.setAttribute("aria-busy", "false");
    Store.hydrate();
    renderBooking();
    renderRelated();
    renderRecent();
    if (window.lucide) lucide.createIcons();
  }

  /* ---------------- booking ---------------- */
  function renderBooking() {
    var body = $("#booking-body");
    if (!body) return;
    var days = availableDays();

    if (!days.length) {
      body.innerHTML =
        '<div class="state-box !border-solid !py-8">' +
          '<span class="state-ico"><i data-lucide="calendar-x"></i></span>' +
          '<h3>No chamber in the next 7 days</h3>' +
          '<p>' + esc(doctor.name.split(" ").slice(0, 2).join(" ")) + " has no chamber listed this week. Message the desk and we will fit you into the next available slot.</p>" +
          '<a href="' + Store.waLink("Hi, I want an appointment with " + doctor.name + ". Please share the next available chamber.") + '" target="_blank" rel="noopener" class="btn btn-wa btn-sm mt-4"><i data-lucide="message-circle"></i> Ask for the next slot</a>' +
        "</div>";
      if (window.lucide) lucide.createIcons();
      return;
    }

    state.date = state.date || days[0].day.iso;
    var matches = matchingChambers(state.date);
    if (!matches.some(function (m) { return m.index === state.chamber; })) {
      state.chamber = matches[0].index;
    }

    body.innerHTML =
      '<div class="flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Chamber dates">' +
        days.map(function (entry) {
          var d = entry.day;
          var pressed = d.iso === state.date;
          return '<button type="button" class="date-chip" data-date="' + d.iso + '" aria-pressed="' + (pressed ? "true" : "false") + '" aria-label="' + (d.isToday ? "Today" : d.dow) + " " + d.dom + " " + d.mon + '">' +
            '<span class="dow">' + (d.isToday ? "TODAY" : esc(d.dow)) + "</span>" +
            '<span class="dom">' + d.dom + "</span>" +
            '<span class="mon">' + esc(d.mon) + "</span>" +
          "</button>";
        }).join("") +
      "</div>" +
      '<p class="mt-2 text-[10px] text-muted">Only days with an active chamber are shown.</p>' +

      '<div class="mt-5">' +
        '<p class="field-label">Time window</p>' +
        '<div id="slot-list" class="grid gap-2 sm:grid-cols-2"></div>' +
      "</div>" +

      '<div class="mt-5">' +
        '<p class="field-label">Visit type</p>' +
        '<div id="visit-list" class="grid gap-2 sm:grid-cols-3">' +
          visits.map(function (v) {
            return '<label class="visit-option">' +
              '<input type="radio" name="visit-type" value="' + v.key + '"' + (v.key === state.visit ? " checked" : "") + ">" +
              '<span class="min-w-0"><span class="block text-[11.5px] font-bold">' + esc(v.label) + '</span><span class="mt-0.5 block text-[9.5px] leading-snug text-muted">' + esc(v.hint) + "</span></span>" +
              '<span class="ml-auto whitespace-nowrap text-[11px] font-extrabold">' + money(v.fee) + "</span>" +
            "</label>";
          }).join("") +
        "</div>" +
      "</div>" +

      '<div class="mt-5 rounded-xl border border-line bg-surface2/50 p-4" aria-live="polite">' +
        '<div class="summary-line !py-1"><span class="lbl">Chamber day</span><span id="sum-date" class="font-semibold"></span></div>' +
        '<div class="summary-line !py-1"><span class="lbl">Time &amp; room</span><span id="sum-time" class="text-right font-semibold"></span></div>' +
        '<div class="summary-total !mt-2 !pt-3"><span>Consultation fee</span><span id="sum-fee"></span></div>' +
        '<p class="mt-1.5 text-[9.5px] text-muted">Pay at the desk. This fee does not include tests or procedures.</p>' +
      "</div>" +

      '<div class="mt-4 grid gap-2 sm:grid-cols-2">' +
        '<a id="book-cta" href="#" class="btn btn-primary">Continue to patient details <i data-lucide="arrow-right"></i></a>' +
        '<a id="wa-request" href="#" target="_blank" rel="noopener" class="btn btn-ghost"><i data-lucide="message-circle"></i> Request on WhatsApp</a>' +
      "</div>" +
      '<p class="mt-3 text-[10px] leading-relaxed text-muted">By sending a request you agree to our <a href="/policy#terms" class="font-semibold text-teal underline decoration-line underline-offset-2">terms</a> and <a href="/policy#privacy" class="font-semibold text-teal underline decoration-line underline-offset-2">privacy policy</a>. Nothing is charged or published here.</p>';

    renderSlots();
    bindBooking();
    updateSummary();
    if (window.lucide) lucide.createIcons();
  }

  function renderSlots() {
    var list = $("#slot-list");
    if (!list) return;
    var matches = matchingChambers(state.date);
    list.innerHTML = matches.map(function (m) {
      var c = m.chamber;
      return '<label class="slot-option">' +
        '<input type="radio" name="slot-window" value="' + m.index + '"' + (m.index === state.chamber ? " checked" : "") + ">" +
        '<span class="min-w-0"><span class="block text-[11.5px] font-bold">' + esc(Store.timeRange(c.start, c.end)) + '</span><span class="block text-[9.5px] text-muted">' + esc(c.room) + "</span></span>" +
      "</label>";
    }).join("");
    var hint = $("#chamber-hint");
    if (hint) hint.textContent = "";
  }

  function bindBooking() {
    var body = $("#booking-body");
    if (!body || body._bound) return;
    body._bound = true;

    body.addEventListener("click", function (e) {
      var dateBtn = e.target.closest("[data-date]");
      if (!dateBtn) return;
      state.date = dateBtn.getAttribute("data-date");
      var matches = matchingChambers(state.date);
      if (matches.length) state.chamber = matches[0].index;
      body.querySelectorAll("[data-date]").forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn === dateBtn ? "true" : "false");
      });
      renderSlots();
      updateSummary();
    });

    body.addEventListener("change", function (e) {
      var input = e.target;
      if (input.name === "slot-window") {
        state.chamber = Number(input.value);
        updateSummary();
      }
      if (input.name === "visit-type") {
        state.visit = input.value;
        updateSummary();
      }
    });
  }

  function appointmentLabel() {
    var entry = selectedEntry();
    if (!entry) return { date: "", time: "", room: "", fee: 0 };
    var visit = currentVisit();
    return {
      date: Store.formatDateLong(state.date),
      time: Store.timeRange(entry.chamber.start, entry.chamber.end),
      room: entry.chamber.room,
      fee: visit ? visit.fee : 0
    };
  }

  function checkoutURL() {
    var entry = selectedEntry();
    if (!entry) return "#";
    return "/checkout?doctor=" + encodeURIComponent(doctor.id) +
      "&date=" + encodeURIComponent(state.date) +
      "&chamber=" + entry.index +
      "&type=" + encodeURIComponent(state.visit);
  }

  function appointmentMessage() {
    var info = appointmentLabel();
    var visit = currentVisit();
    var lines = [];
    lines.push("🩺 APPOINTMENT REQUEST — Ref: " + reference);
    lines.push("");
    lines.push("👨‍⚕️ Doctor: " + doctor.name + " (" + Store.departmentName(doctor.departmentId) + ") [ID: " + doctor.id + "]");
    if (info.date) {
      lines.push("📅 Preferred: " + info.date + ", " + info.time + " · " + visit.label + " · Fee " + money(info.fee));
      if (info.room) lines.push("🏥 " + info.room + " · " + (window.CONFIG.brandFull || "Upasham Clinic"));
    }
    lines.push("");
    lines.push("Time: " + Store.nowLabel());
    lines.push("Please confirm my serial.");
    return lines.join("\n");
  }

  function updateSummary() {
    var info = appointmentLabel();
    var visit = currentVisit();
    var sumDate = $("#sum-date");
    var sumTime = $("#sum-time");
    var sumFee = $("#sum-fee");
    if (sumDate) sumDate.textContent = info.date || "—";
    if (sumTime) sumTime.textContent = info.time ? info.time + " · " + info.room : "Choose a day";
    if (sumFee) sumFee.textContent = money(info.fee);

    var book = $("#book-cta");
    if (book) book.href = checkoutURL();

    var wa = $("#wa-request");
    if (wa) wa.href = Store.waLink(appointmentMessage());

    var barFee = $("#bar-fee");
    var barDate = $("#bar-date");
    var barBook = $("#bar-book");
    var barWa = $("#bar-wa");
    if (barFee) barFee.textContent = money(info.fee) + (visit && visit.key !== "new" ? " · " + visit.label : "");
    if (barDate) barDate.textContent = info.date ? info.date + " · " + info.time : "Next chamber";
    if (barBook) barBook.href = checkoutURL();
    if (barWa) barWa.href = Store.waLink(appointmentMessage());
  }

  /* ---------------- related / recent ---------------- */
  function renderRelated() {
    var wrap = $("#related-wrap");
    var grid = $("#related-grid");
    if (!wrap || !grid) return;
    var list = relatedDoctors();
    if (!list.length) return;
    grid.innerHTML = list.map(miniCard).join("");
    wrap.classList.remove("hidden");
  }

  function renderRecent() {
    var wrap = $("#recent-wrap");
    var strip = $("#recent-strip");
    if (!wrap || !strip) return;
    var list = recentDoctors();
    if (!list.length) return;
    strip.innerHTML = list.map(function (d) {
      return '<a href="/doctor?id=' + encodeURIComponent(d.id) + '" class="flex flex-none items-center gap-2.5 rounded-xl border border-line bg-surface px-2.5 py-2 transition hover:border-teal/40">' +
        '<img class="photo h-8 w-8 rounded-full object-cover" src="' + esc(d.photo) + '" alt="" width="32" height="32" loading="lazy" data-fallback="/assets/img/avatar-fallback.svg">' +
        '<span class="min-w-0"><span class="block max-w-[150px] truncate text-[10.5px] font-bold">' + esc(d.name) + '</span><span class="block text-[9px] text-muted">' + esc(Store.departmentName(d.departmentId)) + "</span></span>" +
      "</a>";
    }).join("");
    wrap.classList.remove("hidden");
  }

  /* ---------------- schema + head ---------------- */
  function updateHead() {
    var dept = Store.departmentName(doctor.departmentId);
    var title = doctor.name + " — " + dept + " consultant | " + (window.CONFIG.brandName || "Upasham");
    document.title = title;
    var desc = doctor.name + ", " + doctor.degrees + ", " + doctor.designation + " at Upasham Clinic, Uttara. Chamber days, fee " + money(doctor.fee) + " and WhatsApp appointment requests.";
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", desc);
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", title);
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", desc);

    var schema = document.createElement("script");
    schema.type = "application/ld+json";
    schema.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Physician",
      "name": doctor.name,
      "description": doctor.about,
      "image": doctor.photo,
      "medicalSpecialty": dept,
      "telephone": "+880" + String(window.CONFIG.emergencyPhone || "").replace(/^0/, ""),
      "worksFor": { "@type": "MedicalClinic", "name": window.CONFIG.brandFull },
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "House 42, Road 7, Sector 4, Uttara",
        "addressLocality": "Dhaka",
        "addressCountry": "BD"
      }
    });
    document.head.appendChild(schema);
  }

  /* ---------------- boot ---------------- */
  function init() {
    if (!doctor) {
      notFound();
      return;
    }
    visits = visitOptions();
    document.getElementById("crumb-name").textContent = doctor.name;
    $("#doctor-title").textContent = doctor.name;
    $("#doctor-subtitle").textContent = doctor.degrees + " · " + doctor.designation;
    $("#doctor-tags").innerHTML =
      '<span class="chip chip-soft">' + esc(Store.departmentName(doctor.departmentId)) + "</span>" +
      '<span class="chip"><i data-lucide="star" class="h-3 w-3 fill-current text-[#F2A93B]"></i> ' + doctor.rating.toFixed(1) + " · " + doctor.patients.toLocaleString("en-US") + " patients</span>" +
      '<span class="chip"><i data-lucide="badge-check"></i> Verified</span>';

    updateHead();
    renderContent();
    if (window.lucide) lucide.createIcons();
    if (Store.observe) Store.observe();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
