# AI Career Roadmap

A web app that helps you pick a job, check which skills you are missing, and learn them with a step by step roadmap.

Live site: https://aicareerroadmap.vercel.app

## Features

- **Job search** using ESCO data, for tech and non-tech jobs.
- **Skills input** with quick add for the chosen job, or read them from a PDF CV.
- **Skill gap analysis** showing a match score and missing skills.
- **Roadmap** in phases, with progress tracking and PDF download.
- **AI learning steps** for each skill (Cloudflare Workers AI).
- **Video lessons**: 4 steps per skill with YouTube videos. Half of each video must be watched before the skill can be ticked.
- **Ask me chat** for questions about your career and roadmap.
- **Certificate** after finishing the roadmap, saved in your profile.
- **Accounts**: sign up, log in, password reset, profile photo and saved data (Firebase).
- **Dark theme**.

## Built with

- HTML, Tailwind CSS and JavaScript
- Firebase Authentication and Firestore
- Cloudflare Worker (AI and YouTube Data API)
- ESCO API for jobs and skills
- PDF.js for reading CVs
- Vercel for hosting

## Main files

| File | What it does |
|---|---|
| index.html | Home page |
| explore.html, esco-jobs.js | Search and choose a job |
| skills.html, cv.js, job-skills.js | Add skills or upload a CV |
| analysis.html | Skill gap analysis |
| roadmap.html | Roadmap |
| ai.js, videos.js, chat.js | AI steps, video lessons and chat |
| progress.html, progress-data.js | Progress page |
| certificate.html | Certificate |
| profile.html, login.html, signup.html | Account pages |
| sync.js, firebase-config.js | Login menu and saving data |
| theme.js | Dark theme and shared page fixes |

## Running it

Open the project in VS Code and use Live Server, or visit the live site. Videos usually do not play if you just double click the HTML file.

The YouTube key is stored as a secret in the Cloudflare Worker, not in this repository.

## Limitations

- AI answers can be wrong, so check important details.
- The free AI and YouTube limits are small and reset daily.
- The certificate is based on progress recorded in the browser, so it is not an official qualification.
