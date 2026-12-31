// runs at the top of every page so dark pages do not flash white
var style = document.createElement("style");
style.textContent = "@view-transition { navigation: auto; } html.dark-mode { filter: invert(1) hue-rotate(180deg); background: white; } html.dark-mode img, html.dark-mode #cert, html.dark-mode #locked > svg, html.dark-mode .trophy, html.dark-mode .btn { filter: invert(1) hue-rotate(180deg); }";
document.head.appendChild(style);

if (localStorage.getItem("theme") == "dark") {
  document.documentElement.classList.add("dark-mode");
}

// hide the footer links
style.textContent += " footer nav { display: none !important; } @media print { #toTop { display: none; } }";

document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("toTop")) return;

  // arrow that takes you back to the top
  var up = document.createElement("button");
  up.id = "toTop";
  up.textContent = "↑";
  up.title = "Back to top";
  up.style.cssText = "position:fixed;right:20px;bottom:20px;z-index:100;width:46px;height:46px;border-radius:50%;background:#4648d4;color:white;font-size:22px;border:0;cursor:pointer;";
  up.onclick = function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  document.body.appendChild(up);

  // explore page: picking a job goes straight to step 2
  var grid = document.getElementById("grid");
  var select = document.getElementById("roleSelect");
  if (grid && document.getElementById("continueBtn")) {
    grid.addEventListener("click", function (e) {
      if (e.target != grid) window.location.href = "skills.html";
    });
    select.addEventListener("change", function () {
      if (select.value) window.location.href = "skills.html";
    });
  }

  // analysis page: put the two buttons above the related roles
  var roadmapBtn = document.getElementById("roadmapBtn");
  var related = document.getElementById("related");
  if (roadmapBtn && related) {
    related.parentElement.before(roadmapBtn.parentElement);
  }
});

// header fixes and the welcome box for visitors who are not logged in
style.textContent += " header span.tracking-tight { white-space: nowrap; } @media (max-width: 640px) { header span.tracking-tight { font-size: 15px; } header span.uppercase { display: none; } }";

document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("welcomeBox")) return;

  // swap the broken logo picture for an icon
  document.querySelectorAll('img[alt="AI Career Roadmap Logo"]').forEach(function (img) {
    var logo = document.createElement("span");
    logo.textContent = "🧭";
    logo.style.fontSize = "24px";
    img.replaceWith(logo);
  });

  // swap the placeholder photo for a plain person icon
  var photo = document.querySelector('header img[alt="Profile"]');
  if (photo) {
    var holder = document.createElement("span");
    holder.className = "w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-primary";
    holder.innerHTML = '<span class="material-symbols-outlined">person</span>';
    photo.replaceWith(holder);
  }

  var person = null;
  document.querySelectorAll("header .material-symbols-outlined").forEach(function (icon) {
    if (icon.textContent.trim() == "person") person = icon.parentElement;
  });
  if (!person) return;

  var box = document.createElement("div");
  box.id = "welcomeBox";
  box.style.cssText = "display:none;position:fixed;top:70px;right:12px;width:270px;z-index:200;background:white;color:#131b2e;border:1px solid #e2e7ff;border-radius:18px;padding:20px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,0.2);";
  box.innerHTML = '<h3 style="font-size:20px;font-weight:800;text-align:left">Welcome!</h3>' +
    '<p style="text-align:left;margin:6px 0 16px">Login to access your personalized AI career roadmap.</p>' +
    '<a href="login.html" style="display:block;background:#4648d4;color:white;padding:12px;border-radius:99px;font-weight:700">Login to Your Account</a>' +
    '<p style="margin-top:14px">New here? <a href="signup.html" style="color:#4648d4;font-weight:700">Create Account</a></p>';
  document.body.appendChild(box);

  person.style.cursor = "pointer";
  person.onclick = function (e) {
    e.stopPropagation();
    box.style.display = box.style.display == "none" ? "block" : "none";
  };
  box.onclick = function (e) { e.stopPropagation(); };
  document.addEventListener("click", function () { box.style.display = "none"; });

  // Get Started opens the same box for someone who is not logged in
  document.querySelectorAll("header a").forEach(function (link) {
    if (link.textContent.indexOf("Get Started") == -1) return;
    link.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      box.style.display = "block";
    };
  });
});
