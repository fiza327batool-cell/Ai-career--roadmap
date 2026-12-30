// shows the official ESCO skills for the chosen job (based on the team's esco-service.js)
var ESCO = "https://ec.europa.eu/esco/api";
var ESCO_NAMES = {
  "Web Developer": "web developer",
  "Data Analyst": "data analyst",
  "AI Engineer": "artificial intelligence engineer",
  "UI/UX Designer": "user interface designer",
  "Software Engineer": "software developer",
  "Cybersecurity Analyst": "ICT security specialist"
};

var escoCard = document.createElement("div");
escoCard.className = "mt-gutter p-6 rounded-3xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm";
escoCard.innerHTML = '<h2 class="font-headline-sm">Official ESCO skills for this job</h2><p id="escoNote" class="font-body-sm text-on-surface-variant mb-3"></p><div id="escoList" class="flex flex-wrap gap-2"></div>';
document.getElementById("gaps").parentElement.after(escoCard);

async function showEsco() {
  var role = document.getElementById("targetName").textContent;
  var note = document.getElementById("escoNote");
  var list = document.getElementById("escoList");
  list.innerHTML = "";
  note.textContent = "Loading from ESCO...";

  try {
    var search = await fetch(ESCO + "/search?type=occupation&language=en&limit=1&text=" + encodeURIComponent(ESCO_NAMES[role] || role));
    var item = (await search.json())._embedded.results[0];
    var detail = await fetch(ESCO + "/resource/occupation?language=en&uri=" + encodeURIComponent(item.uri));
    var skills = (await detail.json())._links.hasEssentialSkill || [];

    // the job may have been changed while we were waiting
    if (role != document.getElementById("targetName").textContent) return;

    note.textContent = "Closest ESCO occupation: " + item.title;
    skills.slice(0, 20).forEach(function (skill) {
      var chip = document.createElement("span");
      chip.className = "px-3 py-1.5 rounded-full font-label-sm bg-surface-container text-on-surface-variant";
      chip.textContent = skill.title;
      list.appendChild(chip);
    });
  } catch (error) {
    console.log(error);
    note.textContent = "Could not load ESCO data. Check your internet and refresh.";
  }
}

new MutationObserver(showEsco).observe(document.getElementById("targetName"), { childList: true });
showEsco();
