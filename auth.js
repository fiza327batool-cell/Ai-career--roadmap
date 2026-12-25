// Uses the same "compat" Firebase style as firebase-config.js and sync.js
var AFTER_LOGIN = "skills.html";

function $(id) {
  return document.getElementById(id);
}

function showMessage(text, isError) {
  var box = $("message") || $("formMessage");
  if (!box) return alert(text);
  box.textContent = text;
  box.classList.remove("hidden", "text-red-500", "text-green-600");
  box.classList.add(isError ? "text-red-500" : "text-green-600");
}

function friendlyError(error) {
  var messages = {
    "auth/email-already-in-use": "This email already has an account. Please log in.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Please choose a stronger password.",
    "auth/invalid-credential": "Wrong email or password.",
    "auth/invalid-login-credentials": "Wrong email or password.",
    "auth/wrong-password": "Wrong email or password.",
    "auth/user-not-found": "Wrong email or password.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
    "auth/network-request-failed": "Check your internet connection."
  };
  console.error(error);
  return messages[error.code] || "Something went wrong: " + error.message;
}

// SIGN UP
if ($("signupForm")) {
  $("signupForm").addEventListener("submit", function (e) {
    e.preventDefault();

    var name = $("fullName").value.trim();
    var email = $("email").value.trim();
    var password = $("password").value;

    if (name.length < 2) return showMessage("Please enter your full name.", true);
    if (password.length < 8) return showMessage("Password must contain at least 8 characters.", true);
    if (password !== $("confirmPassword").value) return showMessage("Passwords do not match.", true);
    if (!$("terms").checked) return showMessage("Please accept the Terms of Service.", true);

    var button = $("submitBtn");
    button.disabled = true;
    showMessage("Creating your account...", false);

    firebase.auth().createUserWithEmailAndPassword(email, password)
      .then(function (result) {
        return result.user.updateProfile({ displayName: name });
      })
      .then(function () {
        window.location.href = AFTER_LOGIN;
      })
      .catch(function (error) {
        showMessage(friendlyError(error), true);
        button.disabled = false;
      });
  });
}

// LOGIN
if ($("loginForm")) {
  var REMEMBER_KEY = "careerRoadmapRememberedEmail";

  // fill in the remembered email (the password is never stored)
  if (localStorage.getItem(REMEMBER_KEY)) {
    $("email").value = localStorage.getItem(REMEMBER_KEY);
    $("remember").checked = true;
  }

  // show / hide password
  $("togglePassword").addEventListener("click", function () {
    var showing = $("password").type === "text";
    $("password").type = showing ? "password" : "text";
    this.querySelector("span").textContent = showing ? "visibility" : "visibility_off";
    this.setAttribute("aria-label", showing ? "Show password" : "Hide password");
  });

  var setLoading = function (loading) {
    $("loginButton").disabled = loading;
    $("buttonText").textContent = loading ? "Signing in..." : "Log in";
  };

  $("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var email = $("email").value.trim();
    var password = $("password").value;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showMessage("Please enter a valid email address.", true);
    if (!password) return showMessage("Please enter your password.", true);

    if ($("remember").checked) localStorage.setItem(REMEMBER_KEY, email);
    else localStorage.removeItem(REMEMBER_KEY);

    setLoading(true);
    firebase.auth().signInWithEmailAndPassword(email, password)
      .then(function () {
        window.location.href = AFTER_LOGIN;
      })
      .catch(function (error) {
        showMessage(friendlyError(error), true);
        setLoading(false);
      });
  });

  // FORGOT PASSWORD (uses the link already on the page)
  document.querySelector('a[href="forgot-password.html"]').addEventListener("click", function (e) {
    e.preventDefault();
    var email = $("email").value.trim();
    if (!email) return showMessage("Type your email first, then click Forgot password.", true);

    firebase.auth().sendPasswordResetEmail(email)
      .then(function () {
        showMessage("If an account exists for this email, a reset link has been sent. Check spam too.", false);
      })
      .catch(function (error) {
        showMessage(friendlyError(error), true);
      });
  });
}