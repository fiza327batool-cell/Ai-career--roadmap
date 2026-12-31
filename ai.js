// AI learning steps from our Cloudflare Worker
var AI_URL = "https://snowy-art-9c33roadmap-ai.aleezaybabar01.workers.dev/";
var saved = JSON.parse(localStorage.getItem("aiSteps")) || {};

function addButtons() {
  document.querySelectorAll("#phases .tog").forEach(function (tick) {
    var task = tick.nextElementSibling;
    var title = task.querySelector("span").textContent;
    if (title.indexOf("Learn ") != 0) return;

    // no more Google searches
    task.querySelectorAll('a[href*="google.com"], a[href*="roadmap.sh"]').forEach(function (link) {
      link.remove();
    });

    var skill = title.slice(6);
    var job = document.getElementById("roleName").textContent;
    var key = job + "|" + skill;

    var button = document.createElement("button");
    button.textContent = "✨ Show AI steps";
    button.className = "mt-2 px-3 py-1.5 rounded-full bg-primary text-on-primary font-label-sm";
    var answer = document.createElement("p");
    answer.className = "mt-2 font-body-sm text-on-surface-variant";
    answer.style.whiteSpace = "pre-wrap";
    task.append(button, answer);

    button.onclick = async function () {
      if (saved[key]) {
        answer.textContent = answer.textContent ? "" : saved[key];
        return;
      }
      button.disabled = true;
      answer.textContent = "Thinking...";
      try {
        var res = await fetch(AI_URL + "?skill=" + encodeURIComponent(skill) + "&job=" + encodeURIComponent(job));
        if (!res.ok) throw new Error("AI error " + res.status);
        saved[key] = await res.text();
        localStorage.setItem("aiSteps", JSON.stringify(saved));
        answer.textContent = saved[key] + "\n\nWritten by AI, so double-check important details.";
      } catch (error) {
        console.log(error);
        answer.textContent = "The AI is not available right now. Please try again later.";
      }
      button.disabled = false;
    };
  });
}

// the roadmap redraws itself after each tick, so add the buttons again
new MutationObserver(addButtons).observe(document.getElementById("phases"), { childList: true });
addButtons();
