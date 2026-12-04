# FlashLingo

**Course:** PED 379 - Web Programming 
**Assignment:** Midterm 2 Project
**Group:** Zhomart Aida (240116035), Zharylkassym Assiya (240116062), Kanat Ayaulym (240116036) 
**Section:** 02p
**Repository:** https://github.com/240116036-stack/flashlingo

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

1. Clone the repository and open the project folder:
   ```
   git clone https://github.com/240116036-stack/flashlingo.git
   cd flashlingo
   ```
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
Canva design: https://canva.link/8zxzniz65enkkf6


## Group members and individual roles
| Member | Student ID | Role | Main files / functions |
|--------|-----------|------|------------------------|
| Zhomart Aida | 240116035 | Canva design, HTML structure, CSS, responsive layout | `index.html`, `styles.css` |
| Zharylkassym Assiya | 240116062 | Form validation, registration and login, navigation (router), create-card form | `validate()`, account forms, `route()`, card form in `app.js` |
| Kanat Ayaulym | 240116036 | API integration, Node server, deck, exam mode, AI tutor, repository setup | `server.js`, `.env.example`, `searchWord()`, deck, exam and AI code in `app.js` |

## Individual contributions
Each member is responsible for explaining and defending the parts listed above. Contributions are verified by the GitHub commit history.

- **Zhomart Aida:** [describe what you did, e.g. created the Canva design, wrote the page layout and styles, tested the mobile view]
- **Zharylkassym Assiya:** [describe what you did, e.g. wrote the validation rules, tested all forms with invalid input, checked page protection]
- **Kanat Ayaulym:** [describe what you did, e.g. set up the repository and `.env`, connected the dictionary and Gemini APIs, tested search, deck and exam]

> Note on version control: the first version of the project was uploaded to GitHub in one initial commit from one laptop. Later changes were committed by each member from their own GitHub account. [Edit this note so it matches exactly what your group did.]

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
| Git and GitHub | Explained how to create the repository, commit and push | [Created the repository and pushed the code] |

All members reviewed, tested and can explain and modify every part of the code.

## Known limitations
- Accounts and decks are stored in the browser (`localStorage`) and are not synced between devices.
- Login and registration need a secure context (https or localhost) because they use `crypto.subtle`.
- The AI tutor depends on the Gemini service and may show an error (for example HTTP 503) when the service is busy.