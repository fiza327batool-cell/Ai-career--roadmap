async function generateAICareerAnalysis(role, skills = []) {
  const res = await fetch("ai.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role, skills })
  });

  if (!res.ok) {
    throw new Error("AI analysis request failed");
  }

  const data = await res.json();
  if (data.error) {
    throw new Error(data.error);
  }

  // Save in the exact format analysis.html, roadmap.html & progress.html already expect
  localStorage.setItem("acr_analysis", JSON.stringify(data));
  if (typeof Store !== "undefined") Store.set("acr_analysis", data);
  if (typeof syncToCloud === "function") syncToCloud("acr_analysis", data);

  return data;
}