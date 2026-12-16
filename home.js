import { questionDeck } from './shuffle.js';
import { multipleChoiceTemplates, shuffleArray } from './biodiversity.js';
import { getProgress, recordChallenge, storageAvailable } from './progress.js?v=2';
import { keyTerms, terms } from './cells/terms.js';
import { lists } from './chemistry/elements.js';
import { quickQuestion } from './chemistry/study.js';

const challenge = document.getElementById('challenge-dialog');
const subjectLabel = document.getElementById('challenge-subject');
const prompt = document.getElementById('prompt');
const choices = document.getElementById('choices');
const explanation = document.getElementById('explanation');
const done = document.getElementById('challenge-done');

function cellQuestion(id) {
  const term = terms[id];
  const others = shuffleArray(keyTerms.filter(key => key !== id)).slice(0, 3);
  return {
    prompt: 'Which term fits this definition?',
    clue: term.clue,
    choices: [term.name, ...others.map(key => terms[key].name)],
    answer: term.name,
    explanation: term.detail,
  };
}

// Pick the subject first so a larger question bank doesn't get more turns.
const subjects = [
  { name: 'Biodiversity', questions: multipleChoiceTemplates, prepare: question => question },
  { name: 'Cells', questions: keyTerms, prepare: cellQuestion },
  { name: 'Chemistry', questions: [...lists[1], ...lists[2]], prepare: quickQuestion },
];

for (const subject of subjects) {
  subject.deck = questionDeck('quick-' + subject.name, subject.questions, item => item.id ?? item);
}

function drawQuestion() {
  const subject = subjects[Math.floor(Math.random() * subjects.length)];
  const [item] = subject.deck.draw();
  subject.deck.mark(item);
  const question = subject.prepare(item);
  subjectLabel.textContent = subject.name;
  prompt.textContent = question.prompt;
  document.getElementById('challenge-clue').textContent = question.clue || '';
  choices.replaceChildren();
  explanation.textContent = '';
  done.hidden = true;

  for (const choice of shuffleArray(question.choices)) {
    const button = document.createElement('button');
    button.textContent = choice;
    button.addEventListener('click', () => {
      const correct = choice === question.answer;
      for (const option of choices.children) {
        option.disabled = true;
        if (option.textContent === question.answer) option.classList.add('correct');
      }
      if (!correct) button.classList.add('incorrect');
      const feedback = correct ? 'Correct! ' : 'The answer is “' + question.answer + '.” ';
      explanation.textContent = feedback + question.explanation;
      recordChallenge(correct);
      done.hidden = false;
      done.focus();
    });
    choices.appendChild(button);
  }
  challenge.showModal();
  prompt.focus();
  challenge.scrollTop = 0;
}

document.getElementById('challenge-button').addEventListener('click', drawQuestion);
done.addEventListener('click', () => challenge.close());

document.getElementById('progress-button').addEventListener('click', () => {
  const stats = getProgress();
  let hasResults = stats.completed || stats.attempts;
  for (const [subject, key] of [['cells','cells-regular-score'], ['chemistry','chemistry-score']]) {
    let scores;
    try { scores = JSON.parse(localStorage.getItem(key)); }
    catch { scores = null; }
    document.getElementById(subject+'-completed').textContent = scores?.completed || 0;
    document.getElementById(subject+'-best').textContent = scores?.completed ? scores.best + '%' : '—';
    document.getElementById(subject+'-last').textContent = scores?.completed ? scores.last + '%' : '—';
    if (scores?.completed) hasResults = true;
  }
  document.getElementById('summary').textContent = hasResults
    ? 'Your results from completed quizzes and quick challenges.'
    : 'Finish a quiz or try a quick challenge to see your first score here.';
  document.getElementById('completed').textContent = stats.completed;
  document.getElementById('best').textContent = stats.completed ? stats.best + '%' : '—';
  document.getElementById('last').textContent = stats.completed ? stats.last + '%' : '—';
  document.getElementById('quick').textContent = stats.correct + ' / ' + stats.attempts;
  document.getElementById('storage-note').textContent = storageAvailable
    ? 'Saved in this browser'
    : 'Browser storage is unavailable. Scores only last on this page.';
  document.getElementById('progress-dialog').showModal();
});
