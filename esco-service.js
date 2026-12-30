// esco-service.js — 100% Dynamic ESCO API Powered Career Cards (No API key needed)
const ESCO_BASE = "https://ec.europa.eu/esco/api";

// Sirf search queries hain jo ESCO database se real occupations pull karti hain
const ESCO_QUERIES = [
  { query: "web developer", badge: "Engineering", badgeStyle: "bg-secondary-fixed/50 text-secondary" },
  { query: "data analyst", badge: "Analytics", badgeStyle: "bg-primary-fixed/50 text-primary" },
  { query: "artificial intelligence engineer", badge: "Intelligence", badgeStyle: "bg-primary text-on-primary", featured: true },
  { query: "user interface designer", badge: "Design", badgeStyle: "bg-tertiary-fixed/50 text-tertiary" },
  { query: "software developer", badge: "Architecture", badgeStyle: "bg-secondary-fixed/50 text-secondary" },
  { query: "ICT security specialist", badge: "Security", badgeStyle: "bg-error-container text-on-error-container" }
];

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
    if (!detailRes.ok) return null;
    const detail = await detailRes.json();

    const title = detail.title || item.title || query;
    const rawDesc =
      detail.description?.en?.literal ||
      item.description?.en?.literal ||
      "Official ESCO standardized occupation profile.";

    const essentialSkills = (detail._links?.hasEssentialSkill || [])
      .map(s => s.title)
      .filter(Boolean);

    return {
      title: title.charAt(0).toUpperCase() + title.slice(1),
      desc: rawDesc.length > 105 ? rawDesc.slice(0, 102) + "..." : rawDesc,
      skillsCount: essentialSkills.length,
      topSkills: essentialSkills.slice(0, 3),
      uri: item.uri
    };
  } catch (e) {
    console.warn("ESCO fetch error for " + query, e);
    return null;
  }
}

function buildCardHTML(info, meta) {
  const safeTitle = info.title.replace(/'/g, "\\'");
  const cardBg = meta.featured
    ? "bg-gradient-to-b from-surface-container-lowest via-surface-container-low to-surface-container-lowest border-primary/40 shadow-md hover:shadow-2xl relative overflow-hidden"
    : "bg-surface-container-lowest/90 border-outline-variant/30 shadow-sm hover:shadow-xl";

  const skillsHtml = info.topSkills
    .map(
      skill =>
        `<span class="px-2 py-0.5 rounded-md bg-surface-container text-on-surface-variant font-label-telemetry text-[10px] truncate max-w-[140px]" title="${skill}">${skill}</span>`
    )
    .join("");

  return `
    <a href="explore.html"
       onclick="try{Store.set('role','${safeTitle}');localStorage.setItem('selectedRole','${safeTitle}');}catch(e){}"
       class="p-6 rounded-3xl ${cardBg} backdrop-blur-md border hover:border-primary/50 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
      ${meta.featured ? '<div class="absolute -right-8 -top-8 w-28 h-28 bg-primary/10 rounded-full blur-xl pointer-events-none"></div>' : ""}
      <div class="space-y-3">
        <div class="flex items-center justify-between gap-2">
          <span class="px-2.5 py-1 rounded-full ${meta.badgeStyle} font-label-telemetry text-[11px] uppercase tracking-wider">${meta.badge}</span>
          <span class="font-label-telemetry text-[10px] text-primary uppercase font-bold">ESCO Live</span>
        </div>
        <h3 class="font-headline-sm text-headline-sm text-on-surface">${info.title}</h3>
        <p class="font-body-sm text-body-sm text-on-surface-variant">${info.desc}</p>
        ${skillsHtml ? `<div class="flex flex-wrap gap-1.5 pt-1">${skillsHtml}</div>` : ""}
      </div>
      <div class="mt-6 pt-4 border-t border-surface-container flex items-center justify-between">
        <span class="font-label-sm text-label-sm text-on-surface font-semibold">${info.skillsCount} ESCO Skills</span>
        <span class="font-label-md text-label-md text-primary flex items-center gap-1">Explore →</span>
      </div>
    </a>
  `;
}

async function renderEscoSection() {
  const section = document.getElementById("careers");
  if (!section) return;
  const grid = section.querySelector(".grid");
  if (!grid) return;

  // Loading state dikhayein jab tak ESCO API se data aa raha hai
  grid.innerHTML = ESCO_QUERIES.map(
    () => `
      <div class="p-6 rounded-3xl bg-surface-container-lowest/70 border border-outline-variant/30 animate-pulse space-y-4">
        <div class="flex justify-between">
          <div class="h-5 w-20 bg-surface-variant rounded-full"></div>
          <div class="h-4 w-16 bg-surface-variant rounded"></div>
        </div>
        <div class="h-6 w-2/3 bg-surface-variant rounded"></div>
        <div class="h-12 w-full bg-surface-variant rounded"></div>
        <div class="pt-4 border-t border-surface-container flex justify-between">
          <div class="h-4 w-24 bg-surface-variant rounded"></div>
          <div class="h-4 w-16 bg-surface-variant rounded"></div>
        </div>
      </div>
    `
  ).join("");

  const results = await Promise.all(
    ESCO_QUERIES.map(async meta => {
      const info = await fetchEscoOccupation(meta.query);
      return info ? { info, meta } : null;
    })
  );

  const valid = results.filter(Boolean);
  if (valid.length === 0) {
    grid.innerHTML = `<p class="col-span-full text-center text-on-surface-variant py-8">Unable to load live ESCO occupations right now. Please refresh.</p>`;
    return;
  }

  grid.innerHTML = valid.map(({ info, meta }) => buildCardHTML(info, meta)).join("");
}

document.addEventListener("DOMContentLoaded", renderEscoSection);