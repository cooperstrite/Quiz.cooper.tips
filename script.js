import { questionTemplates, glossaryTerms, tipJar, fillWordChoices, shuffleArray } from './biodiversity.js';
import { recordQuiz } from './progress.js';

const startBtn = document.getElementById('start-btn');
const questionCountSelect = document.getElementById('question-count');
const statusBar = document.getElementById('status-bar');
const questionCard = document.getElementById('question-card');
const questionText = document.getElementById('question-text');
const questionContent = document.getElementById('question-content');
const nextBtn = document.getElementById('next-btn');
const feedbackCard = document.getElementById('feedback-card');
const feedbackTitle = document.getElementById('feedback-title');
const feedbackMessage = document.getElementById('feedback-message');
const continueBtn = document.getElementById('continue-btn');
const resultsCard = document.getElementById('results-card');
const resultsSummary = document.getElementById('results-summary');
const resultsTime = document.getElementById('results-time');
const resultsFacts = document.getElementById('results-facts');
const retakeBtn = document.getElementById('retake-btn');
const scoreDisplay = document.getElementById('score-display');
const questionCounter = document.getElementById('question-counter');
const progressBar = document.getElementById('progress-bar');
const glossaryTriggers = document.querySelectorAll('[data-open-glossary]');
const glossaryPanel = document.getElementById('glossary-panel');
const glossaryList = document.getElementById('glossary-list');
const glossaryDetails = document.getElementById('glossary-details');
const glossarySearchInput = document.getElementById('glossary-search');
const state = {
  questionSet: [],
  currentIndex: 0,
  score: 0,
  currentSelection: null,
  dragAssignments: {},
  clozeAssignments: {},
  startTime: null,
  endTime: null,
  elapsedMs: 0,
};

let activeGlossaryButton = null;
let activeGlossaryTerm = null;
let filteredGlossary = [...glossaryTerms];

questionCountSelect.addEventListener('change', () => {
  document.getElementById('repeat-note').hidden =
    Number(questionCountSelect.value) <= questionTemplates.length;
});

startBtn.addEventListener('click', () => {
  document.getElementById('setup').hidden = true;
  startQuiz();
});

nextBtn.addEventListener('click', () => {
  if (nextBtn.disabled) return;
  showFeedback();
});

continueBtn.addEventListener('click', () => {
  state.currentIndex += 1;
  if (state.currentIndex < state.questionSet.length) {
    showQuestion();
  } else {
    showResults();
  }
});

retakeBtn.addEventListener('click', startQuiz);
glossaryTriggers.forEach((trigger) =>
  trigger.addEventListener('click', () => glossaryPanel.showModal())
);
populateGlossary(filteredGlossary);

function startQuiz() {
  const questionTarget = Number(questionCountSelect.value);
  state.questionSet = buildQuestionSet(questionTarget);
  state.currentIndex = 0;
  state.score = 0;
  state.currentSelection = null;
  state.dragAssignments = {};
  state.clozeAssignments = {};
  state.startTime = Date.now();
  state.endTime = null;
  state.elapsedMs = 0;

  scoreDisplay.textContent = '0';
  progressBar.style.width = '0%';
  questionCounter.textContent = `Question 1 of ${state.questionSet.length}`;
  nextBtn.disabled = true;

  statusBar.classList.remove('hidden');
  questionCard.classList.remove('hidden');
  feedbackCard.classList.add('hidden');
  resultsCard.classList.add('hidden');

  showQuestion();
}

function buildQuestionSet(count) {
  const session = [];
  let pool = shuffleArray(questionTemplates);
  let iteration = 0;

  while (session.length < count) {
    if (pool.length === 0) {
      pool = shuffleArray(questionTemplates);
    }

    const template = pool.shift();
    const question = prepareQuestionTemplate(template, iteration);
    session.push(question);
    iteration += 1;
  }

  return session;
}

function prepareQuestionTemplate(template, iteration) {
  const question = { ...template };
  question.sessionId = `${template.id}-${Date.now()}-${iteration}`;

  if (question.type === 'multiple') {
    question.choices = shuffleArray(question.choices);
    question.choiceElements = [];
  }

  if (question.type === 'fill') {
    question.wordBank = buildFillWordBank(question);
  }

  if (question.type === 'cloze') {
    question.wordBank = buildClozeWordBank(question);
  }

  if (question.type === 'drag') {
    question.wordBank = shuffleArray(question.wordBank);
    question.targets = shuffleArray(question.targets);
    question.dropZoneRefs = {};
    question.tokenRefs = {};
  }

  return question;
}

function showQuestion() {
  const question = state.questionSet[state.currentIndex];

  state.currentSelection = null;
  state.dragAssignments = {};
  state.clozeAssignments = {};
  nextBtn.disabled = true;

  questionText.textContent = question.prompt;
  questionCounter.textContent = `Question ${state.currentIndex + 1} of ${
    state.questionSet.length
  }`;
  progressBar.style.width = `${
    (state.currentIndex / state.questionSet.length) * 100
  }%`;

  questionContent.innerHTML = '';
  questionCard.classList.remove('hidden');
  feedbackCard.classList.add('hidden');
  resultsCard.classList.add('hidden');

  if (question.type === 'multiple') {
    renderMultipleChoice(question);
  } else if (question.type === 'fill') {
    renderFillIn(question);
  } else if (question.type === 'cloze') {
    renderCloze(question);
  } else if (question.type === 'drag') {
    renderDragAndDrop(question);
  }
  questionText.focus();
  window.scrollTo(0, 0);
}

function renderMultipleChoice(question) {
  const list = document.createElement('div');
  list.className = 'answer-options';

  question.choices.forEach((choice, index) => {
    const item = document.createElement('button');
    item.className = 'answer';
    item.setAttribute('aria-pressed', 'false');
    item.innerHTML = `
      <span class="answer__label">${String.fromCharCode(65 + index)}</span>
      <span>${choice}</span>
    `;

    const selectHandler = () => {
      if (!feedbackCard.classList.contains('hidden')) return;
      question.choiceElements.forEach((element) => {
        element.classList.toggle('selected', element === item);
        element.setAttribute('aria-pressed', String(element === item));
      });
      state.currentSelection = choice;
      nextBtn.disabled = false;
    };

    item.addEventListener('click', selectHandler);
    question.choiceElements.push(item);
    list.appendChild(item);
  });

  questionContent.appendChild(list);
}

function renderFillIn(question) {
  const container = document.createElement('div');
  container.className = 'fill-response';

  const statement = document.createElement('p');
  statement.textContent = question.statement;

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'fill-response__input';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.placeholder = 'Type your answer';
  input.setAttribute('aria-label', 'Fill in the blank');

  const bankHint = document.createElement('p');
  bankHint.className = 'fill-response__hint';
  bankHint.textContent = 'Choose a word or type your answer.';

  const bank = document.createElement('div');
  bank.className = 'word-bank word-bank--fill';

  (question.wordBank || []).forEach((word) => {
    const chip = document.createElement('button');
    chip.className = 'token';
    chip.textContent = word;
    chip.addEventListener('click', () => {
      input.value = word;
      input.dispatchEvent(new Event('input'));
    });
    bank.appendChild(chip);
  });

  input.addEventListener('input', () => {
    const value = input.value.trim();
    state.currentSelection = value;
    for (const chip of bank.children) {
      chip.classList.toggle('token--active', normalizeAnswer(value) === normalizeAnswer(chip.textContent));
    }
    nextBtn.disabled = value.length === 0;
  });

  input.addEventListener('keydown', (event) => {
    if ((event.key === 'Enter' || event.key === 'Return') && !nextBtn.disabled) {
      event.preventDefault();
      showFeedback();
    }
  });

  container.append(statement, bankHint, bank, input);
  questionContent.appendChild(container);
}

function renderCloze(question) {
  const container = document.createElement('div');
  container.className = 'cloze';

  question.blankRefs = {};
  question.tokenRefs = {};

  const statement = document.createElement('p');
  statement.className = 'cloze__statement';

  const sentenceFragment = document.createDocumentFragment();

  question.statementParts.forEach((part) => {
    if (typeof part === 'string') {
      sentenceFragment.append(part);
    } else if (part && typeof part === 'object' && part.blankId) {
      const blank = document.createElement('button');
      blank.type = 'button';
      blank.className = 'cloze__blank';
      blank.dataset.blankId = part.blankId;
      blank.dataset.placeholder = part.placeholder || 'Select word';
      blank.textContent = part.placeholder || 'Select word';
      question.blankRefs[part.blankId] = blank;
      sentenceFragment.appendChild(blank);
    }
  });

  statement.appendChild(sentenceFragment);

  const bankHint = document.createElement('p');
  bankHint.className = 'fill-response__hint';
  bankHint.textContent = 'Word bank (click a word, then click a blank to place it)';

  const bank = document.createElement('div');
  bank.className = 'word-bank word-bank--fill';

  let activeToken = null;

  const updateSelection = () => {
    const filledIds = Object.keys(state.clozeAssignments);
    const filled = question.answers.every((blank) => filledIds.includes(blank.id));
    if (filled) {
      state.currentSelection = { ...state.clozeAssignments };
      nextBtn.disabled = false;
    } else {
      state.currentSelection = null;
      nextBtn.disabled = true;
    }
  };

  const releaseToken = (token) => {
    const assignedBlankId = token.dataset.assignedBlank;
    if (assignedBlankId) {
      const blank = question.blankRefs[assignedBlankId];
      if (blank) {
        blank.textContent = blank.dataset.placeholder || 'Select word';
        blank.classList.remove('filled');
        delete blank.dataset.tokenId;
      }
      delete state.clozeAssignments[assignedBlankId];
    }
    token.classList.remove('token--used', 'token--active');
    delete token.dataset.assignedBlank;
    activeToken = null;
    updateSelection();
  };

  const assignTokenToBlank = (token, blank) => {
    if (token.dataset.assignedBlank === blank.dataset.blankId) {
      releaseToken(token);
      return;
    }

    if (token.dataset.assignedBlank) {
      releaseToken(token);
    }

    if (blank.dataset.tokenId) {
      const previousToken = question.tokenRefs[blank.dataset.tokenId];
      if (previousToken) {
        releaseToken(previousToken);
      }
    }

    blank.textContent = token.dataset.value;
    blank.classList.add('filled');
    blank.dataset.tokenId = token.dataset.tokenId;

    token.classList.add('token--used');
    token.classList.remove('token--active');
    token.dataset.assignedBlank = blank.dataset.blankId;

    state.clozeAssignments[blank.dataset.blankId] = token.dataset.value;
    activeToken = null;
    updateSelection();
  };

  Object.entries(question.blankRefs).forEach(([blankId, blank]) => {
    blank.addEventListener('click', () => {
      if (activeToken) {
        assignTokenToBlank(activeToken, blank);
      } else if (blank.dataset.tokenId) {
        const existingToken = question.tokenRefs[blank.dataset.tokenId];
        if (existingToken) {
          releaseToken(existingToken);
        }
      }
    });
  });

  question.wordBank.forEach((value, index) => {
    const token = document.createElement('button');
    token.type = 'button';
    token.className = 'token token--choice';
    token.textContent = value;
    token.dataset.value = value;
    token.dataset.tokenId = `${question.sessionId}-choice-${index}`;

    token.addEventListener('click', () => {
      if (token.dataset.assignedBlank) {
        releaseToken(token);
        return;
      }

      if (activeToken && activeToken !== token) {
        activeToken.classList.remove('token--active');
      }

      if (token.classList.contains('token--active')) {
        token.classList.remove('token--active');
        activeToken = null;
      } else {
        token.classList.add('token--active');
        activeToken = token;
      }
    });

    question.tokenRefs[token.dataset.tokenId] = token;
    bank.appendChild(token);
  });

  container.append(statement, bankHint, bank);
  questionContent.appendChild(container);

  updateSelection();
}

function renderDragAndDrop(question) {
  const wrapper = document.createElement('div');
  wrapper.className = 'drag-drop';

  const instructions = document.createElement('p');
  instructions.textContent = 'Drag words from the bank or click to match them to each description. Click a matched word to return it.';

  const wordBank = document.createElement('div');
  wordBank.className = 'word-bank';

  const dropZones = document.createElement('div');
  dropZones.className = 'drop-zones';

  let activeToken = null;

  const updateSelection = () => {
    const filled = question.targets.every(
      (target) => !!state.dragAssignments[target.id]
    );
    if (filled) {
      state.currentSelection = { ...state.dragAssignments };
      nextBtn.disabled = false;
    } else {
      state.currentSelection = null;
      nextBtn.disabled = true;
    }
  };

  const releaseToken = (token) => {
    const assignedTarget = token.dataset.assignedTarget;
    if (assignedTarget) {
      const targetInfo = question.dropZoneRefs[assignedTarget];
      if (targetInfo) {
        targetInfo.target.textContent = 'Drop answer here';
        targetInfo.target.classList.remove('filled');
        delete targetInfo.target.dataset.tokenId;
      }
      delete state.dragAssignments[assignedTarget];
    }
    token.classList.remove('token--used', 'token--active');
    delete token.dataset.assignedTarget;
    updateSelection();
  };

  const assignTokenToZone = (token, zone) => {
    if (token.classList.contains('token--used')) {
      if (token.dataset.assignedTarget === zone.dataset.targetId) {
        releaseToken(token);
        return;
      }
      releaseToken(token);
    }

    const targetInfo = question.dropZoneRefs[zone.dataset.targetId];
    if (!targetInfo) return;

    if (targetInfo.target.dataset.tokenId) {
      const previousToken = question.tokenRefs[targetInfo.target.dataset.tokenId];
      if (previousToken) {
        releaseToken(previousToken);
      }
    }

    targetInfo.target.textContent = token.dataset.value;
    targetInfo.target.dataset.tokenId = token.dataset.tokenId;
    targetInfo.target.classList.add('filled');

    token.classList.add('token--used');
    token.classList.remove('token--active');
    token.dataset.assignedTarget = zone.dataset.targetId;

    state.dragAssignments[zone.dataset.targetId] = token.dataset.value;
    updateSelection();
  };

  question.wordBank.forEach((value, index) => {
    const token = document.createElement('button');
    token.type = 'button';
    token.className = 'token';
    token.textContent = value;
    token.draggable = true;
    token.dataset.value = value;
    token.dataset.tokenId = `${question.sessionId}-token-${index}`;

    token.addEventListener('click', () => {
      if (token.classList.contains('token--used')) {
        releaseToken(token);
        return;
      }
      if (activeToken && activeToken !== token) {
        activeToken.classList.remove('token--active');
      }
      token.classList.toggle('token--active');
      activeToken = token.classList.contains('token--active') ? token : null;
    });

    token.addEventListener('dragstart', (event) => {
      if (token.classList.contains('token--used')) {
        event.preventDefault();
        return;
      }
      token.classList.add('token--active');
      activeToken = token;
      event.dataTransfer.setData('text/plain', token.dataset.tokenId);
      event.dataTransfer.effectAllowed = 'move';
    });

    token.addEventListener('dragend', () => {
      token.classList.remove('token--active');
      activeToken = null;
    });

    question.tokenRefs[token.dataset.tokenId] = token;
    wordBank.appendChild(token);
  });

  question.targets.forEach((target) => {
    const zone = document.createElement('button');
    zone.className = 'drop-zone';
    zone.dataset.targetId = target.id;

    const label = document.createElement('span');
    label.className = 'drop-zone__label';
    label.textContent = target.label;

    const holder = document.createElement('span');
    holder.className = 'drop-zone__target';
    holder.textContent = 'Drop answer here';

    zone.append(label, holder);
    dropZones.appendChild(zone);

    zone.addEventListener('dragover', (event) => {
      event.preventDefault();
      zone.classList.add('drag-over');
    });

    zone.addEventListener('dragleave', () => {
      zone.classList.remove('drag-over');
    });

    zone.addEventListener('drop', (event) => {
      event.preventDefault();
      zone.classList.remove('drag-over');
      const tokenId = event.dataTransfer.getData('text/plain');
      const token = question.tokenRefs[tokenId];
      if (token) {
        assignTokenToZone(token, zone);
      }
    });

    zone.addEventListener('click', () => {
      if (activeToken) {
        assignTokenToZone(activeToken, zone);
        activeToken = null;
      } else if (holder.dataset.tokenId) {
        releaseToken(question.tokenRefs[holder.dataset.tokenId]);
      }
    });

    question.dropZoneRefs[target.id] = {
      zone,
      target: holder,
    };
  });

  wordBank.addEventListener('dragover', (event) => {
    event.preventDefault();
  });

  wordBank.addEventListener('drop', (event) => {
    event.preventDefault();
    const tokenId = event.dataTransfer.getData('text/plain');
    const token = question.tokenRefs[tokenId];
    if (token) {
      releaseToken(token);
    }
  });

  wrapper.append(instructions, wordBank, dropZones);
  questionContent.appendChild(wrapper);
}

function showFeedback() {
  const question = state.questionSet[state.currentIndex];
  const evaluation = evaluateQuestion(question);

  if (evaluation.isCorrect) state.score += 1;
  feedbackTitle.textContent = evaluation.isCorrect ? 'Correct!' : 'Not quite';
  feedbackTitle.classList.toggle('incorrect', !evaluation.isCorrect);
  progressBar.style.width = ((state.currentIndex + 1) / state.questionSet.length) * 100 + '%';
  feedbackMessage.textContent = evaluation.message;
  scoreDisplay.textContent = state.score.toString();

  questionCard.classList.add('hidden');
  feedbackCard.classList.remove('hidden');

  continueBtn.textContent = state.currentIndex === state.questionSet.length - 1
    ? 'See results'
    : 'Next question';
  feedbackTitle.focus();
  window.scrollTo(0, 0);
}

function evaluateQuestion(question) {
  if (question.type === 'multiple') {
    const selected = state.currentSelection;
    const isCorrect = selected === question.answer;
    const message = isCorrect
      ? question.explanation
      : `The correct answer is "${question.answer}". ${question.explanation}`;

    return { isCorrect, message };
  }

  if (question.type === 'fill') {
    const response = (state.currentSelection || '').trim();
    const normalizedResponse = normalizeAnswer(response);
    const acceptable = [
      question.answer,
      ...(question.acceptableAnswers || []),
    ]
      .map(normalizeAnswer)
      .filter(Boolean);

    const isCorrect = acceptable.includes(normalizedResponse);
    const message = isCorrect
      ? question.explanation
      : `The correct word is "${question.answer}". ${question.explanation}`;

    return { isCorrect, message };
  }

  if (question.type === 'cloze') {
    const isCorrect = question.answers.every((blank) => {
      const response = state.clozeAssignments[blank.id] || '';
      const normalized = normalizeAnswer(response);
      const acceptable = [blank.answer, ...(blank.acceptable || [])]
        .map(normalizeAnswer)
        .filter(Boolean);
      return acceptable.includes(normalized);
    });
    const correctSequence = question.answers
      .map((blank) => blank.answer)
      .join(', ');
    const message = isCorrect
      ? question.explanation
      : `Correct order: ${correctSequence}. ${question.explanation}`;

    return { isCorrect, message };
  }

  if (question.type === 'drag') {
    const assignments = state.currentSelection || {};
    const isCorrect = question.targets.every(
      (target) => assignments[target.id] === target.answer
    );
    let message = question.explanation;
    if (!isCorrect) {
      const corrections = question.targets
        .map((target) => `${target.label} → ${target.answer}`)
        .join('. ');
      message = `Correct matches: ${corrections}. ${question.explanation}`;
    }

    return { isCorrect, message };
  }

  return { isCorrect: false, message: 'Unknown question type.' };
}

function showResults() {
  statusBar.classList.remove('hidden');
  questionCard.classList.add('hidden');
  feedbackCard.classList.add('hidden');
  resultsCard.classList.remove('hidden');
  progressBar.style.width = '100%';
  if (!state.endTime) {
    state.endTime = Date.now();
  }
  if (state.startTime) {
    state.elapsedMs = Math.max(0, state.endTime - state.startTime);
  } else {
    state.elapsedMs = 0;
  }
  if (resultsTime) {
    const formattedDuration = formatDuration(state.elapsedMs);
    resultsTime.textContent = `You completed the quiz in ${formattedDuration}.`;
  }

  const total = state.questionSet.length;
  const score = state.score;
  const percentage = Math.round((score / total) * 100);
  recordQuiz(percentage);

  const summary = percentage === 100 ? 'Perfect score!' :
    percentage >= 80 ? 'Great work!' : 'Keep practicing to improve your score.';
  resultsSummary.textContent = `You scored ${score} out of ${total} (${percentage}%). ${summary}`;
  document.getElementById('results-heading').focus();
  window.scrollTo(0, 0);

  resultsFacts.innerHTML = '';
  const selectedTips = pickRandomTips(3);
  selectedTips.forEach((tip) => {
    const item = document.createElement('li');
    item.textContent = tip;
    resultsFacts.appendChild(item);
  });
}

function formatDuration(durationMs) {
  if (!durationMs || durationMs <= 0) {
    return '0 seconds';
  }

  const totalSeconds = Math.floor(durationMs / 1000);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  const parts = [];
  if (hours > 0) {
    parts.push(`${hours} ${hours === 1 ? 'hour' : 'hours'}`);
  }
  if (minutes > 0) {
    parts.push(`${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`);
  }
  if (seconds > 0 || parts.length === 0) {
    parts.push(`${seconds} ${seconds === 1 ? 'second' : 'seconds'}`);
  }

  return parts.join(' ');
}

function pickRandomTips(count) {
  const available = [...tipJar];
  const chosen = [];
  while (chosen.length < count && available.length > 0) {
    const index = Math.floor(Math.random() * available.length);
    chosen.push(available.splice(index, 1)[0]);
  }
  return chosen;
}

function populateGlossary(entries = glossaryTerms) {
  if (!glossaryList) return;
  glossaryList.innerHTML = '';

  if (!entries.length) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'glossary__empty';
    emptyMessage.textContent = 'No matching words yet. Adjust your search.';
    glossaryList.appendChild(emptyMessage);
    activeGlossaryButton = null;
    activeGlossaryTerm = null;
    renderGlossaryDetails();
    return;
  }

  let firstButton = null;
  let firstEntry = null;
  let matchedButton = null;
  let matchedEntry = null;

  entries.forEach((entry, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'glossary-term-btn';
    button.textContent = entry.term;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => selectGlossaryTerm(entry, button));
    glossaryList.appendChild(button);

    if (index === 0) {
      firstButton = button;
      firstEntry = entry;
    }

    if (entry.term === activeGlossaryTerm) {
      matchedButton = button;
      matchedEntry = entry;
    }
  });

  if (matchedButton && matchedEntry) {
    selectGlossaryTerm(matchedEntry, matchedButton);
  } else if (firstButton && firstEntry) {
    selectGlossaryTerm(firstEntry, firstButton);
  } else {
    renderGlossaryDetails();
  }
}

function selectGlossaryTerm(entry, button) {
  if (!button || !glossaryDetails) return;

  if (activeGlossaryButton && activeGlossaryButton !== button) {
    activeGlossaryButton.classList.remove('glossary-term-btn--active');
    activeGlossaryButton.setAttribute('aria-pressed', 'false');
  }

  activeGlossaryButton = button;
  activeGlossaryTerm = entry.term;
  button.classList.add('glossary-term-btn--active');
  button.setAttribute('aria-pressed', 'true');
  renderGlossaryDetails(entry);
}

function handleGlossarySearch(event) {
  const rawValue = event.target?.value || '';
  const query = normalizeAnswer(rawValue);

  if (!query) {
    filteredGlossary = [...glossaryTerms];
  } else {
    filteredGlossary = glossaryTerms.filter(({ term }) =>
      matchesGlossaryTerm(term, query)
    );
  }

  populateGlossary(filteredGlossary);
}

function matchesGlossaryTerm(term, query) {
  const normalizedTerm = normalizeAnswer(term);
  if (!query) return true;
  if (normalizedTerm.startsWith(query)) return true;

  return normalizedTerm
    .split(' ')
    .some((part) => part && part.startsWith(query));
}

function renderGlossaryDetails(entry) {
  if (!glossaryDetails) return;

  if (!entry) {
    glossaryDetails.innerHTML = '';
    const prompt = document.createElement('p');
    prompt.className = 'glossary__definition';
    prompt.textContent =
      'Choose a word button to see its definition and examples.';
    glossaryDetails.appendChild(prompt);
    return;
  }

  glossaryDetails.innerHTML = '';

  const title = document.createElement('h3');
  title.textContent = entry.term;

  const definition = document.createElement('p');
  definition.className = 'glossary__definition';
  definition.textContent = entry.definition;

  glossaryDetails.append(title, definition);

  if (entry.examples && entry.examples.length > 0) {
    const label = document.createElement('strong');
    label.textContent = 'Examples';

    const list = document.createElement('ul');
    list.className = 'glossary__examples';

    entry.examples.forEach((example) => {
      const item = document.createElement('li');
      item.className = 'glossary__example';
      item.textContent = example;
      list.appendChild(item);
    });

    glossaryDetails.append(label, list);
  }
}

function buildFillWordBank(question) {
  const normalizedAnswer = normalizeAnswer(question.answer);
  const bank = new Map();
  bank.set(normalizedAnswer, question.answer);

  shuffleArray(fillWordChoices).forEach((word) => {
    if (bank.size >= 10) return;
    const normalizedWord = normalizeAnswer(word);
    if (!normalizedWord || bank.has(normalizedWord)) return;
    bank.set(normalizedWord, word);
  });

  while (bank.size < 10) {
    const filler = `eco-${Math.floor(Math.random() * 900 + 100)}`;
    const normalizedFiller = normalizeAnswer(filler);
    if (!bank.has(normalizedFiller)) {
      bank.set(normalizedFiller, filler);
    }
  }

  return shuffleArray(Array.from(bank.values()).slice(0, 10));
}

function buildClozeWordBank(question) {
  const bank = new Map();

  (question.answers || []).forEach((blank) => {
    const acceptable = [blank.answer, ...(blank.acceptable || [])];
    acceptable.forEach((entry) => {
      const normalized = normalizeAnswer(entry);
      if (normalized && !bank.has(normalized)) {
        bank.set(normalized, blank.answer);
      }
    });
  });

  shuffleArray(fillWordChoices).forEach((word) => {
    if (bank.size >= 10) return;
    const normalizedWord = normalizeAnswer(word);
    if (!normalizedWord || bank.has(normalizedWord)) return;
    bank.set(normalizedWord, word);
  });

  while (bank.size < 10) {
    const filler = `eco-${Math.floor(Math.random() * 900 + 100)}`;
    const normalizedFiller = normalizeAnswer(filler);
    if (!bank.has(normalizedFiller)) {
      bank.set(normalizedFiller, filler);
    }
  }

  return shuffleArray(Array.from(bank.values()).slice(0, 10));
}

function normalizeAnswer(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
if (glossarySearchInput) {
  glossarySearchInput.addEventListener('input', handleGlossarySearch);
}
