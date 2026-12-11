/* Affine estimator: pick a size, features and care, see a price range.
   Prices are ranges in USD. Change them here and the whole page updates. */
(function () {
  var SIZES = [
    { id: "small",  name: "Small",  note: "1–3 pages. A clean, solid home online.",       lo: 500,  hi: 800 },
    { id: "medium", name: "Medium", note: "4–7 pages. Services, about, gallery, contact.", lo: 1000, hi: 1500 },
    { id: "large",  name: "Large",  note: "8+ pages. Programs, locations, lots to say.",   lo: 1700, hi: 2300 }
  ];
  var ADDONS = [
    { id: "booking",  name: "Booking or appointments",      lo: 200, hi: 350 },
    { id: "payments", name: "Take payments or sell online", lo: 300, hi: 500 },
    { id: "events",   name: "Events and ticket sales",      lo: 400, hi: 650 },
    { id: "stories",  name: "Stories, blog or video",       lo: 250, hi: 450 },
    { id: "forms",    name: "Custom intake or quote forms", lo: 150, hi: 300 },
    { id: "move",     name: "Move from an old site",        lo: 150, hi: 300 },
    { id: "copy",     name: "We write the words for you",   lo: 200, hi: 400 },
    { id: "custom",   name: "A custom interactive feature", lo: 300, hi: 600 }
  ];
  var CARE = [
    { id: "none",         name: "I'll run it myself", per: 0 },
    { id: "starter",      name: "Starter",            per: 49 },
    { id: "professional", name: "Professional",       per: 79 },
    { id: "complete",     name: "Complete",           per: 99 }
  ];
  var CAP = 4000;
  var ENDPOINT = "https://formspree.io/f/xqppnnzb";

  var root = document.querySelector("[data-est]");
  if (!root) return;
  var st = { size: "small", addons: {}, care: "starter" }, touched = false;

  function money(n) { return "$" + n.toLocaleString("en-US"); }
  function r50(n) { return Math.round(n / 50) * 50; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function quote() {
    var s = SIZES.filter(function (x) { return x.id === st.size; })[0];
    var lo = s.lo, hi = s.hi, lines = [s.name + " site"];
    ADDONS.forEach(function (a) { if (st.addons[a.id]) { lo += a.lo; hi += a.hi; lines.push(a.name); } });
    lo = r50(lo); hi = r50(hi);
    var care = CARE.filter(function (c) { return c.id === st.care; })[0];
    var text, big = false;
    if (lo >= CAP) { text = money(CAP) + "+"; big = true; }
    else if (hi > CAP) { text = money(lo) + "–" + money(CAP) + "+"; big = true; }
    else text = money(lo) + "–" + money(hi);
    var careText = care.per ? care.name + " care, " + money(care.per) + "/mo after a free first month" : "No monthly fee. You run it.";
    return { text: text, big: big, lines: lines, care: care, careText: careText };
  }

  function draw() {
    root.querySelector("[data-size]").innerHTML = SIZES.map(function (s) {
      return '<button type="button" class="eopt eopt--size" data-s="' + s.id + '" aria-pressed="' + (st.size === s.id) + '"><b>' + s.name +
        '</b><small>' + s.note + '</small><span class="r">' + money(s.lo) + "–" + money(s.hi) + "</span></button>";
    }).join("");
    root.querySelector("[data-addons]").innerHTML = ADDONS.map(function (a) {
      return '<button type="button" class="eopt" data-a="' + a.id + '" aria-pressed="' + !!st.addons[a.id] + '"><span>' + a.name +
        '</span><span class="r">+' + money(a.lo) + "–" + money(a.hi) + "</span></button>";
    }).join("");
    root.querySelector("[data-care]").innerHTML = CARE.map(function (c) {
      return '<button type="button" class="eopt eopt--care" data-c="' + c.id + '" aria-pressed="' + (st.care === c.id) + '"><span>' + c.name +
        '</span><span class="r">' + (c.per ? money(c.per) + "/mo" : "$0") + "</span></button>";
    }).join("");
    var q = quote();
    root.querySelector("[data-range]").textContent = q.text;
    root.querySelector("[data-care-text]").textContent = q.careText;
    root.querySelector("[data-lines]").innerHTML = q.lines.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("");
    root.querySelector("[data-note]").textContent = q.big
      ? "Bigger builds get a quick call first, so the number is right."
      : "Your final price is set after your free preview. No surprises.";
    var summary = q.text + " · " + q.lines.join(", ") + " · " + q.careText;
    var hidden = document.getElementById("f-estimate");
    if (hidden && touched) hidden.value = summary;
    var sr = root.querySelector("[data-sum-range]"), sl = root.querySelector("[data-sum-lines]");
    if (sr) sr.textContent = q.text;
    if (sl) sl.textContent = q.lines.join(" · ") + " · " + (q.care.per ? q.care.name + " care, $" + q.care.per + "/mo" : "No monthly care");
  }

  root.addEventListener("click", function (e) {
    var t = e.target.closest("[data-s],[data-a],[data-c]");
    if (!t) return;
    if (t.dataset.s) st.size = t.dataset.s;
    if (t.dataset.c) st.care = t.dataset.c;
    if (t.dataset.a) st.addons[t.dataset.a] = !st.addons[t.dataset.a];
    touched = true;
    draw();
  });

  var mail = root.querySelector("[data-mail]");
  mail.addEventListener("submit", function (e) {
    e.preventDefault();
    var input = mail.querySelector("input[type=email]"), msg = mail.querySelector("[data-mail-msg]"), btn = mail.querySelector("button");
    var email = (input.value || "").trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg.textContent = "Add an email so we can send it."; msg.hidden = false; input.focus(); return; }
    var q = quote(), data = new FormData();
    data.set("email", email); data.set("_replyto", email);
    data.set("_subject", "Website estimate: " + q.text);
    data.set("estimate", q.text); data.set("site", q.lines.join(", ")); data.set("care", q.careText);
    btn.disabled = true; btn.textContent = "Sending…";
    fetch(ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } })
      .then(function (r) { if (!r.ok) throw 0; mail.innerHTML = '<p class="est-done">Sent. Kruz will follow up with your detailed estimate, usually the same day.</p>'; })
      .catch(function () { btn.disabled = false; btn.textContent = "Send"; msg.textContent = "That didn't send. Try again, or email affinewebstudios@gmail.com."; msg.hidden = false; });
  });

  // Views inside the estimate panel: estimate -> preview form -> done
  var out = root.querySelector(".est-out");
  function show(name) {
    out.querySelectorAll("[data-view]").forEach(function (v) { v.hidden = v.dataset.view !== name; });
    out.dataset.state = name;
    var r = out.getBoundingClientRect();
    if (r.top < 70 || r.top > window.innerHeight * 0.6) {
      out.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    }
  }
  root.querySelector("[data-preview]").addEventListener("click", function () {
    touched = true; draw(); show("preview");
    setTimeout(function () { var n = document.getElementById("pv-name"); if (n) n.focus({ preventScroll: true }); }, 350);
  });
  root.querySelector("[data-edit]").addEventListener("click", function () {
    show("estimate");
    var first = root.querySelector('[data-s][aria-pressed="true"]'); if (first) first.focus();
  });

  var pvForm = root.querySelector("[data-pv]");
  pvForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = function (id) { return (document.getElementById(id).value || "").trim(); };
    var err = root.querySelector("[data-pv-err]"), missing = [];
    if (!v("pv-name")) missing.push("your name");
    if (!v("pv-biz")) missing.push("your business name");
    if (!v("pv-contact")) missing.push("a phone or email");
    if (missing.length) {
      err.textContent = "Add " + missing.join(", ").replace(/, ([^,]*)$/, " and $1") + " so we can reach you.";
      err.hidden = false; return;
    }
    err.hidden = true;
    var q = quote(), btn = pvForm.querySelector('button[type="submit"]'), data = new FormData(pvForm);
    data.set("estimate", q.text); data.set("site_build", q.lines.join(", ")); data.set("care", q.careText);
    data.set("plan", q.care.id === "none" ? "I'll run it myself" : q.care.name);
    data.set("_subject", "Free preview: " + v("pv-biz") + " (" + q.text + ")");
    if (/@/.test(v("pv-contact"))) data.set("_replyto", v("pv-contact"));
    btn.disabled = true; btn.textContent = "Sending…";
    fetch(ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } })
      .then(function (r) {
        if (!r.ok) throw 0;
        root.querySelector("[data-done-text]").textContent = "Kruz will start on " + v("pv-biz") + "'s " + q.lines[0].toLowerCase() +
          " and reply within one business day. Your estimate: " + q.text + ".";
        root.querySelectorAll(".est-steps button").forEach(function (b) { b.disabled = true; });
        show("done");
        var h = root.querySelector(".est-done__h"); if (h) h.focus({ preventScroll: true });
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = "Send my answers";
        err.textContent = "That didn't send. Please try again, or email affinewebstudios@gmail.com."; err.hidden = false;
      });
  });

  draw();
})();
