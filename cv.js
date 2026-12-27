pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

var cvSkills = ["HTML", "CSS", "JavaScript", "React", "Git", "Node.js", "REST APIs", "SQL", "TypeScript",
  "Responsive Design", "Excel", "Python", "Statistics", "Power BI", "Data Visualization", "Pandas", "Tableau",
  "Communication", "Machine Learning", "Deep Learning", "PyTorch", "NLP", "Docker", "Cloud", "Figma",
  "User Research", "Wireframing", "Prototyping", "Design Systems", "Usability Testing", "Data Structures",
  "Algorithms", "Java", "System Design", "Testing", "Networking", "Linux", "Security Fundamentals", "SIEM",
  "Incident Response", "Cryptography", "Risk Assessment"];

function findSkills(text) {
  text = text.toLowerCase().replace(/\s+/g, " ");
  return cvSkills.filter(function (skill) {
    var word = skill.toLowerCase().replace(".", "\\.");
    return new RegExp("(^|[^a-z0-9])" + word + "($|[^a-z0-9])").test(text);
  });
}

async function readPdf(file) {
  var pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  var text = "";
  for (var i = 1; i <= pdf.numPages; i++) {
    var page = await pdf.getPage(i);
    var content = await page.getTextContent();
    text += content.items.map(function (item) { return item.str; }).join(" ") + " ";
  }
  return text;
}

document.getElementById("cvFile").addEventListener("change", function () {
  var file = this.files[0];
  var note = document.getElementById("msg");
  if (!file) return;
  if (!file.name.toLowerCase().endsWith(".pdf")) {
    note.textContent = "Skills can only be read from a PDF. Please add them by hand.";
    return;
  }
  note.textContent = "Reading your CV...";

  readPdf(file).then(function (text) {
    var found = findSkills(text);
    found.forEach(function (skill) {
      addName(skill);
    });
    document.getElementById("skillError").textContent = "";
    note.textContent = found.length ? "Found " + found.length + " skills in your CV." : "No known skills found. Please add them by hand.";
  }).catch(function (error) {
    console.log(error);
    note.textContent = "Could not read this PDF. Please add your skills by hand.";
  });
});