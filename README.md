# FlashLingo

**Course:** PED 379 — Web Programming | **Assignment:** Midterm 2 Project
**Group:** [Full names and IDs of all members] | **Section:** [Section number]

## Project concept
FlashLingo is a web app for students who learn English vocabulary. A user creates an account, searches any English word, saves it as a flashcard, tracks learned words, and practices the deck in an exam mode similar to Quizlet. An AI tutor (Gemini) can quiz the user on the saved words.

**Target users:** students learning English (levels A1–C2).

## Features
- **Home, Login, Register, Search, Deck, Exam, Create, Account** pages (single-page navigation with `location.hash`).
- **Registration and login forms** with custom client-side validation (name, email format, password rules, matching passwords).
- **Word search** through a REST API with loading, success, empty-result and error states.
- **Deck:** each card shows the word with its definition and example below; mark as learned or delete.
- **Exam mode:** flip cards one by one, answer "I know it" / "Don't know yet", see the score and retry missed cards.
- **Create a card** form with validation and a success message.
- **Progress stats** and an estimated level based on learned words.
- **AI tutor** (Gemini) available on every page.
- **Responsive design:** Flexbox/Grid layout, bottom navigation on mobile (media query at 700px).

## Tech stack
- HTML5 (semantic elements), CSS3 (`styles.css`), vanilla ES6+ JavaScript (`app.js`).
- `server.js`: a small dependency-free Node.js server that serves the app and keeps API settings in `.env`.
- No Bootstrap, Tailwind, jQuery or other frameworks.

## Project structure
```
project-root/
├── index.html
├── styles.css
├── app.js
├── server.js
├── package.json
├── .env.example
├── .gitignore
├── README.md
└── AGENTS.md
```

## Setup instructions
Requirements: Node.js 18 or newer.

1. Clone the repository and open the project folder.
2. Copy `.env.example` to `.env`:
   ```
   cp .env.example .env
   ```
3. Open `.env` and paste your Gemini API key after `GEMINI_API_KEY=` (the dictionary URL is already filled in).
4. Start the app:
   ```
   node server.js
   ```
5. Open http://localhost:3000. Restart the server after every change to `.env`.

Without a Gemini key everything works except the AI tutor, which shows an "AI is not set up" message.

## API information
| API | Purpose | Key needed | Configured in |
|-----|---------|-----------|---------------|
| [Free Dictionary API](https://dictionaryapi.dev/) | Definitions, part of speech, examples | No | `DICTIONARY_API_URL` in `.env` |
| Google Gemini API | AI tutor | Yes | `GEMINI_API_KEY` in `.env` |

The browser calls `fetch()` on our own server (`/api/define/<word>` and `/api/ai`). The server reads `.env` and forwards the request, so secrets never reach the browser or GitHub. The response is parsed as JSON and rendered with DOM methods (`textContent`, never `innerHTML`). Requests use `async/await` with `try/catch`.

## Security
- `.env` is listed in `.gitignore`; only `.env.example` (no secrets) is committed.
- `server.js` serves only three whitelisted files, so `.env` cannot be downloaded.
- Passwords are hashed with SHA-256 and stored in `localStorage`. **This is a demo only**; real apps need a backend with salted, slow password hashing.

## Design
Canva design: [paste Canva link here]

## Group members and individual roles
| Member | Student ID | Role |
|--------|-----------|------|
| [Name 1] | [ID] | [e.g. Canva design, HTML/CSS] |
| [Name 2] | [ID] | [e.g. validation, forms, accounts] |
| [Name 3] | [ID] | [e.g. API integration, exam mode, README] |

Individual contributions are verified by the GitHub commit history.

## Live application
Not deployed. The app requires `node server.js` because API settings are kept in `.env`.

## AI disclosure
> Edit this section so it matches exactly what your group did. It must be honest and detailed.

AI tools used: **Claude (Anthropic)** [and GitHub Copilot, if used].

| Area | What the AI did | What the group did |
|------|-----------------|--------------------|
| Planning | Suggested the page structure and feature list; reviewed the code against the Midterm 2 requirements | [Chose the concept, approved the plan] |
| Design | Suggested card layout and colours from our Canva design | [Created the Canva design] |
| HTML/CSS | Wrote and revised markup and styles (deck cards, exam flip card, responsive layout) | [Reviewed, tested, adjusted] |
| JavaScript | Wrote and revised validation, router, API calls, deck, exam mode and the AI tutor | [Reviewed, tested, can explain every function] |
| Server and security | Wrote `server.js`, `.env` handling and `.gitignore` | [Reviewed and tested] |
| Documentation | Drafted README.md and AGENTS.md | [Edited and completed] |

All members reviewed, tested and can explain and modify every part of the code.

## Known limitations
- Accounts and decks are stored in the browser (`localStorage`) and are not synced between devices.
- Login and registration need a secure context (https or localhost) because they use `crypto.subtle`.
