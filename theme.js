// runs at the top of every page so dark pages do not flash white
var style = document.createElement("style");
style.textContent = "@view-transition { navigation: auto; } html.dark-mode { filter: invert(1) hue-rotate(180deg); background: white; } html.dark-mode img, html.dark-mode #cert, html.dark-mode #locked > svg, html.dark-mode .trophy, html.dark-mode .btn { filter: invert(1) hue-rotate(180deg); }"
  // hide the footer links on every page
  + " footer nav { display: none !important; }"
  // back-to-top arrow
  + " #toTop { position: fixed; right: 24px; bottom: 24px; z-index: 1000; width: 48px; height: 48px; border: 0; border-radius: 50%; background: #4648d4; color: #fff; font-size: 24px; cursor: pointer; box-shadow: 0 6px 18px rgba(0,0,0,.25); }";
document.head.appendChild(style);

if (localStorage.getItem("theme") == "dark") {
  document.documentElement.classList.add("dark-mode");
}

// add the arrow once the page has loaded
document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("toTop")) return;
  var btn = document.createElement("button");
  btn.id = "toTop";
  btn.type = "button";
  btn.textContent = "↑";
  btn.setAttribute("aria-label", "Back to top");
  btn.onclick = function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  document.body.appendChild(btn);
});

// "Go back" button, bottom left of every page
document.addEventListener("DOMContentLoaded", function () {
  // skip pages that already have their own Go back button
  var exists = Array.from(document.querySelectorAll("a, button")).some(function (el) {
    return /go back/i.test(el.textContent);
  });
  if (exists) return;

  var back = document.createElement("button");
  back.type = "button";
  back.textContent = "← Go back";
  back.style.cssText = "position:fixed;left:20px;bottom:20px;z-index:1000;padding:12px 22px;border:0;border-radius:999px;background:#4648d4;color:#fff;font-weight:700;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.25)";
  back.onclick = function () {
    if (history.length > 1) history.back();
    else window.location.href = "index.html";
  };
  document.body.appendChild(back);
});