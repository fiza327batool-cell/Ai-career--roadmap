# AI Career Roadmap

An intelligent, dynamic web application that helps users choose any career (built-in or custom, tech or non-tech), analyze their skill gaps using AI, follow a phased learning roadmap, and track their progress in real time.

## Features

- **Dynamic AI Career Search (`explore.html`):** Choose from built-in careers or type any custom role (e.g., *Mobile App Developer*, *Electrical Engineer*, *Security Analyst*). Custom searches are saved in `localStorage` and automatically grouped into matching categories (`Engineering`, `Analytics`, `Intelligence`, `Design`, `Architecture`, `Security`).
- **AI-Powered Skill Gap Analysis (`analysis.html` + `ai.php`):** Uses a secure PHP backend proxy to the Google Gemini API (with automatic model fallbacks and a 503 high-demand fallback handler) to generate match scores, matched skills, prioritized skill gaps (`Critical`, `Important`, `Nice to have`), and practical projects.
- **Interactive Phased Roadmap (`roadmap.html`):** Organizes skill gaps and AI-generated projects into clear phases (*Foundations*, *Core Skills*, *Level Up*, *Projects & Job-Ready*) with curated learning links and task checkboxes.
- **Progress Tracking & Cloud Sync (`progress.html` + `progress-data.js`):** Tracks overall completion percentage, skills acquired, phases completed, remaining weeks, and earned badges, synced between `localStorage` and Firebase Firestore.

## Project Structure

```text
Ai-career--roadmap/
├── index.html             # Landing page
├── explore.html           # Step 1: Career selection, custom AI search & auto-categorization
├── skills.html            # Step 2: Current skills input
├── analysis.html          # Step 3: Skill match & AI-powered gap analysis
├── roadmap.html           # Step 4: Phased learning roadmap & projects
├── progress.html          # Learning progress dashboard
├── progress-data.js       # Dynamic progress calculation & cloud sync
├── state.js               # Shared client-side state helper
├── ai.php                 # Backend proxy to Gemini API (gitignored for security)
├── firebase-config.js     # Firebase initialization
└── firestore-service.js   # Firestore read/write helpers