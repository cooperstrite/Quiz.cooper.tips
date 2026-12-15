import { lists, byNumber, families } from './elements.js';
import { explore, speaker, icon } from './table.js';
import { playPronunciation, stopSpeech } from '../pronunciation.js';
import { read, save, storageAvailable, shuffle, elementPool, validRound } from './study.js';
import { practice } from './quiz.js';

const root = document.getElementById('activity');
const sheet = document.getElementById('sheet');
let cleanup;
const currentScope = () => ['1','2','3'].includes(read('list')) ? read('list') : '1';

function dialog(title, body) {
  sheet.innerHTML = `<form method="dialog"><button class="close" aria-label="Close">×</button></form>
    <h2 id="sheet-title">${title}</h2>${body}`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}

function listPicker(host, scope, change) {
  host.innerHTML = `<div class="set-heading line"><h3>Study list</h3>
    <button class="text-btn preview-set" aria-haspopup="dialog">View elements ${icon('right')}</button></div>
    <div class="sets" role="group" aria-label="Study list">
      ${Object.keys(lists).map(key => `<button data-list="${key}" aria-pressed="${key===scope}">
        <b>List ${key}</b><span>${key==='3'?'All 118 elements':'20 elements'}</span></button>`).join('')}
    </div>`;
  host.querySelectorAll('[data-list]').forEach(b => b.onclick = () => {
    if (scope===b.dataset.list) return;
    save('list',b.dataset.list);
    change(b.dataset.list);
    root.querySelector('[data-list][aria-pressed=true]').focus({preventScroll:true});
  });
  host.querySelector('.preview-set').onclick = () => {
    dialog('List '+scope+' · '+lists[scope].length+' elements', `<p>In flashcard order. Select a name to explore it.</p>
      <ol class="element-list">${elementPool(scope).map(e => `<li><a href="#table/${e.number}">
        <b class="tag ${e.family}">${e.symbol}</b>${e.name}</a></li>`).join('')}</ol>`);
  };
}

function cards(scope=currentScope(), deck=lists[scope]) {
  let index = 0, flipped = false;
  const repeat = [];
  root.innerHTML = `<section class="panel activity-panel cards">
    <div class="line"><h2>Flashcards</h2><button class="subtle shuffle">${icon('random')} Shuffle</button></div>
    <div class="picker"></div>
    <div class="study-area"></div>
  </section>`;
  listPicker(root.querySelector('.picker'), scope, id => cards(id));
  const area = root.querySelector('.study-area');
  const shuffleButton = root.querySelector('.shuffle');
  shuffleButton.onclick = () => {
    deck = [...deck.slice(0,index),...shuffle(deck.slice(index))];
    render();
  };

  function render(focus) {
    stopSpeech();
    const e = byNumber(deck[index]);
    flipped = false;
    area.innerHTML = `<div class="line card-count"><span>Card ${index+1} of ${deck.length}</span>
        <span>${repeat.length} to revisit</span></div>
      <button class="flash" aria-label="${e.symbol}. Show the element name" aria-pressed="false">
        <span class="question-face"><span class="flash-symbol">${e.symbol}</span>
        <span>What element is this?</span><small>${icon('flip')} Flip card</small></span>
        <span class="answer-face" hidden>
          <span class="tag ${e.family}">${e.symbol} · ${e.number} · ${families[e.family]}</span>
          <strong>${e.name}</strong><span>${e.clue}</span><span>${e.detail}</span>
        </span>
      </button>
      <div class="line rating" hidden>
        <button class="subtle repeat">Study again</button>
        ${speaker(e)}
        <button class="action got">Got it ${icon('check')}</button>
      </div>
      <div class="caption" id="voice-notice" role="status" hidden></div>
      <p class="caption flip-note">Flip the card, then mark it for review or move on. Flashcards don’t change your quiz score.</p>`;
    const flash = area.querySelector('.flash');
    flash.onclick = () => {
      stopSpeech();
      area.querySelector('#voice-notice').hidden = true;
      flipped = !flipped;
      flash.setAttribute('aria-pressed',flipped);
      flash.setAttribute('aria-label',flipped ? e.name+'. '+e.clue+' '+e.detail+' Show the symbol' : e.symbol+'. Show the element name');
      flash.querySelector('.question-face').hidden = flipped;
      flash.querySelector('.answer-face').hidden = !flipped;
      area.querySelector('.rating').hidden = !flipped;
      area.querySelector('.flip-note').hidden = flipped;
    };
    area.querySelector('.repeat').onclick = () => advance(true);
    area.querySelector('.got').onclick = () => advance(false);
    if (focus) flash.focus({preventScroll:true});
  }
  function advance(revisit) {
    stopSpeech();
    if (revisit) repeat.push(deck[index]);
    index++;
    if (index < deck.length) return render(true);
    shuffleButton.hidden = true;
    area.innerHTML = `<div class="card-finish"><h2 tabindex="-1">You studied ${deck.length} ${deck.length===1?'card':'cards'}</h2>
      <p>${repeat.length?`You marked ${repeat.length} to study again.`:'Ready to test what you remember?'}</p></div>
      <div class="line actions">
        <button class="subtle reset">Restart list</button>
        ${repeat.length?`<button class="action revisit">Review ${repeat.length} ${repeat.length===1?'card':'cards'}</button>`:'<a href="#quiz" class="action">Practice quiz</a>'}
      </div>`;
    area.querySelector('.reset').onclick = () => cards(scope);
    if (repeat.length) area.querySelector('.revisit').onclick = () => cards(scope,repeat);
    area.querySelector('h2').focus();
  }
  render(false);
}

function progress(scope=currentScope()) {
  const stats = read('score-'+scope,null);
  const records = read('progress-'+scope,{});
  const pool = elementPool(scope);
  const mastered = pool.filter(e => records[e.number]?.streak===2);
  const review = pool.filter(e => records[e.number] && records[e.number].streak < 2)
    .sort((a,b)=>records[a.number].streak-records[b.number].streak);
  const paused = validRound(read('round'));
  dialog('Chemistry progress', `
    <div class="sets compact" role="group" aria-label="Progress by list">${Object.keys(lists).map(key =>
      `<button data-scope="${key}" aria-pressed="${scope===key}">List ${key}</button>`).join('')}</div>
    <h3>${mastered.length} of ${pool.length} elements mastered</h3>
    <div class="meter"><span style="width:${100*mastered.length/pool.length}%"></span></div>
    <p>Answer correctly twice in a row to master an element on this list.</p>
    <dl class="numbers">
      <div><dt>Quizzes</dt><dd>${Number(stats?.completed)||0}</dd></div>
      <div><dt>Last score</dt><dd>${stats?Number(stats.last)+'%':'—'}</dd></div>
      <div><dt>Best score</dt><dd>${stats?Number(stats.best)+'%':'—'}</dd></div>
    </dl>
    ${review.length?`<h3>Keep practicing</h3><div class="review-links">${review.map(e=>
      `<a href="#table/${e.number}">${e.name} · ${e.symbol}</a>`).join('')}</div>`:''}
    ${paused?'<p>A quiz is in progress. Finish it or start fresh before reviewing.</p>':''}
    <button class="action go">${paused?'Return to quiz':review.length?'Review these elements':'Practice this list'} ${icon('arrow')}</button>
    <p class="caption">${storageAvailable?'Saved in this browser. Review updates mastery only.':'Storage is unavailable. Progress lasts until you leave this page.'}</p>`);
  sheet.querySelectorAll('[data-scope]').forEach(b=>b.onclick=()=>progress(b.dataset.scope));
  sheet.querySelector('.go').onclick = () => {
    sheet.close();
    if (!paused) save('list',scope);
    if (location.hash !== '#quiz') history.pushState(null,'','#quiz');
    render(!paused && review.length ? review.map(e=>e.number) : null);
  };
}

function render(review) {
  cleanup?.();
  cleanup = null;
  sheet.close();
  stopSpeech();
  const [,path,number] = location.hash.split(/[#/]/);
  const view = ['quiz','cards'].includes(path) ? path : 'table';
  document.querySelectorAll('.unit-head a').forEach(a => {
    if (a.hash === '#'+view) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo(0,0);
  if (view==='table') cleanup = explore(root,Number(number));
  if (view==='cards') cards();
  if (view==='quiz') practice(root,currentScope(),listPicker,dialog,review);
}

root.addEventListener('click', event => {
  const button = event.target.closest('.say');
  if (!button) return;
  const element = byNumber(Number(button.dataset.say));
  const url = new URL(`./audio/${element.number}.mp3`, import.meta.url);
  playPronunciation(button, url, element.symbol === 'Pb' ? 'Led' : element.name);
});

document.getElementById('progress-button').onclick = () => progress();
window.addEventListener('hashchange',() => render());
window.addEventListener('popstate',() => { if (sheet.open) sheet.close(); });
window.addEventListener('pagehide',stopSpeech);
render();
