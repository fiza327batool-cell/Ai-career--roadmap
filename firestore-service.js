// firestore-service.js (Matches team's Firebase compat setup)
const db = firebase.firestore();

// User ka koi bhi data (skills, role, analysis, progress) + profile info Firestore mein save karein
async function syncToCloud(key, value) {
  const user = firebase.auth().currentUser;
  if (!user) return; // Agar logged in nahi hai toh sirf localStorage chalega

  try {
    const payload = {
      email: user.email || "",
      name: user.displayName || (user.email ? user.email.split("@")[0] : "User"),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    if (key) payload[key] = value;

    await db.collection("users").doc(user.uid).set(payload, { merge: true });
  } catch (err) {
    console.error("Firestore save error:", err);
  }
}

// Login hone par Firestore se user ka saved data localStorage mein load karein
async function loadFromCloud(user) {
  if (!user) return null;

  try {
    const snap = await db.collection("users").doc(user.uid).get();
    if (snap.exists) {
      const data = snap.data();
      Object.keys(data).forEach(function (k) {
        if (k !== "updatedAt" && k !== "email" && k !== "name") {
          localStorage.setItem(k, JSON.stringify(data[k]));
        }
      });
      return data;
    } else {
      // Naye user ka email aur name pehli dafa save kar dein
      await syncToCloud(null, null);
    }
  } catch (err) {
    console.error("Firestore load error:", err);
  }
  return null;
}

// Auth state change par automatically cloud data load karein aur profile sync rakhein
firebase.auth().onAuthStateChanged(async function (user) {
  if (user) {
    await loadFromCloud(user);
    // Ensure email & name always appear in Firestore document
    await db.collection("users").doc(user.uid).set(
      {
        email: user.email || "",
        name: user.displayName || (user.email ? user.email.split("@")[0] : "User"),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      },
      { merge: true }
    );
  }
});

// Global hooks for state.js & HTML pages
window.syncToCloud = syncToCloud;
window.loadFromCloud = loadFromCloud;