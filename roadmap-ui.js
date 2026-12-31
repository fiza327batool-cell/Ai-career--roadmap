// Turns the AI's numbered steps into a visual roadmap. Load it AFTER ai.js.
(function () {
  var style = document.createElement("style");
  style.textContent = [
    ".rm-map{margin-top:16px;white-space:normal;text-align:left}",
    ".rm-step{position:relative;padding:0 0 18px 52px}",
    ".rm-step:before{content:'';position:absolute;left:17px;top:36px;bottom:0;width:3px;background:linear-gradient(#4648d4,#8455ef)}",
    ".rm-num{position:absolute;left:0;top:0;width:37px;height:37px;border-radius:50%;background:linear-gradient(135deg,#0058be,#6b38d4);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700}",
    ".rm-card{border:1px solid rgba(120,120,230,.35);border-radius:16px;padding:12px 16px;background:rgba(99,102,241,.07)}",
    ".rm-title{font-weight:700;margin-bottom:4px}",
    ".rm-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}",
    ".rm-btn{display:inline-flex!important;align-items:center;gap:4px;font-size:13px!important;font-weight:600!important;padding:7px 14px!important;border-radius:99px!important;border:1px solid #b9b9f0!important;background:#f2f3ff!important;color:#4648d4!important;box-shadow:none!important;text-decoration:none!important;cursor:pointer}",
    ".rm-btn *{color:#4648d4!important}",
    ".rm-btn:hover{background:#e1e0ff!important}",
    ".rm-goal{margin-left:52px;font-weight:700}"
  ].join("");
  document.head.appendChild(style);

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function links(list) {
    var box = el("div", "rm-links");
    list.forEach(function (item) {
      var a = el("a", "rm-btn", item[0]);
      a.href = item[1] + encodeURIComponent(item[2]);
      a.target = "_blank";
      a.rel = "noopener";
      box.appendChild(a);
    });
    return box;
  }

  function read(e) { return (e.innerText || e.textContent || ""); }

  function hasSteps(e) {
    var t = read(e);
    return /(^|\n)\s*(\*\*)?1[.)]\s/.test(t) && /\n\s*(\*\*)?2[.)]\s/.test(t);
  }

  function findSkill(box) {
    var start = read(box).trim().slice(0, 30);
    for (var p = box.parentElement; p && p !== document.body; p = p.parentElement) {
      var t = read(p);
      var before = t.slice(0, t.indexOf(start));
      var m = before.match(/Learn\s+(.+?)\s*(\n|·|CRITICAL|IMPORTANT|NICE TO HAVE|$)/i);
      if (m) return m[1];
    }
    return "";
  }

  function build(box) {
    var skill = findSkill(box);
    var parts = read(box).split(/\n\s*(?=(?:\*\*)?\d+[.)]\s)/);
    if (!/^\s*(\*\*)?1[.)]/.test(parts[0])) parts.shift(); // drop the intro sentence
    var map = el("div", "rm-map");

    parts.slice(0, 3).forEach(function (part, i) {
      var text = part.replace(/\*\*/g, "").replace(/^\s*\d+[.)]\s*/, "").split(/\n\s*\n/)[0].trim();
      var cut = text.search(/:|\n| - /);
      var title = cut > 0 ? text.slice(0, cut) : text;
      var body = cut > 0 ? text.slice(cut + 1).replace(/^[\s\-]+/, "") : "";
      var topic = (skill + " " + title).trim();

      var step = el("div", "rm-step");
      step.appendChild(el("div", "rm-num", String(i + 1)));
      var card = el("div", "rm-card");
      card.appendChild(el("div", "rm-title", title));
      if (body) card.appendChild(el("div", "", body));
      card.appendChild(links([
        ["Search tutorials", "https://www.youtube.com/results?search_query=", topic + " tutorial"],
        ["Search on Google", "https://www.google.com/search?q=", topic + " tutorial"]
      ]));
      step.appendChild(card);
      map.appendChild(step);
    });

    box.textContent = "";
    box.appendChild(map);
  }

  function usable(e) {
    return !/^(SCRIPT|STYLE|BUTTON)$/.test(e.tagName) && !e.closest(".rm-map") &&
      !e.querySelector(".rm-map,button,input,select,script") && hasSteps(e);
  }

  function scan() {
    document.querySelectorAll("button").forEach(function (b) {
      if (b.textContent.indexOf("Show AI steps") > -1) b.textContent = b.textContent.replace("Show AI steps", "Show AI roadmap");
    });
    document.querySelectorAll("a,button").forEach(function (b) {
      if (/Search tutorials|Find a roadmap|Show AI (steps|roadmap)/i.test(b.textContent)) b.classList.add("rm-btn");
    });
    // force the light button style, even over dark page styles
    document.querySelectorAll("a,button").forEach(function (b) {
      if (!/Search tutorials|Find a roadmap|Search on Google|Show AI roadmap/i.test(b.textContent) || b.dataset.themed) return;
      b.dataset.themed = "1";
      [["background", "#f2f3ff"], ["color", "#4648d4"], ["border", "1px solid #b9b9f0"], ["border-radius", "99px"], ["box-shadow", "none"]].forEach(function (p) {
        b.style.setProperty(p[0], p[1], "important");
      });
      b.querySelectorAll("*").forEach(function (c) { c.style.setProperty("color", "#4648d4", "important"); });
    });
    // hide a repeated "Show AI roadmap" button in the same skill card
    var seen = [];
    document.querySelectorAll("button").forEach(function (b) {
      if (b.textContent.indexOf("Show AI roadmap") < 0) return;
      var card = b.parentElement;
      while (card.parentElement && !/Learn\s/.test(card.textContent)) card = card.parentElement;
      if (seen.indexOf(card) > -1) b.style.setProperty("display", "none", "important");
      else seen.push(card);
    });
    var found = Array.prototype.filter.call(document.body.querySelectorAll("div,p,section,pre,span"), usable);
    found.filter(function (e) {
      return !found.some(function (o) { return o !== e && e.contains(o); });
    }).forEach(build);
  }

  // No analysis yet: show a message instead of the demo roadmap
  if (!localStorage.getItem("acr_analysis")) {
    var main = document.querySelector("main") || document.body;
    Array.prototype.forEach.call(main.children, function (c) {
      if (!/^(HEADER|NAV|FOOTER|SCRIPT)$/.test(c.tagName)) c.style.setProperty("display", "none", "important");
    });
    var empty = el("div");
    empty.style.cssText = "max-width:520px;margin:80px auto;padding:32px;text-align:center;border:1px solid #c7c4d7;border-radius:24px;background:#f2f3ff;color:#131b2e";
    empty.appendChild(el("h2", "", "No roadmap yet"));
    empty.appendChild(el("p", "", "Run your skill analysis first, then your roadmap will appear here."));
    var go = el("a", "rm-btn", "Run your analysis →");
    go.href = "analysis.html";
    empty.appendChild(go);
    main.appendChild(empty);
    return;
  }

  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true, characterData: true });
  scan();
})();
