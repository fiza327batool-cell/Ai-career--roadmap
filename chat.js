// "Ask me" box that answers questions about the roadmap
var CHAT_URL = "https://snowy-art-9c33roadmap-ai.aleezaybabar01.workers.dev/";
var purple = "background:#4648d4;color:white;border:0;border-radius:99px;font-weight:700;cursor:pointer;";

var openBtn = document.createElement("button");
openBtn.textContent = "💬 Ask me";
openBtn.style.cssText = purple + "position:fixed;right:20px;bottom:78px;z-index:150;padding:12px 20px;";

var panel = document.createElement("div");
panel.style.cssText = "display:none;position:fixed;right:20px;bottom:132px;z-index:150;width:320px;max-width:calc(100vw - 40px);background:white;color:#131b2e;border:1px solid #e2e7ff;border-radius:18px;padding:14px;box-shadow:0 12px 40px rgba(0,0,0,0.2);";
panel.innerHTML = '<b>Ask about your roadmap</b><div id="chatLog" style="height:260px;overflow-y:auto;margin:10px 0;font-size:14px;white-space:pre-wrap"></div>' +
  '<div style="display:flex;gap:8px"><input id="chatText" maxlength="300" placeholder="e.g. What should I learn first?" style="flex:1;min-width:0;border:1px solid #c7c4d7;border-radius:99px;padding:8px 12px;color:#131b2e;background:white">' +
  '<button id="chatSend" style="' + purple + 'padding:8px 16px">Send</button></div>' +
  '<p style="font-size:11px;color:#65677c;margin-top:6px">AI can make mistakes.</p>';
document.body.append(openBtn, panel);

openBtn.onclick = function () {
  panel.style.display = panel.style.display == "none" ? "block" : "none";
};

function addLine(text, mine) {
  var line = document.createElement("p");
  line.textContent = text;
  line.style.cssText = "margin:6px 0;padding:8px 12px;border-radius:12px;background:" + (mine ? "#e1e0ff" : "#f2f3ff");
  var log = document.getElementById("chatLog");
  log.appendChild(line);
  log.scrollTop = log.scrollHeight;
  return line;
}

async function ask() {
  var input = document.getElementById("chatText");
  var question = input.value.trim();
  if (question == "") return;
  input.value = "";
  addLine(question, true);
  var answer = addLine("Thinking...", false);

  var data = JSON.parse(localStorage.getItem("acr_analysis"));
  var info = "";
  if (data) {
    info = "Job: " + data.role + ". Missing skills: " + data.gaps.map(function (g) { return g.skill; }).join(", ");
  }

  try {
    var res = await fetch(CHAT_URL + "?ask=" + encodeURIComponent(question) + "&info=" + encodeURIComponent(info.slice(0, 800)));
    if (!res.ok) throw new Error("AI error");
    answer.textContent = await res.text();
  } catch (error) {
    answer.textContent = "I can't answer right now. Please try again later.";
  }
}

document.getElementById("chatSend").onclick = ask;
document.getElementById("chatText").onkeydown = function (e) {
  if (e.key == "Enter") ask();
};
