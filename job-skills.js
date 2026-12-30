// Quick add and CV reading use the skills of the chosen job
var chosenJob = localStorage.getItem("selectedRole");
var jobs = JSON.parse(localStorage.getItem("customRoles")) || {};

if (jobs[chosenJob]) {
  var jobSkills = jobs[chosenJob].skills.map(function (s) { return s[0]; });

  quick = jobSkills;
  showQuick();
  quickDiv.previousElementSibling.textContent = "Skills needed for this job (click the ones you have)";

  // look for this job's skills in the CV, as well as the usual ones
  if (typeof cvSkills !== "undefined") {
    var allSkills = jobSkills.concat(cvSkills);
    findSkills = function (text) {
      text = " " + text.toLowerCase().replace(/\s+/g, " ") + " ";
      return allSkills.filter(function (skill) {
        var word = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp("[^a-z0-9]" + word + "[^a-z0-9]").test(text);
      });
    };
  }
}
