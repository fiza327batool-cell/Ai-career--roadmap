# AI Career Roadmap

AI Career Roadmap is a cloud-synced, web-based application that helps users identify skill gaps, explore career paths, and follow a personalized, step-by-step learning roadmap to reach their career goals.

## Features

- **Cloud-Synced User Profiles & Progress** — Powered by Firebase Authentication and Cloud Firestore so user profiles (`email`, `name`) and roadmap progress (`acr_progress`) sync across devices in real time.
- **Interactive Career Exploration** — Browse career paths (`explore.html`) with role details, categories, and quick selection. *(Expanding to AI-powered custom career search so users can generate roadmaps for any role — tech or non-tech.)*
- **Skill Gap Analysis** — Compares a user's current skills against target role requirements (`skills.html` → `analysis.html`) with weighted priorities (`Critical`, `Important`, `Nice to have`).
- **Phased Learning Roadmap** — Structured roadmap (`roadmap.html`) organized into *Foundations*, *Core Skills*, *Level Up*, and *Projects & Job-Ready* phases with curated learning links, interactive task checklists, and estimated timelines.
- **Live Progress Dashboard** — Real-time dashboard (`progress.html`) tracking overall completion percentage, skills acquired, completed phases, active roadmap summary, skill breakdown tabs (*Acquired*, *Learning*, *Remaining*), and achievements.
- **Consistent Navigation** — Unified header and footer navigation across core pages with direct access to **My Progress** from both the navbar and the roadmap view.

## Tech Stack

- **Frontend:** HTML5, CSS3, Tailwind CSS (CDN), Vanilla JavaScript
- **Backend / Cloud:** Firebase v10.12.2 (Compat SDK) — Authentication & Cloud Firestore
- **AI Integration *(in progress)*:** PHP proxy (`ai.php`) connecting to the Gemini API for dynamic, real-time skill gap analysis and custom roadmaps
- **Local Server:** XAMPP (Apache / PHP)

## Project Structure

```text
Ai-career--roadmap/
├── index.html              # Landing page
├── login.html              # User authentication
├── explore.html            # Career selection
├── skills.html             # User skills input
├── analysis.html           # Skill gap analysis
├── roadmap.html            # Interactive phased roadmap with task tracking
├── progress.html           # Live cloud-synced progress dashboard
├── progress-data.js        # Hydrates progress.html from Firestore/local state
├── state.js                # Shared client state helper
├── firebase-config.js      # Firebase initialization
├── firestore-service.js    # Real-time Firestore read/write sync hooks
├── ai.php                  # Local Gemini API proxy (gitignored — keep API key private)
└── README.md