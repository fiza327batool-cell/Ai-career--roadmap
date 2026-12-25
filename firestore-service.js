// firestore-service.js (Matches team's Firebase compat setup)
const db = firebase.firestore();

// User ka koi bhi data (skills, targetCareer, roadmap, progress) Firestore mein save karein
async function syncToCloud(key, value) {
  const user = firebase.auth().currentUser;
  if (!user) return; // Agar logged in nahi hai toh sirf localStorage chalega

  try {
    await db.collection("users").doc(user.uid).set(
      {
        [key]: value,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      },
      { merge: true }
    );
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
        if (k !== "updatedAt") {
          localStorage.setItem(k, JSON.stringify(data[k]));
        }
      });
      return data;
    }
  } catch (err) {
    console.error("Firestore load error:", err);
  }
  return null;
}

// Auth state change par automatically cloud data load karein
firebase.auth().onAuthStateChanged(function (user) {
  if (user) {
    loadFromCloud(user);
  }
});

// state.js ke liye global hook
window.syncToCloud = syncToCloud;
window.loadFromCloud = loadFromCloud;