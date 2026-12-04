/*
Student Names: Zhomart Aida, Zharylkassym Assiya, Kanat Ayaulym
Student IDs: 240116035, 240116062, 240116036
Course: PED 379 - Web Programming
Section: 02p
Assignment: Midterm 2 Project
*/

# AGENTS.md — Instructions for AI assistants

This file tells any AI assistant (Claude, GitHub Copilot, etc.) how to help on the FlashLingo project for PED 379 Midterm 2.

## Project context
FlashLingo is an English vocabulary flashcard app: word search (REST API), deck, Quizlet-style exam mode, validated forms, and an AI tutor. It is a university group project that is graded, and each student must defend the code orally.

## Hard technical rules
1. Use only standard HTML5, CSS3 and vanilla ES6+ JavaScript in the browser. No Bootstrap, Tailwind, jQuery, React or other frameworks unless the instructor approves.
2. All styles go in `styles.css`. No inline `style` attributes and no inline event attributes (`onclick` etc.); use `addEventListener`.
3. Use semantic HTML (`header`, `nav`, `main`, `section`, `footer`). Every form control needs a `<label>` with matching `for` and `id`. Meaningful images need `alt`.
4. Layout with Flexbox or Grid; keep at least one mobile media query.
5. Forms: intercept with `event.preventDefault()`, validate with custom messages shown in the page, block invalid data, show a success state.
6. API calls: `fetch()`, `async/await`, `try/catch`, parse JSON, handle loading, success, empty and error states.
7. Render user or API text with `textContent` / DOM methods, never `innerHTML`.
8. The app must run without syntax errors or unhandled console errors.

## Secrets and security
- Never write API keys into source files, comments, examples or commit messages.
- Secrets and API settings live only in `.env`, which is in `.gitignore`. Only `.env.example` (no secrets) is committed.
- Never suggest committing `.env`. If a real key was committed, tell the user to revoke it.

## File conventions
- Every source file starts with the header comment (Student Names, Student IDs, Course, Section, Assignment) in the correct comment syntax for that file type.
- Consistent indentation, descriptive names, short comments only where needed.

## How the AI should behave
- Explain code in plain language so students can defend it orally; keep functions small and readable.
- Prefer small, focused changes over rewriting whole files.
- Do not invent APIs, library functions or model names; say when something must be verified in official docs.
- Test or syntax-check generated code where possible, and say what was not tested.
- Be honest about limitations (for example, `localStorage` accounts are demo only).
- Remind the group to record AI assistance in the README.md disclosure section.

## Project structure
`index.html`, `styles.css`, `app.js`, `server.js` (serves files and proxies APIs using `.env`), `package.json`, `.env.example`, `.gitignore`, `README.md`, `AGENTS.md`.
