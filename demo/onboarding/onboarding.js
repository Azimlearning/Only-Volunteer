/*
 * OnlyVolunteer hosted demo: first-run onboarding. Demo build only; the normal app never loads this file.
 *
 * Follows azimskill:onboarding (references/guide.md), ported from React to plain JS because Flutter web draws to a canvas:
 *   - a welcome carousel (4 slides) shown once per browser (id "visitor"), on the first visit to any page;
 *   - then a spotlight tour of the real Flutter nav controls, found through Flutter's semantics DOM:
 *     lib/app/app_shell.dart wraps each control in Semantics(identifier: 'tour-<name>') in the demo build and keeps
 *     semantics on, and the web engine writes that as the attribute flt-semantics-identifier="tour-<name>";
 *   - a fixed "Hosted demo" badge (data-tour="demo") with the what-is-real sentence, the source link and
 *     "Show the intro again" (window.replayIntro()).
 *
 * Inject in the demo build's index.html (paths relative to <base href>):
 *   <link rel="stylesheet" href="demo/onboarding/onboarding.css">     (optional: the script adds it if missing)
 *   <script src="demo/onboarding/onboarding.js" defer></script>
 *
 * Keep this file ASCII only: write anything else as a \u escape (a page served without a charset turns it into mojibake).
 */
(function () {
  "use strict";
  if (window.__onlyVolunteerOnboarding) return;
  window.__onlyVolunteerOnboarding = true;

  var APP = "OnlyVolunteer";
  var USER = "visitor";
  var REPO = "https://github.com/Azimlearning/Only-Volunteer";
  var EVENT = "Built for KitaHack 2026 by team DANG WANGI.";
  var INTRO_KEY = "onlyvolunteer.demo.intro.seen";
  var TOUR_KEY = "onlyvolunteer.demo.tour.seen";
  var SEMANTICS_WAIT_MS = 8000;
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ------------------------------------------------------------------ store (guide 3.1)
  var memory = {};
  function keyFor(base) { return base + "." + USER; }
  function seen(base) {
    var key = keyFor(base);
    if (memory[key]) return true;
    try { return window.localStorage.getItem(key) === "1"; } catch (e) { return false; }
  }
  function mark(base) {
    var key = keyFor(base);
    memory[key] = true;
    try { window.localStorage.setItem(key, "1"); } catch (e) { /* the memory mark covers this visit */ }
  }
  function clearMarks() {
    [INTRO_KEY, TOUR_KEY].forEach(function (base) {
      delete memory[keyFor(base)];
      try { window.localStorage.removeItem(keyFor(base)); } catch (e) { /* nothing stored */ }
    });
  }
  function stage() {
    if (!seen(INTRO_KEY)) return "intro";
    return seen(TOUR_KEY) ? "done" : "tour";
  }

  // ------------------------------------------------------------------ words (guide 3.6)
  var FEATURES = [
    { name: "Aid Finder", ai: true, text: "Aid near you, found and written up by AI." },
    { name: "Donation Drives", ai: false, text: "Live campaigns you can give to." },
    { name: "Opportunities", ai: false, text: "Volunteer roles and micro-donation requests." },
    { name: "Match Me", ai: true, text: "A short AI interview, then match scores." },
    { name: "AI Chatbot", ai: true, text: "Answers by calling the app's own tools." },
    { name: "AI News Alerts", ai: true, text: "Crisis news turned into alerts." },
    { name: "AI Analytics", ai: true, text: "Insights on your impact, in Profile." },
    { name: "Profile", ai: false, text: "Your points, activity and requests." }
  ];

  var SLIDES = [
    {
      title: "Help, where it is needed most",
      body: [
        "OnlyVolunteer connects volunteers, donors and people in need across Malaysia, during floods and other crises and in everyday life.",
        "One place to ask for help, give it, and find where your time counts most."
      ],
      picture: "connect"
    },
    {
      title: "Look around as a volunteer",
      body: [
        "You are signed in as Demo Visitor, in Kuala Lumpur. Find aid, browse drives and opportunities, get matched, and ask the chatbot.",
        "You come away knowing how OnlyVolunteer would work for you, without making an account."
      ],
      picture: "explore"
    },
    {
      title: "Everything you can try",
      grid: FEATURES,
      picture: "features"
    },
    {
      title: "What is real, and what is replayed",
      body: [
        "<b>Real:</b> the app, and the live listings, drives, aid resources and alerts it reads from Firestore.",
        "<b>Replayed:</b> AI answers, recorded from the real Gemini-backed Cloud Functions. Nothing you do is saved, and Demo Visitor is an invented account."
      ],
      event: EVENT,
      picture: "real"
    }
  ];

  var STOPS = [
    { target: "home", title: "Home", text: "Start here; the OnlyVolunteer logo always brings you back." },
    { target: "menu", title: "Every feature is in the menu", text: "On a phone, open the menu for Opportunities, Match Me, the AI Chatbot, Alerts and Profile with AI Analytics." },
    { target: "finder", title: "Aid Finder", text: "Food banks, clinics and shelters near you, found and written up by Gemini. Filter by category and urgency." },
    { target: "drives", title: "Donation Drives", text: "Live campaigns you can give to, read straight from Firestore." },
    { target: "opportunities", title: "Opportunities", text: "Volunteer listings, plus small micro-donation requests from people in need." },
    { target: "match", title: "Match Me", text: "Answer a short AI interview and get opportunities ranked by match score, with the reason." },
    { target: "chatbot", title: "AI Chatbot", text: "Ask in plain words; it calls the app's own tools to find aid, drives and alerts. Try a suggested question." },
    { target: "alerts", title: "AI News Alerts", text: "AI reads crisis news and turns it into alerts for the places affected." },
    { target: "profile", title: "Profile and AI Analytics", text: "Your points and activity; open Analytics in the Profile sidebar for AI insights on your impact." },
    { target: "demo", title: "About this demo", text: "What is real and what is replayed, the source code, and a way to show this intro again." }
  ];

  var WHAT_IS_REAL = "The app and its listings, drives, aid and alerts are live from Firestore. AI answers are replayed from recordings of the real Cloud Functions, and nothing you do is saved.";

  // ------------------------------------------------------------------ pictures: inline SVG, drawn with pathLength=1 (guide 3.4)
  var P = "#8100de", O = "#ff691c", A = "#ffab36";
  function d(path, color, delay, width) {
    return '<path pathLength="1" class="ob-draw" d="' + path + '" fill="none" stroke="' + color + '" stroke-width="' + (width || 4) +
      '" stroke-linecap="round" stroke-linejoin="round" style="animation-delay:' + (delay || 0) + 's"/>';
  }
  function pop(cx, cy, r, color, delay) {
    return '<circle class="ob-pop" cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + color + '" style="animation-delay:' + delay + 's"/>';
  }
  function person(cx, cy, color, delay) {
    return d("M" + (cx - 9) + " " + (cy + 12) + " a9 9 0 0 1 18 0", color, delay, 4) +
      '<circle class="ob-pop" cx="' + cx + '" cy="' + (cy - 3) + '" r="6" fill="' + color + '" style="animation-delay:' + (delay + 0.2) + 's"/>';
  }
  var PICTURES = {
    connect:
      person(30, 26, P, 0) + person(130, 26, P, 0.15) + person(80, 98, O, 0.3) +
      d("M42 36 L70 56", P, 0.5, 3) + d("M118 36 L90 56", P, 0.6, 3) + d("M80 86 L80 70", O, 0.7, 3) +
      '<path class="ob-pop" d="M80 70 C66 60 64 48 74 46 C78 45 80 48 80 50 C80 48 82 45 86 46 C96 48 94 60 80 70 Z" fill="' + O + '" style="animation-delay:1s"/>',
    explore:
      d("M14 18 h132 a8 8 0 0 1 8 8 v68 a8 8 0 0 1 -8 8 h-132 a8 8 0 0 1 -8 -8 v-68 a8 8 0 0 1 8 -8 z", P, 0, 3.5) +
      d("M6 34 H154", P, 0.5, 3) +
      pop(18, 26, 3, O, 0.7) + pop(28, 26, 3, A, 0.8) +
      d("M60 88 C60 74 46 66 46 56 a14 14 0 0 1 28 0 C74 66 60 74 60 88 Z", O, 0.8, 3.5) + pop(60, 56, 4.5, O, 1.4) +
      d("M92 54 H136 M92 66 H128 M92 78 H120", P, 1.0, 3.5) +
      d("M112 92 l7 7 l14 -16", O, 1.5, 4),
    features: (function () {
      var out = "";
      for (var k = 0; k < 8; k++) {
        var x = 10 + (k % 4) * 37, y = 22 + Math.floor(k / 4) * 44;
        out += d("M" + (x + 6) + " " + y + " h20 a6 6 0 0 1 6 6 v20 a6 6 0 0 1 -6 6 h-20 a6 6 0 0 1 -6 -6 v-20 a6 6 0 0 1 6 -6 z", k % 2 ? O : P, k * 0.12, 3.5);
        if (FEATURES[k].ai) out += pop(x + 16, y + 16, 5, A, 1 + k * 0.08);
      }
      return out;
    })(),
    real:
      d("M18 34 a26 9 0 0 0 52 0 a26 9 0 0 0 -52 0 v52 a26 9 0 0 0 52 0 v-52", P, 0, 3.5) +
      d("M18 52 a26 9 0 0 0 52 0 M18 70 a26 9 0 0 0 52 0", P, 0.6, 3) +
      d("M134 60 a22 22 0 1 1 -8 -17", O, 0.4, 4) + d("M128 32 l-2 12 l12 1", O, 1.0, 4) +
      '<path class="ob-pop" d="M110 51 L124 60 L110 69 Z" fill="' + O + '" style="animation-delay:1.2s"/>' +
      pop(44, 104, 4, P, 1.3) + pop(112, 104, 4, O, 1.4)
  };
  function svg(name) {
    return '<svg viewBox="0 0 160 120" role="presentation" focusable="false" aria-hidden="true">' + PICTURES[name] + "</svg>";
  }

  // ------------------------------------------------------------------ stylesheet
  var script = document.currentScript;
  function ensureCss(cb) {
    var existing = document.querySelector('link[href*="onboarding/onboarding.css"]');
    if (existing && existing.sheet) { cb(); return; }
    var link = existing;
    if (!link) {
      link = document.createElement("link");
      link.rel = "stylesheet";
      var src = (script && script.src) || "demo/onboarding/onboarding.js";
      link.href = src.replace(/onboarding\.js(\?.*)?$/, "onboarding.css");
      document.head.appendChild(link);
    }
    var called = false;
    function once() { if (!called) { called = true; cb(); } }
    link.addEventListener("load", once);
    link.addEventListener("error", once);
    setTimeout(once, 2500);
  }

  // ------------------------------------------------------------------ helpers
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function button(cls, text, onClick) {
    var b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }
  function focusables(container) {
    return Array.prototype.filter.call(container.querySelectorAll("button:not([disabled]),[href]"), function (n) {
      return n.offsetParent !== null || n === document.activeElement;
    });
  }
  // Tab and Shift+Tab loop inside the dialog, also when focus sits on the dialog itself.
  function trap(container, e) {
    if (e.key !== "Tab") return;
    var f = focusables(container);
    if (!f.length) { e.preventDefault(); return; }
    var first = f[0], last = f[f.length - 1], active = document.activeElement;
    var inside = container.contains(active) && active !== container;
    if (e.shiftKey && (!inside || active === first)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (!inside || active === last)) { e.preventDefault(); first.focus(); }
  }

  // ------------------------------------------------------------------ the page behind: inert while open (guide 3.2)
  var root = null, badgeEl = null, keyHandler = null, lastFocus = null;
  var inerted = [];
  function setInert(on, includeBadge) {
    setInert.off();
    if (!on) return;
    Array.prototype.forEach.call(document.body.children, function (n) {
      if (n === root || (n === badgeEl && !includeBadge)) return;
      if (/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(n.tagName)) return;
      inerted.push({ n: n, inert: n.inert, hidden: n.getAttribute("aria-hidden"), pe: n.style.pointerEvents });
      n.inert = true;
      n.setAttribute("aria-hidden", "true");
      n.style.pointerEvents = "none";
    });
  }
  setInert.off = function () {
    inerted.forEach(function (s) {
      s.n.inert = !!s.inert;
      if (s.hidden == null) s.n.removeAttribute("aria-hidden"); else s.n.setAttribute("aria-hidden", s.hidden);
      s.n.style.pointerEvents = s.pe;
    });
    inerted = [];
  };

  function openRoot(cls) {
    lastFocus = document.activeElement;
    root = el("div", "ob-root" + (cls ? " " + cls : ""));
    root.setAttribute("data-onboarding", cls ? "tour" : "intro");
    document.body.appendChild(root);
  }
  function listenKeys(handler) {
    keyHandler = function (e) {
      handler(e);
      // Flutter listens for keys on the window: while a dialog is open, the keys are ours.
      e.stopPropagation();
    };
    window.addEventListener("keydown", keyHandler, true);
  }
  var cleanups = [];
  function close() {
    if (keyHandler) window.removeEventListener("keydown", keyHandler, true);
    keyHandler = null;
    cleanups.splice(0).forEach(function (fn) { fn(); });
    if (root) root.remove();
    root = null;
    setInert(false);
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) { try { lastFocus.focus(); } catch (e) { /* ignore */ } }
  }

  // ------------------------------------------------------------------ intro (guide 3.3)
  function intro() {
    if (root) close();
    openRoot("");
    root.appendChild(el("div", "ob-back"));
    var card = el("div", "ob-card");
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.setAttribute("aria-label", "Welcome to " + APP);
    card.setAttribute("data-intro-card", "");
    card.tabIndex = -1;
    root.appendChild(card);
    setInert(true, true);

    var i = 0, dir = "next", n = SLIDES.length;
    function skipAll() { mark(INTRO_KEY); mark(TOUR_KEY); close(); }
    function takeTour() { mark(INTRO_KEY); close(); tour(); }
    function go(to) { dir = to > i ? "next" : "back"; i = to; render(); }

    function slideWords(idx, current) {
      var s = SLIDES[idx] || SLIDES[0];
      var box = el("div", current ? "ob-slide" : "ob-slide ob-ghost");
      if (!current) box.setAttribute("aria-hidden", "true");
      box.appendChild(el("div", "ob-step", "Step " + (idx + 1) + " of " + n));
      var h = el("h2", "ob-title", s.title);
      if (current) h.id = "ob-title";
      box.appendChild(h);
      var text = el("div", "ob-text");
      if (s.body) s.body.forEach(function (para) { var p = el("p"); p.innerHTML = para; text.appendChild(p); });
      if (s.grid) {
        var ul = el("ul", "ob-grid");
        s.grid.forEach(function (f, k) {
          var li = el("li", current ? "ob-rise" : "");
          li.style.animationDelay = (0.05 * k).toFixed(2) + "s";
          var b = el("b", "", f.name);
          if (f.ai) { var tag = el("span", "ob-ai", "AI"); tag.setAttribute("title", "Uses AI"); b.appendChild(tag); }
          li.appendChild(b);
          li.appendChild(document.createTextNode(f.text));
          ul.appendChild(li);
        });
        text.appendChild(ul);
      }
      if (s.event) text.appendChild(el("p", "ob-event", s.event));
      box.appendChild(text);
      return box;
    }

    function render() {
      var s = SLIDES[i] || SLIDES[0], lastSlide = i === n - 1;
      card.innerHTML = "";

      var panel = el("div", "ob-panel");
      panel.setAttribute("aria-hidden", "true");
      var brand = el("div", "ob-brand", APP);
      brand.appendChild(el("small", "", "Hosted demo"));
      panel.appendChild(brand);
      var picwrap = el("div", "ob-picwrap");
      var pic = el("div", "ob-pic ob-float");
      pic.innerHTML = svg(s.picture);
      picwrap.appendChild(pic);
      panel.appendChild(picwrap);

      var body = el("div", "ob-body");
      var prog = el("div", "ob-prog");
      var bars = el("span", "ob-bars");
      bars.setAttribute("aria-hidden", "true");
      for (var k = 0; k < n; k++) bars.appendChild(el("i", k <= i ? "on" : ""));
      prog.appendChild(bars);
      prog.appendChild(button("ob-skip", "Skip", skipAll));
      body.appendChild(prog);

      // Every slide's words are stacked in one grid cell, the others hidden, so the tallest slide sets the height
      // in whatever font and width the visitor has: the step label, title and buttons never move between slides.
      var words = el("div", "ob-words ob-in-" + dir);
      words.setAttribute("data-slide", String(i + 1));
      words.appendChild(slideWords(i, true));
      for (var j = 0; j < n; j++) if (j !== i) words.appendChild(slideWords(j, false));
      body.appendChild(words);

      var row = el("div", "ob-row");
      if (i > 0) row.appendChild(button("ob-btn", "Back", function () { go(i - 1); }));
      if (lastSlide) {
        row.appendChild(button("ob-btn", "Skip the tour", skipAll));
        row.appendChild(button("ob-btn pri", "Take the tour", takeTour));
      } else {
        row.appendChild(button("ob-btn pri", "Next", function () { go(i + 1); }));
      }
      body.appendChild(row);

      card.appendChild(panel);
      card.appendChild(body);
      card.setAttribute("aria-describedby", "ob-title");
      card.focus();
    }
    listenKeys(function (e) {
      if (e.key === "Escape") { e.preventDefault(); skipAll(); }
      else if (e.key === "ArrowRight" && i < n - 1) { e.preventDefault(); go(i + 1); }
      else if (e.key === "ArrowLeft" && i > 0) { e.preventDefault(); go(i - 1); }
      else trap(card, e);
    });
    render();
  }

  // ------------------------------------------------------------------ tour (guide 3.5)
  // The demo build's Flutter code (lib/core/tour_bridge.dart) reports where each nav control is; keep an invisible
  // data-tour anchor over it, which targets() finds like any other element.
  var anchors = {};
  window.obTourTarget = function (name, x, y, w, h) {
    var a = anchors[name];
    if (!(w > 0 && h > 0)) { if (a && a.parentNode) a.parentNode.removeChild(a); delete anchors[name]; return; }
    if (!a) {
      a = anchors[name] = document.createElement("div");
      a.className = "ob-anchor"; a.setAttribute("data-tour", name); a.setAttribute("aria-hidden", "true");
      document.body.appendChild(a);
    }
    a.style.cssText = "position:fixed;pointer-events:none;left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + "px";
  };
  // Flutter web drops a semantics node that carries only an identifier, so the nav controls are also found by
  // their visible label among Flutter's semantics buttons (lib/app/app_shell.dart draws these labels).
  var LABELS = { home: "Home", finder: "Aid Finder", drives: "Donation Drives", opportunities: "Opportunities",
    match: "Match Me", chatbot: "AI Chatbot", alerts: "Alerts", profile: "Profile", menu: "Menu" };
  function norm(t) { return (t || "").replace(/\s+/g, " ").trim().toLowerCase(); }
  function targets(name) {
    var found = [].slice.call(document.querySelectorAll('[flt-semantics-identifier="tour-' + name + '"],[data-tour="' + name + '"]'));
    var label = LABELS[name];
    if (label) {
      var buttons = document.querySelectorAll("flt-semantics[role=button], flt-semantics[flt-tappable]");
      for (var k = 0; k < buttons.length; k++) {
        var b = buttons[k];
        if (norm(b.getAttribute("aria-label")) === norm(label) || norm(b.textContent) === norm(label)) found.push(b);
      }
    }
    return found;
  }
  // The visible one: a box, and at least half of it inside the window (Flutter can lay a clipped
  // control out past the right edge on a narrow screen).
  function find(name) {
    var els = targets(name), vw = window.innerWidth, vh = window.innerHeight;
    for (var k = 0; k < els.length; k++) {
      var r = els[k].getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      var visW = Math.min(r.right, vw) - Math.max(r.left, 0);
      var visH = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (visW >= r.width * 0.5 && visH >= r.height * 0.5) return els[k];
    }
    return null;
  }
  function semanticsReady() { return !!(find("home") || find("finder") || find("menu")); }
  function waitFor(test, ms, cb) {
    var start = Date.now();
    (function poll() {
      if (test()) { cb(true); return; }
      if (Date.now() - start >= ms) { cb(false); return; }
      setTimeout(poll, 150);
    })();
  }

  var tourRun = 0, deferred = false;
  // Before sign-in (login or splash screen) there is no navigation to show yet: wait, without a time limit, until the
  // visitor enters the app, then start the tour there.
  function outsideApp() { var h = window.location.hash || ""; return h === "" || h === "#/" || /^#\/(login|splash)/.test(h); }
  var pendingToast = null;
  function dropToast() { if (pendingToast && pendingToast.parentNode) pendingToast.parentNode.removeChild(pendingToast); pendingToast = null; }
  function toast(text) {
    dropToast();
    var t = pendingToast = el("div", "ob-toast", text);
    t.setAttribute("role", "status");
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 5000);
  }
  function tour() {
    if (root) close();
    if (outsideApp() && !semanticsReady()) {
      if (!deferred) {
        deferred = true;
        toast("The tour starts as soon as you continue as demo visitor.");
        (function poll() {
          if (stage() !== "tour") { deferred = false; return; }
          if (!outsideApp() && semanticsReady()) { deferred = false; setTimeout(tour, 600); return; }
          setTimeout(poll, 400);
        })();
      }
      return;
    }
    dropToast();
    var run = ++tourRun;
    // Flutter needs a few seconds to boot and to build its semantics DOM: say so while waiting.
    openRoot("ob-tour");
    var spot = el("div", "ob-spot ob-none");
    var bubble = el("div", "ob-bubble");
    bubble.setAttribute("role", "dialog");
    bubble.setAttribute("aria-modal", "true");
    bubble.setAttribute("aria-label", "Tour of " + APP);
    bubble.setAttribute("data-tour-bubble", "");
    bubble.tabIndex = -1;
    var arrow = el("div", "ob-arrow");
    root.appendChild(spot);
    root.appendChild(bubble);
    setInert(true, false);

    function done() { mark(TOUR_KEY); setBadgeOpen(badgeWasOpen); close(); }
    var badgeWasOpen = badgeOpen;
    listenKeys(function (e) {
      if (e.key === "Escape") { e.preventDefault(); done(); }
      else trap(bubble, e);
    });

    bubble.appendChild(el("div", "ob-step", "Tour"));
    bubble.appendChild(el("h3", "", "Getting the app ready"));
    bubble.appendChild(el("p", "", "The app takes a few seconds to start; the tour begins as soon as it is on screen."));
    var waitRow = el("div", "ob-row");
    waitRow.appendChild(button("ob-skip", "Skip tour", done));
    bubble.appendChild(waitRow);
    centre();
    bubble.focus();

    function centre() {
      bubble.style.left = Math.max(16, (window.innerWidth - bubble.offsetWidth) / 2) + "px";
      bubble.style.top = Math.max(16, (window.innerHeight - bubble.offsetHeight) / 2) + "px";
    }

    waitFor(semanticsReady, SEMANTICS_WAIT_MS, function (ok) {
      if (run !== tourRun || !root) return;
      // Let Flutter finish laying out before measuring.
      setTimeout(function () { if (run === tourRun && root) begin(ok); }, ok ? 350 : 0);
    });

    function begin(semanticsOk) {
      var stops = STOPS.filter(function (s) {
        if (s.target === "demo") return true; // the badge is ours, always present
        return semanticsOk && !!find(s.target);
      });
      if (!stops.length) { done(); return; }
      root.setAttribute("data-stops", stops.map(function (s) { return s.target; }).join(","));
      var i = 0, lastBox = "";

      function place() {
        if (!root) return;
        var s = stops[i], t = find(s.target);
        if (!t) {
          spot.className = "ob-spot ob-none";
          if (arrow.parentNode) arrow.remove();
          centre();
          lastBox = "";
          return;
        }
        var r = t.getBoundingClientRect(), pad = 6;
        var box = [r.top, r.left, r.width, r.height].map(Math.round).join(",");
        var bw = bubble.offsetWidth, bh = bubble.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
        if (box === lastBox && bubble.dataset.size === bw + "x" + bh + "@" + vw + "x" + vh) return;
        lastBox = box;
        bubble.dataset.size = bw + "x" + bh + "@" + vw + "x" + vh;
        spot.className = "ob-spot";
        spot.style.top = r.top - pad + "px";
        spot.style.left = r.left - pad + "px";
        spot.style.width = r.width + pad * 2 + "px";
        spot.style.height = r.height + pad * 2 + "px";
        var gap = 18, top, left, side;
        if (r.left < 120 && r.width < vw / 3 && r.right + gap + bw < vw - 16 && r.height > 60) { left = r.right + gap; top = r.top; side = "left"; }
        else if (r.bottom + gap + bh < vh - 8) { top = r.bottom + gap; left = r.left + r.width / 2 - bw / 2; side = "top"; }
        else { top = r.top - gap - bh; left = r.left + r.width / 2 - bw / 2; side = "bottom"; }
        left = Math.max(16, Math.min(left, vw - bw - 16));
        top = Math.max(16, Math.min(top, vh - bh - 16));
        bubble.style.left = left + "px";
        bubble.style.top = top + "px";
        if (!arrow.parentNode) bubble.appendChild(arrow);
        arrow.style.left = arrow.style.top = arrow.style.right = arrow.style.bottom = "";
        if (side === "left") {
          arrow.style.left = "-7px";
          arrow.style.top = Math.max(12, Math.min(r.top + r.height / 2 - top - 7, bh - 26)) + "px";
        } else {
          arrow.style.left = Math.max(12, Math.min(r.left + r.width / 2 - left - 7, bw - 26)) + "px";
          if (side === "top") arrow.style.top = "-7px"; else arrow.style.bottom = "-7px";
        }
      }

      function render() {
        var s = stops[i], n = stops.length, last = i === n - 1;
        setBadgeOpen(s.target === "demo" ? true : badgeWasOpen);
        bubble.innerHTML = "";
        bubble.setAttribute("aria-label", s.title);
        bubble.setAttribute("data-stop", s.target);
        bubble.appendChild(el("div", "ob-step", (i + 1) + " of " + n));
        var h = el("h3", "", s.title);
        h.id = "ob-stop-title";
        bubble.appendChild(h);
        var p = el("p", "", s.text);
        p.id = "ob-stop-text";
        bubble.appendChild(p);
        bubble.setAttribute("aria-describedby", "ob-stop-text");
        var row = el("div", "ob-row");
        row.appendChild(button("ob-skip", "Skip tour", done));
        if (i > 0) row.appendChild(button("ob-btn", "Back", function () { i--; render(); }));
        var next = button("ob-btn pri", last ? "Done" : "Next", last ? done : function () { i++; render(); });
        row.appendChild(next);
        bubble.appendChild(row);
        lastBox = "";
        var t = find(s.target);
        t?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: reduce ? "auto" : "smooth" });
        place();
        setTimeout(place, 260);
        next.focus();
      }

      // Semantics nodes move with Flutter's layout, not only on window events: re-place on resize and scroll,
      // when the body changes size, and on a light poll while the tour is open.
      window.addEventListener("resize", place, true);
      window.addEventListener("scroll", place, true);
      var ro = window.ResizeObserver ? new ResizeObserver(place) : null;
      if (ro) ro.observe(document.body);
      var poll = setInterval(place, 250);
      cleanups.push(function () {
        window.removeEventListener("resize", place, true);
        window.removeEventListener("scroll", place, true);
        if (ro) ro.disconnect();
        clearInterval(poll);
      });
      render();
    }
  }

  // ------------------------------------------------------------------ demo badge (outside the inert area)
  var badgeOpen = false;
  var setBadgeOpen = function () {};
  function badge() {
    badgeEl = el("div", "ob-badge");
    badgeEl.setAttribute("data-tour", "demo");
    badgeEl.setAttribute("role", "region");
    badgeEl.setAttribute("aria-label", APP + " hosted demo");
    var pill = button("ob-pill", "Hosted demo", function () { setBadgeOpen(true); });
    pill.setAttribute("aria-expanded", "false");
    var info = el("div", "ob-info");
    info.id = "ob-info";
    pill.setAttribute("aria-controls", "ob-info");
    info.appendChild(el("b", "", APP + " \u00b7 hosted demo"));
    info.appendChild(el("div", "ob-ev", "KitaHack 2026, team DANG WANGI"));
    info.appendChild(el("p", "", WHAT_IS_REAL));
    var links = el("div", "ob-links");
    var a = el("a", "", "Source on GitHub");
    a.href = REPO;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    links.appendChild(a);
    links.appendChild(button("ob-link", "Show the intro again", function () { window.replayIntro(); }));
    info.appendChild(links);
    var x = button("ob-x", "\u00d7", function () { setBadgeOpen(false); pill.focus(); });
    x.setAttribute("aria-label", "Hide the demo note");
    info.appendChild(x);
    badgeEl.appendChild(pill);
    badgeEl.appendChild(info);
    setBadgeOpen = function (open) {
      badgeOpen = !!open;
      pill.hidden = badgeOpen;
      info.hidden = !badgeOpen;
      pill.setAttribute("aria-expanded", String(badgeOpen));
    };
    // Folded to a small pill so it never covers the app; the tour opens it at its last stop.
    setBadgeOpen(false);
    document.body.appendChild(badgeEl);
  }

  // ------------------------------------------------------------------ start
  window.replayIntro = function () {
    tourRun++;
    if (root) close();
    clearMarks();
    intro();
  };

  // The intro and tour open once the visitor is past sign-in ("Continue as demo visitor"), over the app itself,
  // not on the login or splash screen. Replaying from the badge opens it at once, wherever the visitor is.
  function start() {
    badge();
    if (stage() === "done") return;
    (function waitForApp() {
      if (outsideApp() || !semanticsReady()) { setTimeout(waitForApp, 400); return; }
      setTimeout(function () {
        if (root) return;
        var s = stage();
        if (s === "intro") intro();
        else if (s === "tour") tour();
      }, 700);
    })();
  }
  function ready() { ensureCss(start); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
