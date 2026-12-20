"use strict";
const $ = id => document.getElementById(id);
const STORAGE = "nederlands_flashcards_v1";
let words = [], session = [], index = 0, revealed = false;
let progress = loadProgress();
function loadProgress() {
  try { const data = JSON.parse(localStorage.getItem(STORAGE)); return data && typeof data === "object" ? data : {}; }
  catch { return {}; }
}
function saveProgress() {
  try { localStorage.setItem(STORAGE, JSON.stringify(progress)); }
  catch { /* private browsing can disable storage */ }
}
function fisherYates(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function statusFor(word) { return progress[word.id] || {}; }
function matches(word) {
  const mode = $("mode").value, record = statusFor(word), q = $("search").value.trim().toLocaleLowerCase();
  if (mode === "missed" && record.rating !== "missed") return false;
  if (mode === "unseen" && record.rating) return false;
  if (mode === "starred" && !record.starred) return false;
  return !q || `${word.en} ${word.nl}`.toLocaleLowerCase().includes(q);
}
function newSession() {
  let candidates = fisherYates(words.filter(matches));
  const limit = $("limit").value;
  if (limit !== "all") candidates = candidates.slice(0, Number(limit));
  session = candidates; index = 0; revealed = false; render();
}
function stats() {
  const records = words.map(statusFor);
  $("total").textContent = words.length.toLocaleString("en-US");
  $("known").textContent = records.filter(r=>r.rating === "known").length;
  $("missed").textContent = records.filter(r=>r.rating === "missed").length;
  $("seen").textContent = records.filter(r=>!!r.rating).length;
}
function render() {
  stats();
  const noWords = !session.length;
  $("study").hidden = noWords; $("empty").hidden = !noWords;
  $("position").textContent = noWords ? "No matching cards" : `Card ${index + 1} of ${session.length}`;
  $("sessionMode").textContent = $("mode").selectedOptions[0].textContent;
  $("progress").style.width = noWords ? "0%" : `${(index / session.length) * 100}%`;
  if (noWords) return;
  const word = session[index], record = statusFor(word);
  $("cardLabel").textContent = revealed ? "NEDERLANDS ✳" : "ENGLISH → ?";
  $("flashcard").classList.toggle("is-flipped", revealed);
  $("cardWord").textContent = revealed ? word.nl : word.en;
  $("hint").textContent = revealed ? "Lekker! Now rate yourself below ↓" : "Tap to flip. No peeking! 👀";
  $("flashcard").setAttribute("aria-label", revealed ? "Show English prompt" : "Reveal Dutch answer");
  $("good").disabled = $("again").disabled = !revealed;
  $("speak").disabled = !("speechSynthesis" in window);
  $("star").disabled = false;
  $("star").textContent = record.starred ? "★ Saved" : "☆ Save word";
  $("previous").disabled = index === 0;
  $("skip").textContent = index === session.length - 1 ? "Finish ↗" : "Skip →";
}
function flip() { if (!session.length) return; revealed = !revealed; render(); }
function move(step) {
  if (!session.length) return;
  if (index + step >= session.length) { newSession(); return; }
  index = Math.max(0,index + step); revealed = false; render();
}
function rate(rating) {
  if (!revealed || !session.length) return;
  const word = session[index]; progress[word.id] = {...statusFor(word),rating,reviewedAt:Date.now()};
  saveProgress(); move(1);
}
function star() {
  if (!session.length) return;
  const word = session[index]; progress[word.id] = {...statusFor(word),starred:!statusFor(word).starred};
  saveProgress(); render();
}
function pronounce() {
  if (!session.length || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(session[index].nl);
  utterance.lang = "nl-NL"; utterance.rate = 0.85;
  window.speechSynthesis.speak(utterance);
}
$("newSession").addEventListener("click",newSession);
$("mode").addEventListener("change",newSession);
$("limit").addEventListener("change",newSession);
$("search").addEventListener("input",newSession);
$("flashcard").addEventListener("click",flip);
$("good").addEventListener("click",()=>rate("known"));
$("again").addEventListener("click",()=>rate("missed"));
$("speak").addEventListener("click",pronounce);
$("star").addEventListener("click",star);
$("previous").addEventListener("click",()=>move(-1));
$("skip").addEventListener("click",()=>move(1));
$("reset").addEventListener("click",()=>{
  if (!confirm("Delete all saved review results and starred words in this browser?")) return;
  progress = {}; saveProgress(); newSession();
});
document.addEventListener("keydown",e=>{
  const tag = document.activeElement?.tagName;
  if (["INPUT","SELECT","TEXTAREA"].includes(tag) || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.code === "Space") {e.preventDefault();flip();}
  else if (e.key === "1") rate("missed");
  else if (e.key === "2") rate("known");
  else if (e.key.toLowerCase() === "s") pronounce();
  else if (e.key === "ArrowLeft") move(-1);
  else if (e.key === "ArrowRight") move(1);
});
fetch("words.json").then(r=>{if(!r.ok) throw new Error(`HTTP ${r.status}`);return r.json();})
  .then(data=>{words=data;newSession();})
  .catch(err=>{
    $("study").hidden=true; $("empty").hidden=false;
    $("empty").innerHTML="<h2>Vocabulary couldn't be loaded.</h2><p>Use a local web server or GitHub Pages rather than opening index.html directly.</p>";
    $("position").textContent="Load failed"; console.error(err);
  });
