// runs at the top of every page so dark pages do not flash white
var style = document.createElement("style");
style.textContent = "@view-transition { navigation: auto; } html.dark-mode { filter: invert(1) hue-rotate(180deg); background: white; } html.dark-mode img, html.dark-mode #cert, html.dark-mode #locked > svg, html.dark-mode .trophy, html.dark-mode .btn { filter: invert(1) hue-rotate(180deg); }";
document.head.appendChild(style);

if (localStorage.getItem("theme") == "dark") {
  document.documentElement.classList.add("dark-mode");
}
