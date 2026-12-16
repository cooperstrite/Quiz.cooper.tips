import { shuffle, questionDeck } from '../shuffle.js';
import { elements, byNumber, lists, aliases, families } from './elements.js';
import { spellingChecker } from '../spelling.js';
export { shuffle };

const { gradeSpelling } = spellingChecker(e =>
  aliases[e.number] ? [e.name, aliases[e.number]] : [e.name]);

const memory = new Map();
export let storageAvailable = true;
export function read(key, fallback) {
  if (memory.has(key)) return memory.get(key);
  try { return JSON.parse(localStorage.getItem('chemistry-' + key)) ?? fallback; }
  catch { storageAvailable = false; return fallback; }
}
export function save(key, value) {
  try {
    if (value === null) localStorage.removeItem('chemistry-' + key);
    else localStorage.setItem('chemistry-' + key, JSON.stringify(value));
    memory.delete(key);
  } catch {
    storageAvailable = false;
    memory.set(key, value);
  }
}

export function elementPool(scope) {
  return lists[scope].map(byNumber);
}

export function searchElements(text, pool = elements) {
  const q = text.trim().toLowerCase();
  if (!q) return pool;
  if (/^#?\d+$/.test(q)) return pool.filter(e => e.number === Number(q.replace('#','')));
  const match = e => e.symbol.toLowerCase() === q || e.name.toLowerCase() === q;
  return pool.filter(e => match(e) || e.name.toLowerCase().includes(q) || aliases[e.number]?.includes(q)
    || e.symbol.toLowerCase().startsWith(q)).sort((a,b) => Number(match(b))-Number(match(a)));
}

export function quickQuestion(number) {
  const element = byNumber(number);
  const scope = lists[1].includes(number) ? 1 : lists[2].includes(number) ? 2 : 3;
  const others = shuffle(elementPool(scope).filter(e => e.number !== number)).slice(0,3);
  return {
    prompt: `Which element has the symbol ${element.symbol}?`,
    choices: [element.name, ...others.map(e => e.name)],
    answer: element.name,
    explanation: `${element.name} has ${number} ${number===1?'proton':'protons'}. ${element.detail}`,
  };
}

export const answerModes = { choice: 'Multiple choice', write: 'Write it', mixed: 'Mix both' };

// Older saved quizzes and settings used a single write flag.
export function savedMode(saved) {
  if (saved?.mode !== undefined) return Object.hasOwn(answerModes, saved.mode) ? saved.mode : null;
  if (typeof saved?.write === 'boolean') return saved.write ? 'write' : 'choice';
  return null;
}

export const types = {
  name: 'Name the element', symbol: 'Give the symbol', number: 'Atomic number',
  clue: 'Use a definition', locate: 'Find on the table',
};
export const prompts = {
  name: e => 'Which element has this symbol?',
  symbol: e => `What is the symbol for ${e.name.toLowerCase()}?`,
  number: e => `What is the atomic number of ${e.name.toLowerCase()}?`,
  clue: e => 'Which element fits this definition?',
  locate: e => `Find ${e.name.toLowerCase()} on the table.`,
};
export const answerText = (format, e) => format === 'number' ? String(e.number) :
  ['symbol','locate'].includes(format) ? e.symbol : e.name;

const elementsForQuiz = scope => questionDeck('chemistry-list-' + scope, lists[scope]);
const promptsForElement = (scope, number, formats) =>
  questionDeck('chemistry-' + scope + '-' + number + '-' + formats.join('-'), formats);

export function markQuestion(round) {
  const q = round.questions[round.position];
  if (round.review || q.shown) return;
  elementsForQuiz(round.scope).mark(q.number);
  if (round.formats) promptsForElement(round.scope, q.number, round.formats).mark(q.format);
  q.shown = true;
}

// Store element IDs and the presentation order so an interrupted quiz can
// be resumed with the same options. Every target occurs once per full round.
export function makeRound({ scope, count, formats, write, mode = write ? 'write' : 'choice', review }) {
  const pool = lists[scope];
  const targets = review ? shuffle(pool.filter(n => review.includes(n))).slice(0,count)
    : elementsForQuiz(scope).draw(Math.min(count, pool.length));
  const selected = Object.keys(types).filter(t => formats.includes(t));
  if (!selected.length || !targets.length) throw new Error('Choose elements and a question type.');
  let rotation = [];
  // Table selections don't use up a turn in the alternation.
  let typeNext = mode === 'write' || (mode === 'mixed' && Math.random() < .5);
  const questions = targets.map(number => {
    if (!rotation.length) rotation = shuffle(selected);
    const format = review ? rotation.pop() : promptsForElement(scope, number, selected)
      .draw(selected.length).find(type => rotation.includes(type));
    if (!review) rotation.splice(rotation.indexOf(format), 1);
    const choices = typeNext || format==='locate' ? [] :
      shuffle([number,...shuffle(pool.filter(n => n!==number)).slice(0,3)]);
    if (mode === 'mixed' && format !== 'locate') typeNext = !typeNext;
    return { number, format, choices };
  });
  return { scope:String(scope), questions, formats:selected, mode, answers:[], review:Boolean(review), position:0 };
}

export function validRound(round) {
  const mode = savedMode(round);
  if (!mode || !['1','2','3'].includes(round.scope)) return false;
  const { questions, position, answers, scope, formats } = round;
  if (formats !== undefined && (!Array.isArray(formats) || !formats.length ||
      new Set(formats).size !== formats.length || !formats.every(f => Object.hasOwn(types,f)))) return false;
  if (!Array.isArray(questions) || !Array.isArray(answers) || !Number.isInteger(position) ||
     position < 0 || position >= questions.length || (position !== answers.length && position + 1 !== answers.length)) return false;
  const belongs = number => lists[scope].includes(number);
  return questions.every(q => {
    if (!q || !belongs(q.number) || !Object.hasOwn(types,q.format) || !Array.isArray(q.choices)) return false;
    if (q.format === 'locate') return q.choices.length === 0;
    if (!q.choices.length) return mode !== 'choice';
    return mode !== 'write' && q.choices.length === 4 && q.choices.includes(q.number) && q.choices.every(belongs);
  }) && answers.every(a => a && typeof a.text==='string' && typeof a.correct==='boolean');
}

export function grade(q, value) {
  const e = byNumber(q.number);
  const text = value.trim();
  const target = answerText(q.format,e);
  const lower = text.toLowerCase();
  if (q.format==='number') return { text, correct:/^\d+$/.test(text) && Number(text)===e.number };
  if (['symbol','locate'].includes(q.format)) {
    return { text, correct:text===target, capitalization:lower===target.toLowerCase() && text!==target };
  }
  if (q.choices?.length) return { text, correct: text === target };
  const { correct, spelling } = gradeSpelling(e, text, elements);
  return { text, correct, typo: correct && Boolean(spelling) };
}

export function explain(q, answer) {
  const e = byNumber(q.number);
  const other = elements.find(item => answerText(q.format,item)===answer.text && item.number!==e.number);
  const main = q.format==='number' ?
    `${e.name} has ${e.number} ${e.number===1?'proton':'protons'} in its nucleus. The proton count is the atomic number.` :
    q.format==='locate' ? `${e.symbol} is in period ${e.period}${e.group?', group '+e.group:', in the '+families[e.family].toLowerCase()+' row'}.` :
    `${e.name} (${e.symbol}) is element ${e.number}.`;
  const contrast = answer.capitalization ? 'Only the first letter of an element symbol is uppercase. ' :
    other && !answer.correct ? `${other.name} has symbol ${other.symbol} and atomic number ${other.number}. ` : '';
  return contrast + main + ' ' + e.detail;
}

export function record(scope, number, correct) {
  const progress = read('progress-'+scope,{});
  const prev = progress[number];
  const streak = correct ? Math.min(2,(prev?.streak || 0)+1) : 0;
  progress[number] = { streak, attempts:(prev?.attempts || 0)+1 };
  save('progress-'+scope,progress);
  return streak;
}

export function finishRound(round) {
  const right = round.answers.filter(a => a.correct).length;
  const percent = Math.round(100 * right / round.questions.length);
  if (!round.review) {
    for (const key of ['score','score-'+round.scope]) {
      const stats = read(key,{});
      save(key,{last:percent,best:Math.max(stats.best || 0,percent),completed:(stats.completed || 0)+1});
    }
  }
  save('round',null);
  return { right, percent };
}
