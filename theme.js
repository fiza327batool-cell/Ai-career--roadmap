// runs at the top of every page so dark pages do not flash white
var style = document.createElement("style");
style.textContent = "@view-transition { navigation: auto; } html.dark-mode { filter: invert(1) hue-rotate(180deg); background: white; } html.dark-mode img, html.dark-mode #cert { filter: invert(1) hue-rotate(180deg); }";
document.head.appendChild(style);

if (localStorage.getItem("theme") == "dark") {
  document.documentElement.classList.add("dark-mode");
}
