// search any job in ESCO and use its essential skills for the analysis
var API = "https://ec.europa.eu/esco/api";

var box = document.createElement("div");
box.className = "max-w-xl mx-auto mb-10 text-center";
box.innerHTML = '<p class="font-label-md mb-2">Search for the job you want</p>' +
  '<div class="flex gap-2"><input id="jobText" class="flex-1 px-4 py-3 rounded-full border border-outline-variant/40 bg-surface-container-lowest" placeholder="e.g. nurse, teacher, accountant">' +
  '<button id="jobSearch" class="px-6 py-3 rounded-full bg-primary text-on-primary font-label-md">Search</button></div>' +
  '<p id="jobNote" class="mt-2 text-on-surface-variant"></p><button id="jobClear" class="hidden mt-2 text-primary font-label-md">Clear search</button>';
document.getElementById("grid").before(box);

var cards = document.createElement("div");
cards.id = "jobResults";
cards.className = "hidden grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter";
document.getElementById("grid").after(cards);

// swap between the popular jobs and the search results
function showResults(on) {
  cards.classList.toggle("hidden", !on);
  document.getElementById("jobClear").classList.toggle("hidden", !on);
}

function makeCard(job) {
  var card = document.createElement("div");
  card.className = "p-6 rounded-3xl bg-surface-container-lowest/90 border border-outline-variant/30 cursor-pointer shadow-sm hover:shadow-xl hover:border-primary/50 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between";
  card.innerHTML = '<div class="space-y-3"><div class="flex justify-between"><span class="px-2.5 py-1 rounded-full bg-primary-fixed/50 text-primary text-[11px] uppercase">ESCO</span><span class="count text-[11px] text-primary uppercase font-bold"></span></div><h3 class="font-headline-sm text-headline-sm text-on-surface"></h3><p class="font-body-sm text-body-sm text-on-surface-variant">Loading...</p></div><div class="mt-6 pt-4 border-t border-surface-container text-right font-label-md text-primary">Select →</div>';
  card.querySelector("h3").textContent = job.title.charAt(0).toUpperCase() + job.title.slice(1);
  card.onclick = function () { pickJob(job); };
  cards.appendChild(card);
  addDetails(job, card);
}

// description and number of skills for one card
async function addDetails(job, card) {
  var text = card.querySelector("p");
  try {
    var res = await fetch(API + "/resource/occupation?language=en&uri=" + encodeURIComponent(job.uri));
    var detail = await res.json();
    var about = detail.description && detail.description.en ? detail.description.en.literal : "";
    text.textContent = about.length > 110 ? about.slice(0, 107) + "..." : about;
    card.querySelector(".count").textContent = (detail._links.hasEssentialSkill || []).length + " skills";
  } catch (error) {
    text.textContent = "";
  }
}

async function searchJobs() {
  var text = document.getElementById("jobText").value.trim();
  var note = document.getElementById("jobNote");
  if (text == "") return;
  cards.innerHTML = "";
  note.textContent = "Searching...";
  try {
    var res = await fetch(API + "/search?type=occupation&language=en&limit=9&text=" + encodeURIComponent(text));
    var jobs = (await res.json())._embedded.results;
    note.textContent = jobs.length ? "Click a job to continue." : "No job found.";
    showResults(jobs.length > 0);
    jobs.forEach(makeCard);
  } catch (error) {
    note.textContent = "Could not reach ESCO. Please try again.";
  }
}

async function pickJob(job) {
  var note = document.getElementById("jobNote");
  note.textContent = "Getting skills...";
  try {
    var res = await fetch(API + "/resource/occupation?language=en&uri=" + encodeURIComponent(job.uri));
    var list = (await res.json())._links.hasEssentialSkill || [];
    if (list.length == 0) {
      note.textContent = "ESCO has no skills for this job. Try another one.";
      return;
    }
    // first skills in the list count a bit more
    var skills = list.slice(0, 20).map(function (s, i) {
      return [s.title, i < 5 ? 5 : i < 10 ? 4 : 3];
    });
    var title = job.title.replace(/[<>"'&]/g, "");
    var saved = JSON.parse(localStorage.getItem("customRoles")) || {};
    saved[title] = { cat: "ESCO", skills: skills };
    localStorage.setItem("customRoles", JSON.stringify(saved));
    localStorage.setItem("selectedRole", title);
    if (typeof Store !== "undefined") Store.set("role", title);
    window.location.href = "skills.html";
  } catch (error) {
    note.textContent = "Could not reach ESCO. Please try again.";
  }
}

document.getElementById("jobSearch").onclick = searchJobs;
document.getElementById("jobClear").onclick = function () {
  showResults(false);
  document.getElementById("jobText").value = "";
  document.getElementById("jobNote").textContent = "";
};
document.getElementById("jobText").onkeydown = function (e) {
  if (e.key == "Enter") searchJobs();
};

// only the search bar is needed, so hide the old dropdown, filters and cards
["grid", "filters", "selectedText", "continueBtn"].forEach(function (id) {
  document.getElementById(id).classList.add("hidden");
});
document.getElementById("roleSelect").parentElement.classList.add("hidden");
