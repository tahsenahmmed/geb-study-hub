# GEB Study Hub

A responsive study workspace for **Genetic Engineering & Biotechnology** students, built with a calm olive-glass interface.

**Live site:** https://tahsenahmmed.github.io/geb-study-hub/

## Pages
- `index.html` — interactive dashboard, learning KPIs, subject progress, and next steps
- `courses.html` — five subjects with topic checklists and progress tracking
- `notes.html` — searchable, course-filtered revision notes
- `flashcards.html` — flashcard practice with spaced-repetition ratings (Again, Hard, Good, Easy)
- `quiz.html` — randomized MCQ practice with instant feedback and explanations
- `planner.html` — daily checklist and Pomodoro focus/break timer

## Features
- Responsive layout with a mobile bottom navigation bar
- Light/dark theme with system preference support
- Global search across courses, notes, and flashcards (`Ctrl + K`)
- Local progress tracking and quiz performance indicators
- Daily flashcard due counter and review scheduling
- JSON export/import for transferring or restoring study progress
- Installable Progressive Web App with offline caching for core study pages
- No external JavaScript libraries or build tools required

## Run locally
Keep the files in the same folder and open `index.html` in a modern browser. For full PWA and offline functionality, serve the folder over localhost or HTTPS.

## Persistence and backups
Study progress is stored in browser local storage on the current device/browser. It does not automatically sync between devices. Use the **Backup** and **Import** controls to export or restore a JSON backup.

## Deployment
The site is published with GitHub Pages from the root of the `main` branch.
