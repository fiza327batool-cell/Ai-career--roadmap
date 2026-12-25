var keys = ["userSkills", "selectedRole", "acr_role", "acr_analysis", "acr_progress"];
var lastSaved = "";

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
    addLogout(save);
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

function addLogout(save) {
  var button = document.createElement("button");
  button.textContent = "Log out";
  button.style.cssText = "position:fixed;right:20px;bottom:20px;z-index:100;background:#4648d4;color:white;padding:12px 24px;border-radius:99px;font-weight:600;";
  button.onclick = function () {
    save().then(function () {
      return firebase.auth().signOut();
    }).then(function () {
      clearLocal();
      sessionStorage.removeItem("loaded");
      window.location.href = "index.html";
    });
  };
  document.body.appendChild(button);
}