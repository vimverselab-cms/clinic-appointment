/* ==========================================================================
   Upasham — request checkout
   Handles an appointment, a test booking, or both. Validates locally, saves
   family profiles, then opens WhatsApp with a complete, referenced message.
   ========================================================================== */
(function () {
  "use strict";

  var $ = function (sel) { return document.querySelector(sel); };
  var Store = window.Store;
  var esc = Store.esc;
  var money = Store.money;
  var C = window.CONFIG;
  var KEYS = C.storageKeys;

  var DISTRICTS = [
    "Dhaka", "Gazipur", "Narayanganj", "Narsingdi", "Manikganj", "Munshiganj", "Tangail", "Kishoreganj", "Faridpur", "Gopalganj", "Madaripur", "Rajbari", "Shariatpur",
    "Chattogram", "Cox's Bazar", "Cumilla", "Brahmanbaria", "Chandpur", "Feni", "Noakhali", "Lakshmipur", "Khagrachhari", "Rangamati", "Bandarban",
    "Sylhet", "Moulvibazar", "Habiganj", "Sunamganj",
    "Rajshahi", "Bogura", "Joypurhat", "Naogaon", "Natore", "Chapainawabganj", "Pabna", "Sirajganj",
    "Khulna", "Bagerhat", "Chuadanga", "Jashore", "Jhenaidah", "Kushtia", "Magura", "Meherpur", "Narail", "Satkhira",
    "Barishal", "Barguna", "Bhola", "Jhalokathi", "Patuakhali", "Pirojpur",
    "Rangpur", "Dinajpur", "Gaibandha", "Kurigram", "Lalmonirhat", "Nilphamari", "Panchagarh", "Thakurgaon",
    "Mymensingh", "Jamalpur", "Netrokona", "Sherpur"
  ];

  var VISIT_LABELS = { new: "New visit", followup: "Follow-up", report: "Report review" };
  var params = new URLSearchParams(window.location.search);
  var appt = resolveAppointment();
  var profiles = loadProfiles();
  var submitted = false;
  var successShown = false;
  var lastRef = "";
  var lastWaUrl = "";

  /* ---------------- storage helpers ---------------- */
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (err) {}
  }
  function removeKey(key) {
    try { localStorage.removeItem(key); } catch (err) {}
  }

  /* ---------------- appointment from link ---------------- */
  function resolveAppointment() {
    var doctor = Store.findDoctor(params.get("doctor") || "");
    if (!doctor) return null;

    var type = params.get("type") || "new";
    if (!VISIT_LABELS[type]) type = "new";
    var fee = type === "new" ? doctor.fee : doctor.followUpFee;

    var date = params.get("date") || "";
    var wanted = Number(params.get("chamber"));
    var parsed = Store.parseISO(date);
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var matches = (parsed && parsed >= today) ? Store.chamberForDate(doctor, date).map(function (chamber) {
      return { chamber: chamber, index: doctor.chambers.indexOf(chamber) };
    }) : [];

    if (!matches.length) {
      var days = Store.nextSevenDays();
      for (var i = 0; i < days.length && !matches.length; i++) {
        date = days[i].iso;
        matches = Store.chamberForDate(doctor, date).map(function (chamber) {
          return { chamber: chamber, index: doctor.chambers.indexOf(chamber) };
        });
      }
    }

    var picked = matches.filter(function (m) { return m.index === wanted; })[0] || matches[0] || null;
    return {
      doctor: doctor,
      type: type,
      typeLabel: VISIT_LABELS[type],
      fee: fee,
      date: picked ? date : "",
      chamber: picked ? picked.chamber : null,
      chamberIndex: picked ? picked.index : 0
    };
  }

  /* ---------------- profiles ---------------- */
  function cleanProfile(p) {
    if (!p || typeof p !== "object") return null;
    var name = String(p.name || "").trim();
    var phone = String(p.phone || "").trim();
    if (!name || !phone) return null;
    return {
      name: name.slice(0, 70),
      age: String(p.age || "").slice(0, 3),
      gender: ["Female", "Male", "Other"].indexOf(p.gender) >= 0 ? p.gender : "",
      phone: phone.slice(0, 18),
      for: p.for === "other" ? "other" : "myself",
      relation: String(p.relation || "").slice(0, 20),
      concern: String(p.concern || "").slice(0, 200),
      address: String(p.address || "").slice(0, 180),
      area: String(p.area || "").slice(0, 60),
      district: String(p.district || "").slice(0, 40),
      postcode: String(p.postcode || "").slice(0, 4)
    };
  }

  function loadProfiles() {
    var list = read(KEYS.profiles, []);
    if (!Array.isArray(list)) return [];
    return list.map(cleanProfile).filter(Boolean).slice(0, 6);
  }

  function saveProfiles() {
    write(KEYS.profiles, profiles.slice(0, 6));
  }

  /* ---------------- fields ---------------- */
  var fields = {
    name: $("#p-name"),
    age: $("#p-age"),
    gender: $("#p-gender"),
    phone: $("#p-phone"),
    forWho: $("#p-for"),
    relation: $("#p-relation"),
    concern: $("#p-concern"),
    date: $("#p-date"),
    window: $("#p-window"),
    address: $("#p-address"),
    area: $("#p-area"),
    district: $("#p-district"),
    postcode: $("#p-postcode"),
    save: $("#p-save")
  };

  var form = $("#patient-form");
  var errorBox = $("#form-error");
  var sendBtn = $("#send-btn");

  function setFor(which) {
    var other = which === "other";
    fields.forWho.value = other ? "other" : "myself";
    document.querySelectorAll("[data-for]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-for") === fields.forWho.value ? "true" : "false");
    });
    var wrap = $("#relation-wrap");
    if (wrap) wrap.classList.toggle("hidden", !other);
    if (fields.relation) {
      fields.relation.disabled = !other;
      if (!other) fields.relation.value = "";
    }
  }

  function fillForm(profile) {
    if (!profile) return;
    ["name", "age", "gender", "phone", "concern", "address", "area", "district", "postcode"].forEach(function (key) {
      if (fields[key] && profile[key] !== undefined) fields[key].value = profile[key];
    });
    setFor(profile.for === "other" ? "other" : "myself");
    if (profile.relation && fields.relation) fields.relation.value = profile.relation;
    document.querySelectorAll(".profile-card").forEach(function (card) {
      card.classList.toggle("is-picked", card.getAttribute("data-profile-name") === profile.name);
    });
  }

  function readForm() {
    return {
      name: fields.name.value.trim(),
      age: fields.age.value.trim(),
      gender: fields.gender.value,
      phone: fields.phone.value.trim(),
      for: fields.forWho.value === "other" ? "other" : "myself",
      relation: fields.forWho.value === "other" ? fields.relation.value : "",
      concern: fields.concern.value.trim(),
      address: fields.address.value.trim(),
      area: fields.area.value.trim(),
      district: fields.district.value,
      postcode: fields.postcode.value.trim()
    };
  }

  /* ---------------- summary ---------------- */
  function appointmentChamberIndex() {
    if (!appt || !appt.chamber) return 0;
    return appt.doctor.chambers.indexOf(appt.chamber);
  }

  function appointmentWhen() {
    if (!appt) return "";
    if (!appt.chamber || !appt.date) return "Chamber time to be confirmed";
    return Store.formatDateLong(appt.date) + ", " + Store.timeRange(appt.chamber.start, appt.chamber.end);
  }

  function appointmentHTML(compact) {
    if (!appt) return "";
    var dept = Store.departmentName(appt.doctor.departmentId);
    var changeUrl = "/doctor?id=" + encodeURIComponent(appt.doctor.id) + "&date=" + encodeURIComponent(appt.date || "") + "&chamber=" + appointmentChamberIndex() + "&type=" + encodeURIComponent(appt.type);
    return (
      '<div class="' + (compact ? "rounded-xl border border-line bg-surface2/40 p-3" : "card p-4 sm:p-5") + '">' +
        '<div class="flex items-start gap-3">' +
          '<img class="photo h-[62px] w-[54px] flex-none rounded-xl object-cover" src="' + esc(appt.doctor.photo) + '" alt="Portrait of ' + esc(appt.doctor.name) + '" width="108" height="124" loading="lazy" data-fallback="/assets/img/doctor-fallback.svg">' +
          '<div class="min-w-0 flex-1">' +
            '<p class="micro">Appointment request</p>' +
            '<p class="mt-1 truncate text-[13px] font-bold leading-tight">' + esc(appt.doctor.name) + "</p>" +
            '<p class="mt-0.5 text-[9.5px] text-muted">' + esc(dept) + " · " + esc(appt.doctor.degrees) + "</p>" +
          "</div>" +
          '<a href="' + changeUrl + '" class="whitespace-nowrap text-[9.5px] font-bold text-teal underline decoration-line underline-offset-4">Change</a>' +
        "</div>" +
        '<div class="mt-3 space-y-1 ' + (compact ? "text-[10.5px]" : "text-[11.5px]") + '">' +
          '<div class="flex items-start justify-between gap-3"><span class="text-muted">When</span><span class="text-right font-semibold">' + esc(appointmentWhen()) + "</span></div>" +
          (appt.chamber ? '<div class="flex items-start justify-between gap-3"><span class="text-muted">Room</span><span class="text-right font-semibold">' + esc(appt.chamber.room) + "</span></div>" : "") +
          '<div class="flex items-center justify-between gap-3"><span class="text-muted">Visit type</span><span class="font-semibold">' + esc(appt.typeLabel) + "</span></div>" +
          '<div class="flex items-center justify-between gap-3"><span class="text-muted">Consultation fee</span><span class="font-extrabold">' + money(appt.fee) + "</span></div>" +
        "</div>" +
      "</div>"
    );
  }

  function renderAppointmentBlock() {
    var wrap = $("#appointment-block");
    if (!wrap) return;
    if (!appt) {
      wrap.classList.add("hidden");
      wrap.innerHTML = "";
      return;
    }
    wrap.innerHTML = appointmentHTML(false);
    wrap.classList.remove("hidden");
  }

  function renderSummary() {
    var body = $("#summary-body");
    if (!body) return;
    var items = Store.entries();
    var subtotal = Store.subtotal();
    var fee = Store.fee();
    var total = Store.total();
    var html = "";

    if (appt) html += appointmentHTML(true);

    if (items.length) {
      html += '<div class="' + (appt ? "mt-4 border-t border-line pt-3" : "") + '">' +
        '<div class="flex items-center justify-between gap-3"><p class="micro">Tests &amp; packages</p><button type="button" class="text-[9px] font-bold text-muted underline decoration-line underline-offset-2 hover:text-teal" data-open-bag>Edit</button></div>' +
        '<div class="mt-2">' + items.map(function (item, i) {
          return '<div class="order-mini">' +
            '<span class="idx">' + (i + 1) + "</span>" +
            '<div class="min-w-0 flex-1"><p class="truncate font-semibold">' + esc(item.name) + '</p><p class="text-[9px] text-muted">' + (item.type === "package" ? "Package" : item.category) + "</p></div>" +
            '<span class="whitespace-nowrap font-bold">' + money(item.price) + "</span>" +
            '<button type="button" data-remove="' + esc(item.key) + '" class="ml-1 text-muted transition hover:text-red" aria-label="Remove ' + esc(item.name) + '"><i data-lucide="x" class="h-3 w-3"></i></button>' +
          "</div>";
        }).join("") + "</div>" +
        '<div class="mt-2 space-y-1 border-t border-line pt-2 text-[11px]">' +
          '<div class="flex items-center justify-between"><span class="text-muted">Tests subtotal</span><span class="font-semibold">' + money(subtotal) + "</span></div>" +
          '<div class="flex items-center justify-between"><span class="text-muted">Home collection</span><span class="font-semibold">' + (Store.collection() ? money(fee) : "—") + "</span></div>" +
          '<div class="mt-1 flex items-center justify-between border-t border-line pt-1.5 text-[13px] font-extrabold"><span>Tests total</span><span>' + money(total) + "</span></div>" +
        "</div>" +
        '<p class="mt-1.5 text-[9px] leading-relaxed text-muted">' + (Store.collection() ? "A technician will visit the address below." : "Samples are collected at the clinic.") + "</p>" +
      "</div>";
    }

    if (!appt && !items.length) {
      html = '<div class="py-4 text-center">' +
        '<span class="mx-auto grid h-10 w-10 place-items-center rounded-full bg-surface2 text-muted"><i data-lucide="clipboard-x" class="h-4 w-4"></i></span>' +
        '<p class="mt-2 text-[11.5px] font-bold">Nothing selected yet</p>' +
        '<p class="mt-1 text-[9.5px] text-muted">Add a doctor or test to continue.</p>' +
      "</div>";
    }

    body.innerHTML = html;
    var send = $("#summary-send");
    if (send) send.disabled = !appt && !items.length;
    if (window.lucide) lucide.createIcons();
  }

  /* ---------------- profiles UI ---------------- */
  function profileCard(profile, index) {
    var meta = [profile.age ? "Age " + profile.age : "", profile.gender, profile.relation].filter(Boolean).join(" · ");
    return (
      '<div class="relative">' +
        '<button type="button" class="profile-card" data-profile="' + index + '" data-profile-name="' + esc(profile.name) + '">' +
          '<span class="block truncate text-[11.5px] font-bold">' + esc(profile.name) + "</span>" +
          '<span class="mt-0.5 block text-[9.5px] text-muted">' + esc(meta || "Patient") + "</span>" +
          '<span class="mt-0.5 block truncate text-[9.5px] text-muted">' + esc(profile.phone) + "</span>" +
        "</button>" +
        '<button type="button" class="profile-del" data-drop-profile="' + index + '" aria-label="Remove saved profile for ' + esc(profile.name) + '"><i data-lucide="x"></i></button>' +
      "</div>"
    );
  }

  function renderProfiles() {
    var wrap = $("#profiles-wrap");
    var list = $("#profile-list");
    if (!wrap || !list) return;
    if (!profiles.length) {
      wrap.classList.add("hidden");
      list.innerHTML = "";
      return;
    }
    wrap.classList.remove("hidden");
    list.innerHTML = profiles.map(profileCard).join("");
    if (window.lucide) lucide.createIcons();
  }

  /* ---------------- collection address ---------------- */
  function syncCollectionUI() {
    var address = $("#address-fields");
    if (!address) return;
    var show = Store.collection() && Store.count() > 0;
    address.classList.toggle("hidden", !show);
    document.querySelectorAll("[data-collection-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", Store.collection() ? "true" : "false");
    });
  }

  /* ---------------- modes ---------------- */
  function refreshMode() {
    if (successShown) return;
    var hasTests = Store.count() > 0;
    var layout = $("#checkout-layout");
    var empty = $("#empty-state");
    var testsFields = $("#tests-fields");
    if (!layout || !empty) return;
    var active = !!appt || hasTests;
    layout.classList.toggle("hidden", !active);
    empty.classList.toggle("hidden", active);
    if (testsFields) testsFields.classList.toggle("hidden", !hasTests);
    renderAppointmentBlock();
    renderSummary();
    syncCollectionUI();
  }

  /* ---------------- validation ---------------- */
  function clearInvalid() {
    form.querySelectorAll("[aria-invalid='true']").forEach(function (el) { el.removeAttribute("aria-invalid"); });
  }

  function validPhone(value) {
    var digits = String(value || "").replace(/\D/g, "");
    if (digits.indexOf("880") === 0) digits = "0" + digits.slice(3);
    if (digits.indexOf("88") === 0) digits = digits.slice(2);
    return /^01[3-9]\d{8}$/.test(digits);
  }

  function showErrors(errors) {
    clearInvalid();
    if (!errors.length) {
      errorBox.classList.remove("is-on");
      errorBox.innerHTML = "";
      return;
    }
    errors.forEach(function (item) {
      if (item.field) item.field.setAttribute("aria-invalid", "true");
    });
    errorBox.innerHTML =
      '<p class="font-bold">Please check ' + (errors.length === 1 ? "this field" : "these fields") + ":</p>" +
      '<ul class="mt-1 list-disc space-y-0.5 pl-4">' +
        errors.map(function (item) { return "<li>" + esc(item.message) + "</li>"; }).join("") +
      "</ul>";
    errorBox.classList.add("is-on");
    errorBox.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    var first = errors[0].field;
    if (first && first.focus) setTimeout(function () { first.focus({ preventScroll: true }); }, 260);
  }

  function validate(data) {
    var errors = [];
    if (data.name.length < 2) errors.push({ field: fields.name, message: "Add the patient's full name (at least 2 letters)." });
    var age = Number(data.age);
    if (!data.age || !isFinite(age) || age < 0 || age > 120) errors.push({ field: fields.age, message: "Enter an age between 0 and 120." });
    if (!data.gender) errors.push({ field: fields.gender, message: "Choose the patient's gender." });
    if (!validPhone(data.phone)) errors.push({ field: fields.phone, message: "Enter a valid Bangladeshi mobile number, for example 01712345678." });
    if (data.for === "other" && !data.relation) errors.push({ field: fields.relation, message: "Choose your relation to the patient." });

    if (Store.count() > 0) {
      if (!fields.date.value) {
        errors.push({ field: fields.date, message: "Choose a preferred date for the sample." });
      } else {
        var chosen = Store.parseISO(fields.date.value);
        var today = new Date(); today.setHours(0, 0, 0, 0);
        if (!chosen || chosen < today) errors.push({ field: fields.date, message: "Choose today or a future date." });
      }
      if (!fields.window.value) errors.push({ field: fields.window, message: "Choose a time window." });
      if (Store.collection()) {
        if (!data.address) errors.push({ field: fields.address, message: "Add the street address for home collection." });
        if (!data.district) errors.push({ field: fields.district, message: "Choose the district for home collection." });
      }
    }
    return errors;
  }

  /* ---------------- message ---------------- */
  function testsDateLabel() {
    var iso = fields.date.value;
    if (!iso) return "";
    var label = Store.formatDateLong(iso);
    var win = fields.window.value;
    if (win) {
      var parts = win.split("-");
      label += ", " + Store.timeRange(parts[0], parts[1]);
    }
    return label;
  }

  function buildMessage(ref, data) {
    var items = Store.entries();
    var lines = [];
    var age = data.age;
    lines.push("🩺 APPOINTMENT / TEST REQUEST — Ref: " + ref);
    lines.push("");
    lines.push("👤 Patient: " + data.name + " (Age " + age + ", " + data.gender + ")" + (data.for === "other" && data.relation ? " · Relation: " + data.relation : ""));
    lines.push("📞 Phone: " + data.phone);
    if (data.concern) lines.push("📝 Concern: " + data.concern);

    if (appt) {
      lines.push("👨‍⚕️ Doctor: " + appt.doctor.name + " (" + Store.departmentName(appt.doctor.departmentId) + ") [ID: " + appt.doctor.id + "]");
      var when = appt.date ? Store.formatDateLong(appt.date) + (appt.chamber ? ", " + Store.timeRange(appt.chamber.start, appt.chamber.end) : "") : "To be confirmed";
      lines.push("📅 Preferred: " + when + " · " + appt.typeLabel + " · Fee " + money(appt.fee));
    }

    if (items.length) {
      lines.push((appt ? "🕒 Sample collection: " : "📅 Sample collection: ") + testsDateLabel());
      lines.push("🧪 Tests & packages:");
      var cap = 10;
      items.slice(0, cap).forEach(function (item, i) {
        lines.push((i + 1) + ". " + item.name + " [" + (item.type === "package" ? "package" : "ID") + ": " + item.id + "] — " + money(item.price));
      });
      if (items.length > cap) lines.push("…and " + (items.length - cap) + " more items (see test bag)");

      var collection = Store.collection();
      if (collection) {
        var address = [data.address, data.area, data.district, data.postcode].filter(Boolean).join(", ");
        lines.push("🏠 Home collection: Yes (" + money(Store.fee()) + ") — Address: " + address);
      } else {
        lines.push("🏠 Home collection: No — at the clinic");
      }
      lines.push("Total (tests): " + money(Store.total()));
    }

    lines.push("Time: " + Store.nowLabel());
    lines.push("Please confirm my serial.");
    var text = lines.join("\n");
    if (text.length > 1800) text = text.slice(0, 1770) + "\n…";
    return text;
  }

  /* ---------------- history ---------------- */
  function loadHistory() {
    var list = read(KEYS.history, []);
    return Array.isArray(list) ? list.filter(function (x) { return x && x.ref; }) : [];
  }

  function saveHistory(entry) {
    var list = loadHistory();
    list.unshift(entry);
    write(KEYS.history, list.slice(0, 20));
  }

  function renderHistory() {
    var box = $("#history-list");
    if (!box) return;
    var list = loadHistory().slice(0, 3);
    if (!list.length) {
      box.innerHTML = '<p class="py-2 text-[10px] text-muted">No requests saved on this device yet.</p>';
      return;
    }
    box.innerHTML = list.map(function (item) {
      var date = item.at ? Store.formatDateLong(Store.toISODate(new Date(item.at))) : "";
      return '<div class="history-item">' +
        "<span><span class='font-bold'>" + esc(item.ref) + "</span><span class=\"ml-2 text-muted\">" + esc(item.patient || "Patient") + "</span></span>" +
        '<span class="whitespace-nowrap text-muted">' + esc(date) + "</span>" +
      "</div>";
    }).join("");
  }

  /* ---------------- success ---------------- */
  function showSuccess(ref, url) {
    successShown = true;
    lastRef = ref;
    lastWaUrl = url;
    var layout = $("#checkout-layout");
    var empty = $("#empty-state");
    var success = $("#success");
    if (layout) layout.classList.add("hidden");
    if (empty) empty.classList.add("hidden");
    if (success) success.classList.add("is-on");
    $("#success-ref").textContent = ref;
    $("#success-wa").setAttribute("href", url);
    renderHistory();
    if (window.lucide) lucide.createIcons();
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    setTimeout(function () {
      var link = $("#success-wa");
      if (link) link.focus({ preventScroll: true });
    }, 500);
  }

  /* ---------------- submit ---------------- */
  function handleSubmit(e) {
    e.preventDefault();
    if (submitted) return;
    var data = readForm();
    var errors = validate(data);
    if (errors.length) {
      showErrors(errors);
      return;
    }
    showErrors([]);

    var ref = Store.referenceId();
    var text = buildMessage(ref, data);
    var url = Store.waLink(text);

    if (fields.save.checked) {
      var profile = cleanProfile(data);
      if (profile) {
        write(KEYS.patient, profile);
        var key = (profile.phone + "|" + profile.name).toLowerCase();
        profiles = [profile].concat(profiles.filter(function (p) {
          return ((p.phone + "|" + p.name).toLowerCase() !== key);
        })).slice(0, 6);
        saveProfiles();
      }
    }

    saveHistory({
      ref: ref,
      at: new Date().toISOString(),
      patient: data.name,
      doctor: appt ? appt.doctor.name : "",
      items: Store.count(),
      total: Store.total(),
      fee: appt ? appt.fee : 0
    });

    submitted = true;
    sendBtn.disabled = true;
    sendBtn.innerHTML = '<span class="spinner"></span> Opening WhatsApp…';

    var win = null;
    try { win = window.open(url, "_blank"); } catch (err) {}
    if (win) win.opener = null;

    showSuccess(ref, url);
    sendBtn.disabled = false;
    sendBtn.innerHTML = '<i data-lucide="send"></i> Send request on WhatsApp';
    if (window.lucide) lucide.createIcons();

    if (!win) {
      Store.toast("Tap “Open WhatsApp again” to send your request.");
    } else {
      Store.toast("WhatsApp opened — press send there.");
    }
  }

  /* ---------------- events ---------------- */
  function bindEvents() {
    form.addEventListener("submit", handleSubmit);

    document.querySelectorAll("[data-for]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setFor(btn.getAttribute("data-for"));
        if (btn.getAttribute("data-for") === "other") {
          fields.relation.focus({ preventScroll: true });
        }
      });
    });

    form.addEventListener("input", function (e) {
      if (e.target.hasAttribute("aria-invalid")) e.target.removeAttribute("aria-invalid");
    });
    form.addEventListener("change", function (e) {
      if (e.target.hasAttribute("aria-invalid")) e.target.removeAttribute("aria-invalid");
    });

    $("#profile-list").addEventListener("click", function (e) {
      var del = e.target.closest("[data-drop-profile]");
      if (del) {
        e.preventDefault();
        var index = Number(del.getAttribute("data-drop-profile"));
        profiles = profiles.filter(function (_, i) { return i !== index; });
        saveProfiles();
        renderProfiles();
        Store.toast("Saved profile removed");
        return;
      }
      var card = e.target.closest("[data-profile]");
      if (card) {
        fillForm(profiles[Number(card.getAttribute("data-profile"))]);
        Store.toast("Patient details filled");
        fields.name.focus({ preventScroll: true });
      }
    });

    /* clear saved details, two-step */
    var clearBtn = $("#clear-saved");
    var armed = false;
    var armTimer = null;
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        if (!armed) {
          armed = true;
          clearBtn.textContent = "Tap again to clear";
          clearBtn.classList.add("text-red");
          armTimer = setTimeout(function () {
            armed = false;
            clearBtn.textContent = "Clear saved details";
            clearBtn.classList.remove("text-red");
          }, 3200);
          return;
        }
        clearTimeout(armTimer);
        armed = false;
        clearBtn.textContent = "Clear saved details";
        clearBtn.classList.remove("text-red");
        removeKey(KEYS.patient);
        removeKey(KEYS.profiles);
        profiles = [];
        renderProfiles();
        Store.toast("Saved patient details cleared");
      });
    }

    $("#copy-ref").addEventListener("click", function () {
      var text = lastRef;
      if (!text) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          Store.toast("Reference copied");
        }).catch(function () { Store.toast(text); });
      } else {
        Store.toast(text);
      }
    });

    $("#success-continue").addEventListener("click", function () {
      Store.clear();
    });

    window.addEventListener("beforeunload", function () { /* keeps drafts in the DOM only */ });
  }

  /* ---------------- boot ---------------- */
  function init() {
    /* districts */
    var district = $("#p-district");
    if (district) {
      district.insertAdjacentHTML("beforeend", DISTRICTS.map(function (d) { return '<option value="' + esc(d) + '">' + esc(d) + "</option>"; }).join(""));
    }

    /* date defaults */
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    var max = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 45);
    if (fields.date) {
      fields.date.min = Store.toISODate(today);
      fields.date.max = Store.toISODate(max);
      fields.date.value = Store.toISODate(tomorrow);
    }

    /* saved patient auto-fill */
    var saved = read(KEYS.patient, null);
    var filledSaved = false;
    if (saved && typeof saved === "object") {
      var clean = cleanProfile(saved);
      if (clean) {
        fillForm(clean);
        filledSaved = true;
      }
    }
    if (!filledSaved) setFor("myself");

    renderProfiles();
    refreshMode();
    bindEvents();

    Store.onChange(function () {
      if (successShown) return;
      refreshMode();
    });

    var hasAppt = !!appt;
    var hasTests = Store.count() > 0;
    if (hasAppt) {
      document.title = "Appointment with " + appt.doctor.name + " — Upasham";
    } else if (hasTests) {
      document.title = "Test request — Upasham Clinic & Diagnostics";
    }

    var meta = document.querySelector('meta[name="description"]');
    if (meta && (hasAppt || hasTests)) {
      meta.setAttribute("content", "Confirm patient details and send your request to Upasham Clinic on WhatsApp. The front desk confirms your serial manually.");
    }

    if (window.lucide) lucide.createIcons();
    if (Store.observe) Store.observe();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
