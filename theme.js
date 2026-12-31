// runs at the top of every page so dark pages do not flash white
var style = document.createElement("style");
style.textContent = "@view-transition { navigation: auto; } html.dark-mode { filter: invert(1) hue-rotate(180deg); background: white; } html.dark-mode img, html.dark-mode #cert, html.dark-mode #locked > svg, html.dark-mode .trophy, html.dark-mode .btn { filter: invert(1) hue-rotate(180deg); }"
  // hide the footer links on every page
  + " footer nav { display: none !important; }"
  // back-to-top arrow
  + " #toTop { position: fixed; right: 24px; bottom: 12px; z-index: 1000; width: 48px; height: 48px; border: 0; border-radius: 50%; background: #4648d4; color: #fff; font-size: 24px; cursor: pointer; box-shadow: 0 6px 18px rgba(0,0,0,.25); }"
  // bottom strip holding the back button, so it never covers the page
  + " body.has-bar { padding-bottom: 72px !important; }"
  + " #backBar { position: fixed; left: 0; right: 0; bottom: 0; height: 72px; display: flex; align-items: center; padding: 0 20px; background: #faf8ff; border-top: 1px solid #e9e8f2; z-index: 999; }"
  + " #backBar button { padding: 12px 28px; border: 1px solid #e2e1ef; border-radius: 999px; background: #fff; color: #131b2e; font-weight: 700; cursor: pointer; box-shadow: 0 6px 18px rgba(48,48,110,.1); }";
document.head.appendChild(style);

if (localStorage.getItem("theme") == "dark") {
  document.documentElement.classList.add("dark-mode");
}

document.addEventListener("DOMContentLoaded", function () {
  // back-to-top arrow
  if (!document.getElementById("toTop")) {
    var top = document.createElement("button");
    top.id = "toTop";
    top.type = "button";
    top.textContent = "↑";
    top.setAttribute("aria-label", "Back to top");
    top.onclick = function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    document.body.appendChild(top);
  }

  if (document.getElementById("backBar")) return;

  // hide the old Back / Go back buttons written inside pages
  document.querySelectorAll("a, button").forEach(function (el) {
    var text = el.textContent.replace(/[←\s]+/g, " ").trim().toLowerCase();
    if (text === "back" || text === "go back") {
      el.style.setProperty("display", "none", "important");
    }
  });

  // no back button on the home screen
  var page = location.pathname.split("/").pop();
  if (page === "" || page === "index.html") return;

  var bar = document.createElement("div");
  bar.id = "backBar";
  var back = document.createElement("button");
  back.type = "button";
  back.textContent = "← Back";
  back.onclick = function () {
    if (history.length > 1) history.back();
    else window.location.href = "index.html";
  };
  bar.appendChild(back);
  document.body.appendChild(bar);
  document.body.classList.add("has-bar");
  style.textContent += " #backBar button { background: linear-gradient(105deg,#0058be,#4648d4 55%,#6b38d4) !important; color: #fff !important; border: 0 !important; }";
});
// Button theme + profile menu
(function () {
  if (window.__uiAdded) return;
  window.__uiAdded = true;

  function start() {
    var style = document.createElement("style");
    style.textContent =
      "html body .ui-btn{display:inline-flex!important;align-items:center;gap:6px;font-size:13px!important;font-weight:600!important;padding:8px 16px!important;border-radius:99px!important;border:1px solid #b9b9f0!important;background:#f2f3ff!important;background-image:none!important;color:#4648d4!important;box-shadow:none!important;text-decoration:none!important;cursor:pointer}" +
      "html body .ui-btn *{color:#4648d4!important}" +
      "html body .ui-btn:hover{background:#e1e0ff!important}" +
      "#uiMenu{position:fixed;top:72px;right:16px;z-index:999;min-width:200px;background:#f2f0ff;border:1px solid #d6d4f0;border-radius:16px;box-shadow:0 12px 30px rgba(19,27,46,.18);padding:8px}" +
      "#uiMenu a{display:block;padding:12px 16px;color:#2d2f6b;font-weight:600;text-decoration:none;border-radius:10px}" +
      "#uiMenu a:hover{background:#e1e0ff}";
    document.head.appendChild(style);

    function theme() {
      document.querySelectorAll("a,button").forEach(function (b) {
        if (!/Search tutorials|Find a roadmap|Watch on YouTube|Search on Google|Show AI (steps|roadmap)/i.test(b.textContent)) return;
        if (!b.classList.contains("ui-btn")) b.classList.add("ui-btn");
        var walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), node;
        while ((node = walker.nextNode())) {
          var clean = node.nodeValue.replace(/[\u2728\u25B6]\uFE0F?\s*|\uD83D\uDD0D\s*/g, "");
          if (clean !== node.nodeValue) node.nodeValue = clean;
        }
      });
    }
    new MutationObserver(theme).observe(document.body, { childList: true, subtree: true, characterData: true });
    theme();

    // profile icon opens the menu
    document.querySelectorAll("header .material-symbols-outlined, nav .material-symbols-outlined").forEach(function (icon) {
      if (icon.textContent.trim() === "person") {
        icon.parentElement.setAttribute("data-profile", "");
        icon.parentElement.style.cursor = "pointer";
      }
    });
    document.addEventListener("click", function (e) {
      var open = document.getElementById("uiMenu");
      if (open) open.remove();
      if (open || !e.target.closest("[data-profile]")) return;
      e.preventDefault();
      var menu = document.createElement("div");
      menu.id = "uiMenu";
      [["Home", "index.html"], ["Explore Careers", "explore.html"], ["How It Works", "how-it-works.html"], ["Login", "login.html"], ["Sign up", "signup.html"]].forEach(function (item) {
        var a = document.createElement("a");
        a.textContent = item[0];
        a.href = item[1];
        menu.appendChild(a);
      });
      document.body.appendChild(menu);
    }, true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();