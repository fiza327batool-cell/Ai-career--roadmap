// dark theme: flip the page colours, then flip pictures back
var style = document.createElement("style");
style.textContent = "html.dark-mode { filter: invert(1) hue-rotate(180deg); background: white; } html.dark-mode img { filter: invert(1) hue-rotate(180deg); }";
document.head.appendChild(style);

if (localStorage.getItem("theme") == "dark") {
  document.documentElement.classList.add("dark-mode");
}