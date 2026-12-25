// takes over the signup and login forms so the old demo code does not run
document.addEventListener("submit", function (e) {
  var form = e.target.id;
  if (form != "signupForm" && form != "loginForm") return;

  e.preventDefault();
  e.stopPropagation();

  var email = document.getElementById("email").value.trim();
  var password = document.getElementById("password").value;

  if (form == "signupForm") {
    var name = document.getElementById("fullName").value.trim();
    if (password != document.getElementById("confirmPassword").value) {
      alert("Passwords do not match.");
      return;
    }
    firebase.auth().createUserWithEmailAndPassword(email, password)
      .then(function (result) {
        return result.user.updateProfile({ displayName: name });
      })
      .then(function () {
        alert("Account created!");
        window.location.href = "explore.html";
      })
      .catch(function (error) {
        alert(error.message);
      });
  } else {
    firebase.auth().signInWithEmailAndPassword(email, password)
      .then(function () {
        alert("Logged in!");
        window.location.href = "explore.html";
      })
      .catch(function (error) {
        alert("Login failed: " + error.message);
      });
  }
}, true);