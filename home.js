import { multipleChoiceTemplates, shuffleArray } from './biodiversity.js';
import { getProgress, recordChallenge, storageAvailable } from './progress.js';

import { diagram } from './cells/art.js';

document.getElementById('cell-thumbnail').src = diagram('animal');

const challenge = document.getElementById('challenge-dialog');
const prompt = document.getElementById('prompt');
const choices = document.getElementById('choices');
const explanation = document.getElementById('explanation');
const another = document.getElementById('another');
let remaining = [];

function drawQuestion() {
  if (!remaining.length) remaining = [...multipleChoiceTemplates];
  const index = Math.floor(Math.random() * remaining.length);
  const [question] = remaining.splice(index, 1);
  prompt.textContent = question.prompt;
  choices.replaceChildren();
  explanation.textContent = '';
  another.hidden = true;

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
      another.hidden = false;
      another.focus();
    });
    choices.appendChild(button);
  }
  if (!challenge.open) challenge.showModal();
  prompt.focus();
  challenge.scrollTop = 0;
}

document.getElementById('challenge-button').addEventListener('click', drawQuestion);
another.addEventListener('click', drawQuestion);

document.getElementById('progress-button').addEventListener('click', () => {
  const stats = getProgress();
  let cells;
  try { cells=JSON.parse(localStorage.getItem('cells-regular-score')); }
  catch { cells=null; }
  document.getElementById('cells-completed').textContent = cells?.completed || 0;
  document.getElementById('cells-best').textContent = cells?.completed ? cells.best + '%' : '—';
  document.getElementById('cells-last').textContent = cells?.completed ? cells.last + '%' : '—';
  document.getElementById('summary').textContent = stats.completed || cells?.completed
    ? 'Your results from completed quizzes and quick challenges.'
    : 'Finish a quiz to see your first score here.';
  document.getElementById('completed').textContent = stats.completed;
  document.getElementById('best').textContent = stats.completed ? stats.best + '%' : '—';
  document.getElementById('last').textContent = stats.completed ? stats.last + '%' : '—';
  document.getElementById('quick').textContent = stats.correct + ' / ' + stats.attempts;
  document.getElementById('storage-note').textContent = storageAvailable
    ? 'Saved in this browser'
    : 'Browser storage is unavailable. Scores only last on this page.';
  document.getElementById('progress-dialog').showModal();
});
