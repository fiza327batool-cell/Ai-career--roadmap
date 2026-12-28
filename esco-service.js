// esco-service.js — Real-time ESCO API integration for index.html cards (No API key needed)
const ESCO_BASE = "https://ec.europa.eu/esco/api";

async function fetchEscoOccupation(query) {
  try {
    const searchUrl = `${ESCO_BASE}/search?text=${encodeURIComponent(query)}&type=occupation&language=en&limit=1`;
    const res = await fetch(searchUrl);
    if (!res.ok) throw new Error("ESCO search failed");
    const data = await res.json();
    const item = data._embedded?.results?.[0];
    if (!item || !item.uri) return null;

    const detailUrl = `${ESCO_BASE}/resource/occupation?uri=${encodeURIComponent(item.uri)}&language=en`;
    const detailRes = await fetch(detailUrl);
    if (!detailRes.ok) {
      return { title: item.title, desc: "", skillsCount: 0 };
    }
    const detail = await detailRes.json();

    const desc =
      detail.description?.en?.literal ||
      item.description?.en?.literal ||
      "Official ESCO occupation profile.";

    const essentialSkills = (detail._links?.hasEssentialSkill || [])
      .map(s => s.title)
      .filter(Boolean);

    return {
      title: detail.title || item.title,
      desc: desc.length > 95 ? desc.slice(0, 92) + "..." : desc,
      skillsCount: essentialSkills.length
    };
  } catch (e) {
    console.warn("ESCO fetch error for " + query, e);
    return null;
  }
}

async function hydrateHomeCards() {
  const targets = [
    { cardTitle: "Web Developer", query: "web developer" },
    { cardTitle: "Data Analyst", query: "data analyst" },
    { cardTitle: "AI Engineer", query: "artificial intelligence engineer" },
    { cardTitle: "UI/UX Designer", query: "user interface designer" },
    { cardTitle: "Software Engineer", query: "software developer" },
    { cardTitle: "Cybersecurity Analyst", query: "ICT security specialist" }
  ];

  for (const t of targets) {
    const info = await fetchEscoOccupation(t.query);
    if (!info) continue;

    document.querySelectorAll("h3").forEach(h3 => {
      if (h3.textContent.trim().toLowerCase() === t.cardTitle.toLowerCase()) {
        // Card ki hardcoded description ko real ESCO description se replace karein
        const descEl = h3.nextElementSibling;
        if (descEl && info.desc) {
          descEl.textContent = info.desc;
        }
        // Card ke footer mein PKR salary ki jagah real ESCO skills count dikhayein
        const card = h3.closest("a");
        if (card && info.skillsCount > 0) {
          const footerSpan = card.querySelector("span.font-semibold");
          if (footerSpan) {
            footerSpan.textContent = `${info.skillsCount} ESCO Skills`;
          }
        }
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", hydrateHomeCards);