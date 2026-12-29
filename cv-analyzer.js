// cv-analyzer.js — Real PDF reading (PDF.js) + Live ESCO Skill Gap Analysis
const ESCO_API_BASE = "https://ec.europa.eu/esco/api";

// 1. PDF file se text extract karein (PDF.js ke zariye)
async function extractTextFromPDF(file) {
  if (!window.pdfjsLib) {
    throw new Error("PDF.js library load nahi hui.");
  }
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = "";

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    fullText += content.items.map(item => item.str).join(" ") + " ";
  }
  return fullText.toLowerCase();
}

// 2. ESCO API se target job ki real essential skills mangwayein
async function getEscoSkillsForRole(roleTitle) {
  const searchUrl = `${ESCO_API_BASE}/search?text=${encodeURIComponent(roleTitle)}&type=occupation&language=en&limit=1`;
  const res = await fetch(searchUrl);
  const data = await res.json();
  const item = data._embedded?.results?.[0];
  if (!item || !item.uri) return { title: roleTitle, skills: [] };

  const detailUrl = `${ESCO_API_BASE}/resource/occupation?uri=${encodeURIComponent(item.uri)}&language=en`;
  const detailRes = await fetch(detailUrl);
  const detail = await detailRes.json();

  const essential = (detail._links?.hasEssentialSkill || []).map(s => s.title).filter(Boolean);
  const optional = (detail._links?.hasOptionalSkill || []).slice(0, 10).map(s => s.title).filter(Boolean);

  return {
    title: detail.title || item.title || roleTitle,
    skills: [...new Set([...essential, ...optional])]
  };
}

// 3. CV text ko ESCO skills se compare karein (Matched vs Missing)
function compareSkillsWithEsco(cvText, escoSkills) {
  const matched = [];
  const missing = [];

  escoSkills.forEach(skill => {
    const clean = skill.toLowerCase();
    // Exact ya main keywords match check karein
    const words = clean.split(/[\s,/()-]+/).filter(w => w.length > 2);
    const isMatch =
      cvText.includes(clean) ||
      (words.length > 0 && words.some(w => cvText.includes(w)));

    if (isMatch) {
      matched.push(skill);
    } else {
      missing.push(skill);
    }
  });

  const score = escoSkills.length > 0 ? Math.round((matched.length / escoSkills.length) * 100) : 0;
  return { matched, missing, score };
}

// 4. Main function jo PDF upload ya typed skills ko analyze karega
async function analyzeUserProfile({ role, pdfFile = null, typedSkills = "" }) {
  let userText = typedSkills.toLowerCase();
  if (pdfFile) {
    const pdfText = await extractTextFromPDF(pdfFile);
    userText += " " + pdfText;
  }

  const escoData = await getEscoSkillsForRole(role);
  const result = compareSkillsWithEsco(userText, escoData.skills);

  // Results ko localStorage mein save karein taake analysis.html aur roadmap.html use kar sakein
  const payload = {
    role: escoData.title,
    score: result.score,
    matchedSkills: result.matched,
    missingSkills: result.missing,
    totalEscoSkills: escoData.skills.length,
    analyzedAt: new Date().toISOString()
  };
  localStorage.setItem("analysisResult", JSON.stringify(payload));
  localStorage.setItem("selectedRole", escoData.title);
  return payload;
}

window.CVAnalyzer = {
  extractTextFromPDF,
  getEscoSkillsForRole,
  compareSkillsWithEsco,
  analyzeUserProfile
};