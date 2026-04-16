// Keywords used for simple rule-based fake news detection
const clickbaitWords = [
  "shocking",
  "unbelievable",
  "you won't believe",
  "must see",
  "secret",
  "exposed",
  "miracle",
  "guaranteed",
  "instantly",
  "click here"
];

const strongOpinionWords = [
  "totally fake",
  "complete lie",
  "propaganda",
  "scam",
  "fraud",
  "hoax"
];

function analyzeNews() {
  const textarea = document.getElementById("newsText");
  const text = textarea.value.trim();

  const labelEl = document.getElementById("predLabel");
  const barEl = document.getElementById("scoreBar");
  const scoreEl = document.getElementById("scoreValue");
  const reasonEl = document.getElementById("reasonList");

  if (!text) {
    alert("Please enter some news text first.");
    return;
  }

  // Basic features
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const exclamations = (text.match(/!/g) || []).length;
  const questionMarks = (text.match(/\?/g) || []).length;

  const upperWords = words.filter(
    (w) => w.length > 3 && w === w.toUpperCase()
  );
  const upperRatio = wordCount ? upperWords.length / wordCount : 0;

  const lowerText = text.toLowerCase();

  let clickbaitCount = 0;
  clickbaitWords.forEach((w) => {
    if (lowerText.includes(w)) clickbaitCount++;
  });

  let opinionCount = 0;
  strongOpinionWords.forEach((w) => {
    if (lowerText.includes(w)) opinionCount++;
  });

  // Scoring (0–100): higher = more likely fake
  let score = 0;
  const reasons = [];

  // Short, dramatic headlines with few words
  if (wordCount < 8) {
    score += 12;
    reasons.push("Very short headline, may be clickbait.");
  }

  // Too many exclamations or questions
  if (exclamations >= 2) {
    score += 18;
    reasons.push("Multiple exclamation marks used.");
  } else if (exclamations === 1) {
    score += 8;
    reasons.push("Uses an exclamation mark.");
  }

  if (questionMarks >= 2) {
    score += 10;
    reasons.push("Multiple question marks indicate sensational style.");
  }

  // High uppercase ratio
  if (upperRatio > 0.3) {
    score += 20;
    reasons.push(
      "Many words are in ALL CAPS, which is common in fake / spam posts."
    );
  } else if (upperRatio > 0.15) {
    score += 10;
    reasons.push("Some use of ALL CAPS words.");
  }

  // Clickbait & strong opinion words
  if (clickbaitCount > 0) {
    const points = Math.min(25, clickbaitCount * 8);
    score += points;
    reasons.push(`Contains ${clickbaitCount} clickbait-style phrase(s).`);
  }

  if (opinionCount > 0) {
    const points = Math.min(20, opinionCount * 10);
    score += points;
    reasons.push(
      `Contains ${opinionCount} strong opinion / polarising phrase(s).`
    );
  }

  // Very long & informative articles are *slightly* less likely fake
  if (wordCount > 150) {
    score -= 8;
    reasons.push(
      "Text is relatively long and detailed, which often indicates more context."
    );
  }

  // Keep score in range [0, 100]
  score = Math.max(0, Math.min(100, Math.round(score)));

  // Decide label
  let label = "Possibly Real / Unclear";
  let cssClass = "uncertain";

  if (score >= 65) {
    label = "Likely Fake News";
    cssClass = "fake";
  } else if (score <= 35) {
    label = "Likely Real News";
    cssClass = "real";
  }

  // Update UI
  labelEl.textContent = label;
  labelEl.className = "result-label " + cssClass;

  barEl.style.width = score + "%";
  scoreEl.textContent = score + "%";

  // Show reasons
  reasonEl.innerHTML = "";
  if (reasons.length === 0) {
    const li = document.createElement("li");
    li.textContent =
      "No strong fake-news signals detected. Result is based on basic heuristics only.";
    reasonEl.appendChild(li);
  } else {
    reasons.forEach((r) => {
      const li = document.createElement("li");
      li.textContent = r;
      reasonEl.appendChild(li);
    });
  }
}

// Separate functions for buttons
function loadFakeSample() {
  const textarea = document.getElementById("newsText");
  textarea.value =
    "SHOCKING NEWS! Government to deposit ₹10,00,000 into EVERY citizen's bank account TONIGHT!!! Click here now before it is removed!";
  analyzeNews();
}

function loadRealSample() {
  const textarea = document.getElementById("newsText");
  textarea.value =
    "The government announced a new financial assistance scheme for low-income families, providing targeted benefits after verification of eligibility over the next financial year.";
  analyzeNews();
}

function clearText() {
  document.getElementById("newsText").value = "";
  const labelEl = document.getElementById("predLabel");
  labelEl.textContent = "No analysis yet";
  labelEl.className = "result-label uncertain";

  document.getElementById("scoreBar").style.width = "0%";
  document.getElementById("scoreValue").textContent = "0%";

  const reasonEl = document.getElementById("reasonList");
  reasonEl.innerHTML =
    '<li>Type some text and click "Analyze News" to see the explanation.</li>';
}
