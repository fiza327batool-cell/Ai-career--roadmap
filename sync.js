var keys = ["userSkills", "selectedRole", "acr_role", "acr_analysis", "acr_progress", "profilePic", "certificates", "customRoles", "watched"];
var lastSaved = "";
var saveNow = function () { return Promise.resolve(); };

function getLocal() {
  var data = {};
  keys.forEach(function (k) {
    var value = localStorage.getItem(k);
    if (value !== null) data[k] = value;
  });
  return data;
}

function clearLocal() {
  keys.forEach(function (k) {
    localStorage.removeItem(k);
  });
}

firebase.auth().onAuthStateChanged(function (user) {
  if (!user) return;

  var doc = firebase.firestore().collection("users").doc(user.uid);

  function save() {
    var data = getLocal();
    var text = JSON.stringify(data);
    if (text == lastSaved) return Promise.resolve();
    return doc.set(data).then(function () {
      lastSaved = text;
    }).catch(function (error) {
      console.log("Save failed: " + error.message);
    });
  }

  function start() {
    save();
    setInterval(save, 2000);
    saveNow = save;
  }

  // data left by a different account should not be copied to this one
  var owner = localStorage.getItem("dataOwner");
  if (owner && owner != user.uid) clearLocal();
  localStorage.setItem("dataOwner", user.uid);

  if (sessionStorage.getItem("loaded") == user.uid) {
    start();
    return;
  }

  doc.get().then(function (snap) {
    sessionStorage.setItem("loaded", user.uid);
    if (snap.exists) {
      clearLocal();
      var data = snap.data();
      for (var k in data) localStorage.setItem(k, data[k]);
      location.reload();
    } else {
      start();
    }
  }).catch(function (error) {
    alert("Could not load your data: " + error.message);
  });
});

function logOut() {
  saveNow().then(function () {
    return firebase.auth().signOut();
  }).then(function () {
    clearLocal();
    sessionStorage.removeItem("loaded");
    window.location.href = "index.html";
  });
}

function makeBubble(user, size) {
  var bubble = document.createElement("div");
  bubble.style.cssText = "width:" + size + "px;height:" + size + "px;flex-shrink:0;border-radius:50%;background:#4648d4;color:white;font-weight:700;display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:pointer;";
  var photo = localStorage.getItem("profilePic");
  if (photo) {
    var img = document.createElement("img");
    img.src = photo;
    img.style.cssText = "width:100%;height:100%;object-fit:cover;";
    bubble.appendChild(img);
  } else {
    bubble.textContent = (user.displayName || user.email).charAt(0).toUpperCase();
  }
  return bubble;
}

function addItem(panel, text, action) {
  var item = document.createElement("button");
  item.textContent = text;
  item.style.cssText = "display:block;width:100%;text-align:left;padding:12px 4px;font-weight:600;";
  item.onclick = action;
  panel.appendChild(item);
  return item;
}

firebase.auth().onAuthStateChanged(function (user) {
  if (!user || document.getElementById("sidePanel")) return;

  var panel = document.createElement("div");
  panel.id = "sidePanel";
  panel.style.cssText = "display:none;position:fixed;top:70px;right:12px;width:290px;max-height:80vh;overflow-y:auto;z-index:200;background:white;color:#131b2e;border:1px solid #e2e7ff;border-radius:18px;padding:20px;box-shadow:0 12px 40px rgba(0,0,0,0.2);";

  var top = document.createElement("div");
  top.style.cssText = "display:flex;gap:12px;align-items:center;border-bottom:1px solid #e2e7ff;padding-bottom:14px;margin-bottom:6px;";
  var info = document.createElement("div");
  info.style.cssText = "min-width:0;word-break:break-all;";
  var name = document.createElement("b");
  name.textContent = user.displayName || "No name yet";
  var email = document.createElement("div");
  email.textContent = user.email;
  email.style.fontSize = "13px";
  info.append(name, email);
  top.append(makeBubble(user, 48), info);
  panel.appendChild(top);

  addItem(panel, "View your profile", function () { location.href = "profile.html"; });
  addItem(panel, "My roadmap", function () { location.href = "roadmap.html"; });
  addItem(panel, "My progress", function () { location.href = "progress.html"; });
  addItem(panel, "My certificates", function () { location.href = "profile.html#certCard"; });
  var theme = addItem(panel, "", function () {
    var dark = document.documentElement.classList.toggle("dark-mode");
    localStorage.setItem("theme", dark ? "dark" : "light");
    label();
  });
  function label() {
    theme.textContent = localStorage.getItem("theme") == "dark" ? "Light theme" : "Dark theme";
  }
  label();
  addItem(panel, "Sign out", logOut);
  document.body.appendChild(panel);

  var bubble = makeBubble(user, 36);
  bubble.onclick = function (e) {
    e.stopPropagation();
    panel.style.display = panel.style.display == "none" ? "block" : "none";
  };
  panel.onclick = function (e) { e.stopPropagation(); };
  document.addEventListener("click", function () { panel.style.display = "none"; });

  var old = document.querySelector('header img[alt="Profile"]');
  document.querySelectorAll("header .material-symbols-outlined").forEach(function (icon) {
    if (icon.textContent.trim() == "person") old = icon.parentElement;
  });
  if (old) {
    old.replaceWith(bubble);
  } else {
    bubble.style.position = "fixed";
    bubble.style.top = "18px";
    bubble.style.right = "20px";
    bubble.style.zIndex = "150";
    document.body.appendChild(bubble);
  }
});

// dark theme colours
var darkStyle = document.createElement("style");
darkStyle.textContent = "html.dark-mode { filter: invert(1) hue-rotate(180deg); background: white; } html.dark-mode img { filter: invert(1) hue-rotate(180deg); }";
document.head.appendChild(darkStyle);
if (localStorage.getItem("theme") == "dark") {
  document.documentElement.classList.add("dark-mode");
}

// hide Get Started once someone is logged in
firebase.auth().onAuthStateChanged(function (user) {
  if (!user) return;
  document.querySelectorAll("header a").forEach(function (link) {
    if (link.textContent.indexOf("Get Started") != -1) link.style.display = "none";
  });
});