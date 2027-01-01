// video lessons: 4 levels per skill, half of each video must be watched
var VIDEO_URL = "https://snowy-art-9c33roadmap-ai.aleezaybabar01.workers.dev/";
var LEVELS = ["Basics", "Practice", "Intermediate", "Advanced"];
var cache = JSON.parse(localStorage.getItem("videoCache")) || {};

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
    var res = await fetch(VIDEO_URL + "?skill=" + encodeURIComponent(skill) + "&level=" + level);
    if (!res.ok) throw new Error("no videos");
    var list = await res.json();
    if (list.length == 0) throw new Error("no videos");
    cache[key] = list;
    localStorage.setItem("videoCache", JSON.stringify(cache));
  }
  return cache[key];
}

function makeButton(text, action) {
  var b = document.createElement("button");
  b.textContent = text;
  b.className = "block mt-2 px-3 py-1.5 rounded-full border border-outline-variant font-label-sm text-primary text-left";
  b.onclick = action;
  return b;
}

async function showLevels(skill, box) {
  box.textContent = "";
  for (var level = 1; level <= 4; level++) {
    var title = document.createElement("p");
    title.className = "mt-3 font-label-md";
    box.appendChild(title);

    var open = level == 1 || levelDone(skill, level - 1);
    title.textContent = (levelDone(skill, level) ? "✅ " : open ? "▶ " : "🔒 ") + "Step " + level + ": " + LEVELS[level - 1];
    if (!open) continue;

    try {
      var list = await getVideos(skill, level);
      list.forEach(function (v) {
        var mark = watched()[skill + "|" + v.id] ? "✅ " : "🎬 ";
        box.appendChild(makeButton(mark + v.title, function () {
          playVideo(skill, v, function () { showLevels(skill, box); });
        }));
      });
    } catch (error) {
      title.textContent += " (videos not available right now, try later)";
    }
  }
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
  screen.style.cssText = "position:fixed;inset:0;z-index:300;background:#faf8ff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;color:#131b2e;";
  screen.innerHTML = '<div style="width:100%;max-width:760px;aspect-ratio:16/9"><div id="player"></div></div><p id="watchNote">Loading...</p><div style="display:flex;gap:12px"><button id="playBtn" style="background:#4648d4;color:white;padding:10px 24px;border-radius:99px;font-weight:700">Play / Pause</button><button id="fullBtn" style="background:#4648d4;color:white;padding:10px 24px;border-radius:99px;font-weight:700">Full screen</button><button id="closeBtn" style="background:#4648d4;color:white;padding:10px 24px;border-radius:99px;font-weight:700">Close</button></div>';
  document.body.appendChild(screen);
  var note = screen.querySelector("#watchNote");

  var player, timer;
  var furthest = 0;
  screen.querySelector("#closeBtn").onclick = function () {
    clearInterval(timer);
    screen.remove();
    onClose();
  };

  screen.querySelector("#fullBtn").onclick = function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else screen.requestFullscreen();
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
        screen.querySelector("#playBtn").onclick = function () {
          if (player.getPlayerState() == 1) player.pauseVideo();
          else player.playVideo();
        };
        timer = setInterval(check, 500);
      },
      onError: function () {
        note.textContent = "This video cannot be played here.";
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
    note.textContent = seen[key] ? "✅ Done! You can close this video." : "Watched " + percent + "% (need 50%)";

    // hide the suggestions that show at the end
    if (player.getPlayerState() == 0) screen.querySelector("iframe").style.visibility = "hidden";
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
    if (!skill) return;
    var box = document.createElement("div");
    var button = makeButton("📺 Video lessons", function () {
      if (box.textContent) box.textContent = "";
      else showLevels(skill, box);
    });
    tick.nextElementSibling.append(button, box);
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

new MutationObserver(addLessons).observe(document.getElementById("phases"), { childList: true });
addLessons();
