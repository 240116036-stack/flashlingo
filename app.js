/*
Student Names: [Full names]
Student IDs: [Student IDs]
Course: PED 379 — Web Programming
Section: [Section number]
Assignment: Midterm 2 Project
*/
const PAGES = ["home", "login", "register", "search", "deck", "exam", "create", "settings"];
const PROTECTED = ["search", "deck", "exam", "create", "settings"];

const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.error(e); } },
};

let session = store.get("fl_session", null); // email of the logged-in user
let deck = [];
let current = null; // word shown in search preview
let page = "home";

/* ---------- Validation helper ---------- */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function validate(prefix, rules) {
  const vals = {};
  let ok = true;
  for (const [name, rule] of Object.entries(rules)) {
    const input = $(prefix + "-" + name);
    vals[name] = input.type === "password" ? input.value : input.value.trim();
    const msg = rule(vals[name], vals);
    $(prefix + "-" + name + "-error").textContent = msg;
    input.classList.toggle("invalid", Boolean(msg));
    if (msg) ok = false;
  }
  return ok ? vals : null;
}

/* ---------- Accounts (localStorage, demo only) ---------- */
async function hashPassword(email, password) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(email + ":" + password));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function loadDeck() { deck = session ? store.get("fl_deck_" + session, []) : []; }
function saveDeck() { store.set("fl_deck_" + session, deck); }

function startSession(email) {
  session = email;
  store.set("fl_session", email);
  loadDeck();
  location.hash = "#search";
  route();
}

$("reg-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const v = validate("reg", {
    name: (x) => (/^[A-Za-z\u0400-\u04FF][A-Za-z\u0400-\u04FF '-]{1,39}$/.test(x) ? "" : "Name must be 2–40 letters."),
    email: (x) => (EMAIL.test(x) ? "" : "Enter a valid email, e.g. name@example.com."),
    password: (x) => (x.length >= 8 && /\d/.test(x) ? "" : "Password needs 8+ characters and a digit."),
    confirm: (x, all) => (x === all.password ? "" : "Passwords do not match."),
  });
  if (!v) return;
  const users = store.get("fl_users", {});
  const email = v.email.toLowerCase();
  if (users[email]) { $("reg-email-error").textContent = "This email is already registered."; return; }
  let pw;
  try {
    pw = await hashPassword(email, v.password);
  } catch (err) {
    console.error(err);
    $("reg-email-error").textContent = "Registration needs a secure connection (https or localhost).";
    return;
  }
  users[email] = { name: v.name, pw };
  store.set("fl_users", users);
  event.target.reset();
  startSession(email);
});

$("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  $("login-msg").textContent = "";
  const v = validate("login", {
    email: (x) => (EMAIL.test(x) ? "" : "Enter a valid email."),
    password: (x) => (x ? "" : "Enter your password."),
  });
  if (!v) return;
  const email = v.email.toLowerCase();
  const user = store.get("fl_users", {})[email];
  let hash;
  try {
    hash = await hashPassword(email, v.password);
  } catch (err) {
    console.error(err);
    $("login-msg").textContent = "Login needs a secure connection (https or localhost).";
    return;
  }
  if (!user || user.pw !== hash) {
    $("login-msg").textContent = "Wrong email or password.";
    return;
  }
  event.target.reset();
  startSession(email);
});

$("logout").addEventListener("click", () => {
  session = null;
  store.set("fl_session", null);
  deck = [];
  location.hash = "#home";
  route();
});

/* ---------- Router ---------- */
function route() {
  let target = location.hash.slice(1) || "home";
  if (!PAGES.includes(target)) target = "home";
  if (PROTECTED.includes(target) && !session) { location.hash = "#login"; return; }
  if ((target === "login" || target === "register") && session) { location.hash = "#search"; return; }
  page = target;
  document.querySelectorAll("[data-page]").forEach((s) => { s.hidden = s.dataset.page !== page; });
  document.querySelectorAll("[data-auth]").forEach((s) => { s.hidden = s.dataset.auth === "user" ? !session : Boolean(session); });
  document.querySelectorAll("nav a").forEach((a) => {
    const active = a.getAttribute("href") === "#" + page || (a.id === "auth-link" && ["login", "register", "settings"].includes(page));
    if (active) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  const user = session ? store.get("fl_users", {})[session] : null;
  $("auth-text").textContent = session ? "Account" : "Log in";
  $("auth-link").setAttribute("href", session ? "#settings" : "#login");
  if (user) { $("account-name").textContent = user.name; $("account-email").textContent = session; }
  if (page === "deck") renderDeck();
  if (page === "settings") renderStats();
  if (page === "exam") startExam(shuffle(deck));
  document.title = "FlashLingo — " + page;
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

/* ---------- Dictionary search: loading, success, empty, error ---------- */
function setStatus(msg, isError = false) {
  $("status").textContent = msg;
  $("status").classList.toggle("is-error", isError);
}

async function searchWord(word) {
  setStatus("Loading…");
  $("result").hidden = true;
  try {
    // The dictionary URL lives in .env; server.js forwards the request (see server.js)
    const response = await fetch("/api/define/" + encodeURIComponent(word));
    if (response.status === 503) { setStatus("Dictionary is not set up. Add DICTIONARY_API_URL to the .env file and restart the server.", true); return; }
    if (response.status === 404) {
      const body = await response.json().catch(() => null);
      if (body && body.title) { setStatus("No results for “" + word + "”. Check the spelling and try again."); return; }
      throw new Error("NO_SERVER");
    }
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    const entry = data[0];
    if (!entry || !entry.meanings || !entry.meanings.length || !entry.meanings[0].definitions.length) {
      setStatus("No definitions found for “" + word + "”.");
      return;
    }
    showResult(entry);
    setStatus("");
  } catch (err) {
    console.error(err);
    setStatus(err.message === "NO_SERVER"
      ? "Search works only when the app is started with: node server.js"
      : "Could not reach the dictionary. Check your connection and search again.", true);
  }
}

function showResult(entry) {
  const meaning = entry.meanings[0];
  const def = meaning.definitions[0];
  const phonetic = entry.phonetic || (entry.phonetics.find((p) => p.text) || {}).text || "";
  current = { term: entry.word, definition: def.definition, example: def.example || "", partOfSpeech: meaning.partOfSpeech };
  const box = $("result");
  box.replaceChildren(el("h3", current.term), el("p", [current.partOfSpeech, phonetic].filter(Boolean).join(" · ")), el("p", current.definition));
  if (current.example) box.append(el("p", "Example: " + current.example));
  const add = el("button", "Add to deck");
  add.addEventListener("click", () => { add.textContent = addCard(current) ? "Added" : "Already in deck"; add.disabled = true; });
  box.append(add);
  box.hidden = false;
}

$("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const word = $("word-input").value.trim();
  if (!/^[A-Za-z][A-Za-z'-]*$/.test(word)) {
    $("word-error").textContent = "Enter one English word using letters only.";
    $("word-input").classList.add("invalid");
    return;
  }
  $("word-error").textContent = "";
  $("word-input").classList.remove("invalid");
  searchWord(word.toLowerCase());
});

/* ---------- Progress stats ---------- */
const LEVELS = [
  { min: 0, code: "Pre-A1", name: "Starter" },
  { min: 500, code: "A1", name: "Beginner" },
  { min: 1000, code: "A2", name: "Elementary" },
  { min: 2000, code: "B1", name: "Intermediate" },
  { min: 3500, code: "B2", name: "Upper-intermediate" },
  { min: 5000, code: "C1", name: "Advanced" },
  { min: 8000, code: "C2", name: "Proficient" },
];

// Learned words are remembered even if the card is deleted later.
function setLearned(term, on) {
  const key = "fl_learned_" + session;
  const list = store.get(key, []).filter((t) => t !== term.toLowerCase());
  if (on) list.push(term.toLowerCase());
  store.set(key, list);
}

function renderStats() {
  const learned = store.get("fl_learned_" + session, []).length;
  let idx = 0;
  LEVELS.forEach((l, i) => { if (learned >= l.min) idx = i; });
  const next = LEVELS[idx + 1];
  $("stat-learned").textContent = learned;
  $("stat-deck").textContent = deck.length;
  $("stat-level").textContent = LEVELS[idx].code;
  $("stat-level-name").textContent = LEVELS[idx].name;
  $("stat-next").textContent = next
    ? (next.min - learned) + " more learned words to reach " + next.code + "."
    : "You reached the top level. Great work!";
}

/* ---------- Deck (saved per user) ---------- */
function addCard(card) {
  if (deck.some((c) => c.term.toLowerCase() === card.term.toLowerCase())) return false;
  deck.push({ ...card, learned: false });
  saveDeck();
  renderDeck();
  return true;
}

function renderDeck() {
  const list = $("cards");
  list.replaceChildren();
  deck.forEach((card, i) => {
    const li = el("li", "", "card " + (card.learned ? "learned" : "learning"));
    li.append(el("span", card.learned ? "Learned" : "Learning", "badge"), el("h3", card.term, "card-term"));
    if (card.partOfSpeech) li.append(el("p", card.partOfSpeech, "card-pos"));
    li.append(el("p", card.definition, "card-def"));
    if (card.example) li.append(el("p", "“" + card.example + "”", "card-example"));

    const toggle = el("button", card.learned ? "Still learning" : "Mark as learned", card.learned ? "btn-outline" : "btn-orange");
    toggle.type = "button";
    toggle.addEventListener("click", () => {
      card.learned = !card.learned;
      setLearned(card.term, card.learned);
      saveDeck();
      renderDeck();
    });
    const del = el("button", "Delete", "link-btn");
    del.type = "button";
    del.setAttribute("aria-label", "Delete card: " + card.term);
    del.addEventListener("click", () => { deck.splice(i, 1); saveDeck(); renderDeck(); });
    li.append(toggle, del);
    list.append(li);
  });
  const learned = deck.filter((c) => c.learned).length;
  $("progress").textContent = "Learned " + learned + " of " + deck.length;
  $("deck-empty").hidden = deck.length > 0;
  $("exam-cta").hidden = deck.length === 0;
}

$("card-form").addEventListener("submit", (event) => {
  event.preventDefault();
  $("form-success").textContent = "";
  const v = validate("card", {
    term: (x) => (/^[A-Za-z][A-Za-z '-]{1,29}$/.test(x) ? "" : "Term must be 2–30 letters."),
    definition: (x) => (x.length >= 5 ? "" : "Definition must be at least 5 characters."),
  });
  if (!v) return;
  if (!addCard({ term: v.term, definition: v.definition, example: "", partOfSpeech: "" })) {
    $("card-term-error").textContent = "This word is already in your deck.";
    return;
  }
  event.target.reset();
  $("form-success").textContent = "Card saved to your deck.";
});

/* ---------- Exam mode (Quizlet-style flashcards) ---------- */
let exam = { queue: [], i: 0, known: 0, missed: [] };

function shuffle(list) {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function startExam(cards) {
  exam = { queue: cards, i: 0, known: 0, missed: [] };
  renderExam();
}

function renderExam() {
  const total = exam.queue.length;
  const finished = total > 0 && exam.i >= total;
  $("exam-empty").hidden = total > 0;
  $("exam-play").hidden = total === 0 || finished;
  $("exam-done").hidden = !finished;

  if (finished) {
    $("exam-score").textContent = "You knew " + exam.known + " of " + total + " cards.";
    $("exam-retry-missed").hidden = exam.missed.length === 0;
    $("exam-retry-missed").textContent = "Study missed cards (" + exam.missed.length + ")";
    return;
  }
  if (total === 0) return;

  const card = exam.queue[exam.i];
  $("exam-count").textContent = "Card " + (exam.i + 1) + " of " + total;
  $("exam-bar").max = total;
  $("exam-bar").value = exam.i;
  $("exam-card").classList.remove("flipped");
  $("exam-front").textContent = card.term;
  const back = $("exam-back");
  back.replaceChildren();
  if (card.partOfSpeech) back.append(el("span", card.partOfSpeech, "card-pos"));
  back.append(el("span", card.definition, "exam-def"));
  if (card.example) back.append(el("span", "“" + card.example + "”", "card-example"));
}

function answerExam(knew) {
  const card = exam.queue[exam.i];
  if (!card) return;
  card.learned = knew;
  setLearned(card.term, knew);
  saveDeck();
  if (knew) exam.known++; else exam.missed.push(card);
  exam.i++;
  renderExam();
}

$("exam-card").addEventListener("click", () => $("exam-card").classList.toggle("flipped"));
$("exam-know").addEventListener("click", () => answerExam(true));
$("exam-dont").addEventListener("click", () => answerExam(false));
$("exam-shuffle").addEventListener("click", () => startExam(shuffle(deck)));
$("exam-restart").addEventListener("click", () => startExam(shuffle(deck)));
$("exam-retry-missed").addEventListener("click", () => startExam(shuffle(exam.missed)));

/* ---------- Gemini AI tutor (available on every page) ---------- */
async function askGemini(prompt) {
  // The key lives in .env on the server (server.js); the browser never sees it.
  const response = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  if (response.status === 503) throw new Error("NO_KEY");
  if (response.status === 404) throw new Error("NO_SERVER");
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body && body.error ? body.error : "HTTP " + response.status);
  }
  const data = await response.json();
  return data.text || "";
}

function aiContext() {
  const words = deck.map((c) => c.term).join(", ") || "none yet";
  const looked = current ? " Last searched word: " + current.term + "." : "";
  return "You are a friendly English tutor inside a flashcard app. Answer briefly. The user is on the '" + page + "' page. Words in their deck: " + words + "." + looked;
}

$("ai-open").addEventListener("click", () => { $("ai-panel").hidden = !$("ai-panel").hidden; });
$("ai-close").addEventListener("click", () => { $("ai-panel").hidden = true; });
document.querySelectorAll("[data-prompt]").forEach((b) => b.addEventListener("click", () => { $("ai-prompt").value = b.dataset.prompt; }));

$("ai-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const question = $("ai-prompt").value.trim();
  const out = $("ai-output");
  if (question.length < 3) { out.textContent = "Type a question first."; return; }
  out.textContent = "Thinking…";
  try {
    const answer = await askGemini(aiContext() + "\nUser: " + question);
    out.textContent = answer || "The AI returned an empty answer. Try rephrasing.";
  } catch (err) {
    console.error(err);
    if (err.message === "NO_KEY") out.textContent = "AI is not set up. Add GEMINI_API_KEY to the .env file and restart the server (see README).";
    else if (err.message === "NO_SERVER") out.textContent = "AI works only when the app is started with: node server.js";
    else out.textContent = "AI request failed (" + err.message + "). Check your key and connection.";
  }
});

loadDeck();
route();