// Share totals between the home page and the quiz without storing any answers.
export let storageAvailable = true;

function totals(key, empty) {
  let session = { ...empty };
  function read() {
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
    } catch {
      storageAvailable = false;
    }
  }

  return { read, save };
}

const biodiversity = totals('quiz-biodiversity-progress', {
  completed: 0, best: 0, last: 0, attempts: 0, correct: 0,
});
const challenges = totals('quiz-quick-progress', { attempts: 0, correct: 0 });

export function getProgress() {
  // Include older Biodiversity-only challenges without rewriting past scores.
  const stats = biodiversity.read();
  const quick = challenges.read();
  stats.attempts += quick.attempts;
  stats.correct += quick.correct;
  return stats;
}

export function recordQuiz(percentage) {
  const stats = biodiversity.read();
  stats.completed++;
  stats.last = percentage;
  stats.best = Math.max(stats.best, percentage);
  biodiversity.save(stats);
}

export function recordChallenge(isCorrect) {
  const stats = challenges.read();
  stats.attempts++;
  if (isCorrect) stats.correct++;
  challenges.save(stats);
}
