var data = JSON.parse(localStorage.getItem("acr_analysis"));
var done = JSON.parse(localStorage.getItem("acr_progress")) || {};
var banner = document.querySelector(".bg-amber-soft");

if (data) {
  banner.style.display = "none";
} else {
  banner.textContent = "No roadmap yet. Add your skills and run the analysis first.";
  data = { role: "Not chosen", score: 0, matched: [], gaps: [] };
}

var groups = [
  { name: "Foundations", tasks: [] },
  { name: "Core Skills", tasks: [] },
  { name: "Level Up", tasks: [] },
  { name: "Projects & Job-Ready", tasks: [] }
];

data.gaps.forEach(function (g) {
  var i = 2;
  var weeks = g.weight >= 3 ? 2 : 1;
  if (g.weight >= 5) { i = 0; weeks = 3; }
  else if (g.weight == 4) { i = 1; }
  groups[i].tasks.push({ id: data.role + ":" + g.skill, skill: g.skill, weeks: weeks });
});

if (data.role != "Not chosen") {
  ["proj0", "proj1", "proj2", "cv", "apply"].forEach(function (n) {
    groups[3].tasks.push({ id: data.role + ":" + n, weeks: n == "cv" ? 1 : 2 });
  });
}

var total = 0, finished = 0, weeksLeft = 0, donePhases = 0, foundCurrent = false;
var phases = [], acquired = [], learning = [], remaining = [], badges = [];

data.matched.forEach(function (s) {
  acquired.push({ name: s, level: "You already had this" });
});

groups.forEach(function (p) {
  if (p.tasks.length == 0) return;
  var count = 0;
  p.tasks.forEach(function (t) {
    if (done[t.id]) { count++; }
    else { weeksLeft += t.weeks; }
  });
  total += p.tasks.length;
  finished += count;

  var status = "upcoming";
  if (count == p.tasks.length) {
    status = "done";
    donePhases++;
    badges.push({ title: "Completed " + p.name, detail: data.role + " roadmap", when: "", type: "phase", icon: "flag" });
  } else if (!foundCurrent) {
    status = "current";
    foundCurrent = true;
  }
  phases.push({ name: p.name, status: status });

  p.tasks.forEach(function (t) {
    if (!t.skill) return;
    if (done[t.id]) {
      acquired.push({ name: t.skill, level: "Learned" });
      badges.push({ title: "Skill learned: " + t.skill, detail: p.name, when: "", type: "skill", icon: "military_tech" });
    } else if (status == "current") {
      learning.push({ name: t.skill, level: "In progress" });
    } else {
      remaining.push({ name: t.skill, level: "Not started" });
    }
  });
});

var percent = total ? Math.round(finished / total * 100) : 0;

DEMO.completedTasks = finished;
DEMO.totalTasks = total;
DEMO.completedPhases = donePhases;
DEMO.phases = phases;
DEMO.career = data.role;
DEMO.skills = { acquired: acquired, learning: learning, remaining: remaining };

document.getElementById("sumSkills").textContent = acquired.length;
document.getElementById("sumPhases").textContent = donePhases;
document.getElementById("sumRoadmaps").textContent = total ? 1 : 0;
document.getElementById("careerName").textContent = data.role;
document.getElementById("sumOverall").nextElementSibling.textContent = finished + " of " + total + " tasks done";

var middle = document.getElementById("roadmapPct").parentElement;
middle.previousElementSibling.children[1].textContent = data.score + "%";
middle.nextElementSibling.children[1].textContent = weeksLeft + "w";

// study time is not recorded, so hide the weekly chart
document.getElementById("weeklyChart").parentElement.style.display = "none";

setOverall(percent);
renderPhases(phases);
renderSkills("acquired");
renderAchievements(badges);