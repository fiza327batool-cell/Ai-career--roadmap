// AI study plan and video lessons for each skill on the roadmap
var WORKER = "https://snowy-art-9c33roadmap-ai.aleezaybabar01.workers.dev/";
var LEVELS = ["Basics", "Practice"]; // important skills get both, others only Basics
var plans = JSON.parse(localStorage.getItem("aiSteps")) || {};
var cache = JSON.parse(localStorage.getItem("videoCache2")) || {};

var css = document.createElement("style");
css.textContent =
  ".ls-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}" +
  ".ls-tab{padding:8px 16px;border-radius:10px;border:1px solid #c7c4d7;background:#fff;color:#131b2e;font-size:13px;font-weight:600;cursor:pointer}" +
  ".ls-tab.on{background:#4648d4;border-color:#4648d4;color:#fff}" +
  ".ls-panel{margin-top:10px;background:#fff;border:1px solid #e2e1ef;border-radius:14px;padding:4px 16px;font-size:14px}" +
  ".ls-panel:empty{display:none}" +
  ".ls-item{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #eeedf6}" +
  ".ls-num{flex:none;width:24px;height:24px;border-radius:50%;background:#eaedff;color:#4648d4;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700}" +
  ".ls-video{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;padding:10px 12px;margin:8px 0;border:1px solid #e2e1ef;border-radius:10px;background:#faf8ff;color:#131b2e;cursor:pointer;text-align:left}" +
  ".ls-video b{flex:none;color:#4648d4;font-size:12px}" +
  ".ls-video:disabled{opacity:.5;cursor:default}" +
  ".ls-note{padding:10px 0;color:#65677c;font-size:12px}" +
  ".ls-note a{color:#4648d4;font-weight:600}" +
  "html.dark-mode iframe{filter:invert(1) hue-rotate(180deg)}";
document.head.appendChild(css);

function make(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

// ---------- AI study plan ----------
async function showPlan(skill, job, panel) {
  var key = job + "|" + skill;
  if (!plans[key]) {
    panel.replaceChildren(make("p", "ls-note", "Writing your study plan..."));
    try {
      var res = await fetch(WORKER + "?skill=" + encodeURIComponent(skill) + "&job=" + encodeURIComponent(job));
      if (!res.ok) throw new Error("AI error " + res.status);
      plans[key] = await res.text();
      localStorage.setItem("aiSteps", JSON.stringify(plans));
    } catch (error) {
      console.log(error);
      panel.replaceChildren(make("p", "ls-note", "The AI is not available right now. Please try again later."));
      return;
    }
  }
  if (panel.dataset.open != "plan") return;
  panel.replaceChildren();

  // cut the answer into its numbered steps and show the first 3
  var parts = plans[key].replace(/\*\*/g, "").split(/\n\s*(?=\d+[.)]\s)/);
  if (parts.length > 1 && !/^\s*1[.)]/.test(parts[0])) parts.shift();
  parts.slice(0, 3).forEach(function (part, i) {
    var text = part.replace(/^\s*\d+[.)]\s*/, "").split(/\n\s*\n/)[0].trim();
    var cut = text.search(/:|\n/);
    var row = make("div", "ls-item");
    var words = make("div");
    words.appendChild(make("strong", "", cut > 0 ? text.slice(0, cut) : "Step " + (i + 1)));
    words.appendChild(make("div", "", cut > 0 ? text.slice(cut + 1).trim() : text));
    row.append(make("span", "ls-num", String(i + 1)), words);
    panel.appendChild(row);
  });

  var note = make("p", "ls-note", "Written by AI, so double-check important details. ");
  var link = make("a", "", "Search on Google");
  link.href = "https://www.google.com/search?q=" + encodeURIComponent(skill + " tutorial");
  link.target = "_blank";
  link.rel = "noopener";
  note.appendChild(link);
  panel.appendChild(note);
}

// ---------- video lessons ----------
function watched() {
  return JSON.parse(localStorage.getItem("watched")) || {};
}
function videoDone(skill, level) {
  var list = cache[skill + "|" + level];
  return !!list && !!watched()[skill + "|" + list[0].id];
}
function skillDone(skill, count) {
  return videoDone(skill, 1) && (count < 2 || videoDone(skill, 2));
}

async function getVideos(skill, level) {
  var key = skill + "|" + level;
  if (!cache[key]) {
    var res = await fetch(WORKER + "?skill=" + encodeURIComponent(skill) + "&level=" + level);
    if (!res.ok) throw new Error("no videos");
    var list = await res.json();
    if (!list.length) throw new Error("no videos");
    cache[key] = list;
    localStorage.setItem("videoCache2", JSON.stringify(cache));
  }
  return cache[key];
}

// YouTube titles can contain codes like &amp;
function clean(title) {
  return new DOMParser().parseFromString(title, "text/html").body.textContent;
}

async function showVideos(skill, panel, count) {
  panel.replaceChildren(make("p", "ls-note", "Loading videos..."));
  try {
    var videos = [];
    for (var level = 1; level <= count; level++) {
      videos.push((await getVideos(skill, level))[0]);
    }
  } catch (error) {
    panel.replaceChildren(make("p", "ls-note", "Videos are not available right now. Please try later."));
    return;
  }
  if (panel.dataset.open != "video") return;
  panel.replaceChildren();

  videos.forEach(function (v, i) {
    var open = i == 0 || videoDone(skill, i);
    var row = make("button", "ls-video");
    var state = videoDone(skill, i + 1) ? "Done" : open ? "Watch" : "Locked";
    row.append(make("span", "", LEVELS[i] + ": " + clean(v.title)), make("b", "", state));
    row.disabled = !open;
    row.onclick = function () {
      playVideo(skill, v, function () { showVideos(skill, panel, count); });
    };
    panel.appendChild(row);
  });
}

// ---------- player ----------
var apiReady = new Promise(function (resolve) {
  window.onYouTubeIframeAPIReady = resolve;
  var tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
});

async function playVideo(skill, video, onClose) {
  var screen = document.createElement("div");
  screen.style.cssText = "position:fixed;inset:0;z-index:300;background:#faf8ff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;color:#131b2e;";
  var btn = "padding:10px 24px;border-radius:99px;border:1px solid #b9b9f0;background:#f2f3ff;color:#4648d4;font-weight:600;cursor:pointer";
  screen.innerHTML =
    '<div style="position:relative;width:min(100%,calc((100vh - 140px) * 16 / 9));aspect-ratio:16/9">' +
    '<div id="player"></div></div>' +
    '<p id="watchNote">Loading...</p>' +
    '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px">' +
    '<button id="fullBtn" style="' + btn + '">Full screen</button>' +
    '<button id="closeBtn" style="' + btn + '">Close</button></div>';
  document.body.appendChild(screen);
  var note = screen.querySelector("#watchNote");

  var full = screen.querySelector("#fullBtn");
  if (!screen.requestFullscreen) full.style.display = "none"; // iPhone
  full.onclick = function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else screen.requestFullscreen();
  };
  document.onfullscreenchange = function () {
    full.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen";
  };

  var player, timer;
  var spent = 0; // seconds the video was really playing
  screen.querySelector("#closeBtn").onclick = function () {
    clearInterval(timer);
    if (document.fullscreenElement) document.exitFullscreen();
    screen.remove();
    onClose();
  };

  await apiReady;
  if (!screen.isConnected) return;

  player = new YT.Player("player", {
    videoId: video.id,
    width: "100%",
    height: "100%",
    playerVars: { rel: 0, playsinline: 1 },
    events: {
      onReady: function () {
        note.textContent = "Watch at least half to mark it done.";
        timer = setInterval(check, 500);
      },
      onError: function () {
        note.textContent = "This video cannot be played here.";
      }
    }
  });

  function check() {
    var length = player.getDuration();
    if (!length) return;

    // count time only while playing (this runs every half second)
    if (player.getPlayerState() == 1) spent += 0.5;

    var percent = Math.min(100, Math.round(spent / length * 100));
    var seen = watched();
    var key = skill + "|" + video.id;
    if (percent >= 50 && !seen[key]) {
      seen[key] = true;
      localStorage.setItem("watched", JSON.stringify(seen));
    }
    note.textContent = seen[key] ? "Done! You can close this video." : "Time watched " + percent + "% (need 50%)";
  }
}

// ---------- add to the roadmap ----------
function skillOf(tick) {
  var title = tick.nextElementSibling.querySelector("span").textContent;
  return title.indexOf("Learn ") == 0 ? title.slice(6) : null;
}

function addLessons() {
  document.querySelectorAll("#phases .tog").forEach(function (tick) {
    var skill = skillOf(tick);
    var task = tick.nextElementSibling;
    if (!skill || task.querySelector(".ls-tabs")) return;

    var tabs = make("div", "ls-tabs");
    var panel = make("div", "ls-panel");
    var planTab = make("button", "ls-tab", "AI study plan");
    var videoTab = make("button", "ls-tab", "Video lessons");

    function open(name, tab) {
      var close = panel.dataset.open == name;
      planTab.classList.remove("on");
      videoTab.classList.remove("on");
      panel.replaceChildren();
      panel.dataset.open = close ? "" : name;
      if (close) return;
      tab.classList.add("on");
      if (name == "plan") showPlan(skill, document.getElementById("roleName").textContent, panel);
      else showVideos(skill, panel, Number(tick.dataset.videos));
    }
    planTab.onclick = function () { open("plan", planTab); };
    videoTab.onclick = function () { open("video", videoTab); };

    tabs.append(planTab, videoTab);
    task.append(tabs, panel);
  });
}

// a skill cannot be ticked until all its videos are watched
document.getElementById("phases").addEventListener("click", function (e) {
  var tick = e.target.closest(".tog");
  if (!tick || tick.classList.contains("bg-primary")) return;
  var skill = skillOf(tick);
  if (skill && !skillDone(skill, Number(tick.dataset.videos))) {
    e.stopPropagation();
    alert("Watch at least half of each video before ticking this skill.");
  }
}, true);

// the roadmap redraws itself after each tick, so add the buttons again
new MutationObserver(addLessons).observe(document.getElementById("phases"), { childList: true });
addLessons();

// no analysis yet: show a message instead of the demo roadmap
if (!localStorage.getItem("acr_analysis")) {
  var section = document.querySelector("main section");
  Array.from(section.children).forEach(function (child) { child.style.display = "none"; });
  var empty = make("div");
  empty.innerHTML = '<div style="max-width:480px;margin:40px auto;padding:32px;text-align:center;background:white;border:1px solid #c7c4d7;border-radius:20px">' +
    '<h2 style="font-size:22px;font-weight:700">No roadmap yet</h2><p style="margin:10px 0 20px">Run your skill analysis first.</p>' +
    '<a href="analysis.html" style="background:#4648d4;color:white;padding:12px 22px;border-radius:10px;font-weight:600">Run your analysis</a></div>';
  section.appendChild(empty);
}
