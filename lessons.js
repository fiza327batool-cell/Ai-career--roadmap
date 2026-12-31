// AI study plan and video lessons for each skill on the roadmap
var WORKER = "https://snowy-art-9c33roadmap-ai.aleezaybabar01.workers.dev/";
var LEVELS = ["Basics", "Practice", "Intermediate", "Advanced"];
var plans = JSON.parse(localStorage.getItem("aiSteps")) || {};
var cache = JSON.parse(localStorage.getItem("videoCache")) || {};

var css = document.createElement("style");
css.textContent =
  ".ls-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}" +
  ".ls-tab{padding:8px 16px;border-radius:10px;border:1px solid #c7c4d7;background:#fff;color:#131b2e;font-size:13px;font-weight:600;cursor:pointer}" +
  ".ls-tab.on{background:#4648d4;border-color:#4648d4;color:#fff}" +
  ".ls-panel{margin-top:10px;background:#fff;border:1px solid #e2e1ef;border-radius:14px;padding:4px 16px;font-size:14px}" +
  ".ls-panel:empty{display:none}" +
  ".ls-item{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #eeedf6}" +
  ".ls-num{flex:none;width:24px;height:24px;border-radius:50%;background:#eaedff;color:#4648d4;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700}" +
  ".ls-head{display:flex;justify-content:space-between;gap:12px;width:100%;padding:12px 0;border:0;border-bottom:1px solid #eeedf6;background:none;color:#131b2e;font-weight:600;cursor:pointer;text-align:left}" +
  ".ls-head:disabled{color:#9a9aab;cursor:default}" +
  ".ls-state{font-size:12px;font-weight:600;color:#4648d4}" +
  ".ls-head:disabled .ls-state{color:#9a9aab}" +
  ".ls-video{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;padding:10px 12px;margin:8px 0;border:1px solid #e2e1ef;border-radius:10px;background:#faf8ff;color:#131b2e;cursor:pointer;text-align:left}" +
  ".ls-video b{flex:none;color:#4648d4;font-size:12px}" +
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
function levelDone(skill, level) {
  var list = cache[skill + "|" + level];
  var seen = watched();
  return !!list && list.length > 0 && list.every(function (v) { return seen[skill + "|" + v.id]; });
}
function skillDone(skill) {
  return [1, 2, 3, 4].every(function (level) { return levelDone(skill, level); });
}

async function getVideos(skill, level) {
  var key = skill + "|" + level;
  if (!cache[key]) {
    var res = await fetch(WORKER + "?skill=" + encodeURIComponent(skill) + "&level=" + level);
    if (!res.ok) throw new Error("no videos");
    var list = await res.json();
    if (!list.length) throw new Error("no videos");
    cache[key] = list;
    localStorage.setItem("videoCache", JSON.stringify(cache));
  }
  return cache[key];
}

// YouTube titles can contain codes like &amp;
function clean(title) {
  return new DOMParser().parseFromString(title, "text/html").body.textContent;
}

function showLevels(skill, panel) {
  panel.replaceChildren();
  var current = null;

  LEVELS.forEach(function (name, i) {
    var level = i + 1;
    var done = levelDone(skill, level);
    var open = level == 1 || levelDone(skill, level - 1);

    var head = make("button", "ls-head");
    head.append(make("span", "", "Step " + level + ": " + name), make("span", "ls-state", done ? "Done" : open ? "Open" : "Locked"));
    head.disabled = !open;
    var list = make("div");
    panel.append(head, list);

    head.onclick = async function () {
      if (list.childElementCount) return list.replaceChildren();
      list.replaceChildren(make("p", "ls-note", "Loading videos..."));
      try {
        var videos = await getVideos(skill, level);
        list.replaceChildren();
        videos.forEach(function (v) {
          var row = make("button", "ls-video");
          row.append(make("span", "", clean(v.title)), make("b", "", watched()[skill + "|" + v.id] ? "Done" : "Watch"));
          row.onclick = function () {
            playVideo(skill, v, function () { showLevels(skill, panel); });
          };
          list.appendChild(row);
        });
      } catch (error) {
        list.replaceChildren(make("p", "ls-note", "Videos are not available right now. Please try later."));
      }
    };
    if (open && !done && !current) current = head;
  });

  if (current) current.onclick();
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
  screen.style.cssText = "position:fixed;inset:0;z-index:300;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;color:white;";
  var btn = "padding:10px 22px;border-radius:10px;border:1px solid #666;background:#222;color:white;font-weight:600;cursor:pointer";
  screen.innerHTML =
    '<div style="position:relative;width:min(100%,calc((100vh - 140px) * 16 / 9));aspect-ratio:16/9">' +
    '<div id="player"></div><div id="shield" style="position:absolute;inset:0;cursor:pointer"></div></div>' +
    '<p id="watchNote">Loading...</p>' +
    '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px">' +
    '<button id="playBtn" style="' + btn + ';background:#4648d4;border-color:#4648d4">Play / Pause</button>' +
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
  var furthest = 0;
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
    playerVars: { controls: 0, disablekb: 1, rel: 0, fs: 0, playsinline: 1 },
    events: {
      onReady: function () {
        note.textContent = "Watch at least half to unlock the next step.";
        var toggle = function () {
          if (player.getPlayerState() == 1) player.pauseVideo();
          else player.playVideo();
        };
        screen.querySelector("#playBtn").onclick = toggle;
        screen.querySelector("#shield").onclick = toggle;
        timer = setInterval(check, 500);
      },
      onError: function () {
        note.textContent = "This video cannot be played here.";
        screen.querySelector("#shield").remove();
      }
    }
  });

  function check() {
    var time = player.getCurrentTime();
    var length = player.getDuration();
    if (!length) return;

    // jumping forward sends you back
    if (time > furthest + 2) {
      player.seekTo(furthest, true);
      return;
    }
    if (time > furthest) furthest = time;
    player.setPlaybackRate(1);

    var percent = Math.min(100, Math.round(furthest / length * 100));
    var seen = watched();
    var key = skill + "|" + video.id;
    if (percent >= 50 && !seen[key]) {
      seen[key] = true;
      localStorage.setItem("watched", JSON.stringify(seen));
    }
    note.textContent = seen[key] ? "Done! You can close this video." : "Watched " + percent + "% (need 50%)";

    // hide the suggestions that show at the end
    var frame = screen.querySelector("iframe");
    frame.style.visibility = player.getPlayerState() == 0 ? "hidden" : "visible";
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
      else showLevels(skill, panel);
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
  if (skill && !skillDone(skill)) {
    e.stopPropagation();
    alert("Watch at least half of every video in all 4 steps before ticking this skill.");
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
