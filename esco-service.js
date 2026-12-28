// esco-service.js — Real-time ESCO API integration (No API key needed)
const ESCO_BASE = "https://ec.europa.eu/esco/api";

async function fetchEscoOccupation(query) {
  try {
    const searchUrl = `${ESCO_BASE}/search?text=${encodeURIComponent(query)}&type=occupation&language=en&limit=1`;
    const res = await fetch(searchUrl);
    if (!res.ok) throw new Error("ESCO search failed");
    const data = await res.json();
    const item = data._embedded?.results?.[0];
    if (!item || !item.uri) return null;

    // Fetch full occupation details (description + essential skills)
    const detailUrl = `${ESCO_BASE}/resource/occupation?uri=${encodeURIComponent(item.uri)}&language=en`;
    const detailRes = await fetch(detailUrl);
    if (!detailRes.ok) return { title: item.title, desc: "", skills: [] };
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
      skillsCount: essentialSkills.length,
      skills: essentialSkills.slice(0, 8),
      uri: item.uri
    };
  } catch (e) {
    console.warn("ESCO fetch error for " + query, e);
    return null;
  }
}

async function hydrateHomeCards() {
  // Exact 6 roles on your homepage
  const targets = [
    { cardTitle: "Web Developer", query: "web developer" },
    { cardTitle: "Data Analyst", query: "data analyst" },
    { cardTitle: "AI Engineer", query: "artificial intelligence engineer" },
    { cardTitle: "UI/UX Designer", query: "user interface designer" },
    { cardTitle: "Software Engineer", query: "software developer" },
    { cardTitle: "Cybersecurity Analyst", query: "cybersecurity analyst" }
  ];

  for (const t of targets) {
    const info = await fetchEscoOccupation(t.query);
    if (!info) continue;

    // Match the card heading by text and update its description + skill badge
    document.querySelectorAll("h3").forEach(h3 => {
      if (h3.textContent.trim().toLowerCase() === t.cardTitle.toLowerCase()) {
        const descEl = h3.nextElementSibling;
        if (descEl && info.desc) {
          descEl.textContent = info.desc;
        }
        // Optional: show real ESCO essential skills count in the card footer
        const card = h3.closest("div.rounded-3xl, div.rounded-2xl, a, article") || h3.parentElement.parentElement;
        if (card && info.skillsCount) {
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