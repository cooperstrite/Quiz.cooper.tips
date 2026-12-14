// Share totals between the home page and the quiz without storing any answers.
const key = 'quiz-biodiversity-progress';
const empty = { completed: 0, best: 0, last: 0, attempts: 0, correct: 0 };
let session = { ...empty };
export let storageAvailable = true;

export function getProgress() {
  if (storageAvailable) {
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      session = { ...empty };
      for (const field of Object.keys(empty)) {
        if (Number.isInteger(stored?.[field])) session[field] = stored[field];
      }
    } catch {
      storageAvailable = false;
    }
  }
  return { ...session };
}

function save(stats) {
  session = stats;
  try {
    localStorage.setItem(key, JSON.stringify(stats));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
}

export function recordQuiz(percentage) {
  const stats = getProgress();
  stats.completed++;
  stats.last = percentage;
  stats.best = Math.max(stats.best, percentage);
  save(stats);
}

export function recordChallenge(isCorrect) {
  const stats = getProgress();
  stats.attempts++;
  if (isCorrect) stats.correct++;
  save(stats);
}
