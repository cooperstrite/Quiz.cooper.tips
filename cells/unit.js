import { enlarge } from './photos.js';
import { stopSpeech, pronounce } from './widgets.js';
import { vocabulary } from './vocabulary.js';
import { showProgress } from './progress.js';

const activity = document.getElementById('activity');
const links = document.querySelectorAll('.unit-header nav a');
let dispose;
let routeNumber = 0;

const progress=document.querySelector('.progress-dialog');
async function navigate(review) {
  const turn = ++routeNumber;
  if(progress.open)progress.close();
  dispose?.();
  dispose = null;
  stopSpeech();
  const [page = 'explore', sub, detail] = (location.hash.slice(1) || 'explore').split('/');
  const extra = page === 'challenge';
  const current = extra ? sub || 'explore' : page;
  links.forEach(link=>{
    if (link.hash === '#' + page) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  activity.classList.toggle('extra', extra);
  activity.innerHTML = extra ? `<aside class="extension panel">
    <div><strong>🌶️ Optional challenge</strong>
    <p>These are optional and not needed for the quiz. The 30 extra terms stay separate and challenge scores won’t change your regular quiz score.</p></div>
    <a class="text-link" href="#vocabulary">Back to regular study</a>
    </aside>
    <div class="extension-nav segment">
      ${[['explore','3D explorer'],['vocabulary','Study 30'],['match','Matching'],['quiz','Challenge quiz']].map(([key,label]) =>
        `<a href="#challenge/${key}" aria-current="${key===current?'page':'false'}">${label}</a>`).join('')}
    </div>` : '';
  const root = document.createElement('div');
  activity.append(root);
  window.scrollTo(0,0);
  if (current === 'vocabulary') return vocabulary(root,extra?detail:sub,extra);
  const module = await (extra && !['quiz','match'].includes(current) ? import('./challenge.js') :
    current === 'experiments' ? import('./experiments.js') :
    ['quiz','match'].includes(current) ? import('./practice.js') : import('./explorer.js'));
  if (turn !== routeNumber) return;
  dispose = module.open(root, { current, extra, type: sub, id: detail,
    review:current==='quiz'&&(extra?detail:sub)==='review'?(Array.isArray(review)?review:true):null });
}

document.addEventListener('click',event=>{
  if(event.target.closest('[data-progress]')){
    const extra=activity.classList.contains('extra');
    showProgress(progress,extra,ids=>{
      const hash=extra?'#challenge/quiz/review':'#quiz/review';
      if(location.hash!==hash)history.pushState(null,'',hash);
      navigate(ids);
    });
  }
  const image = event.target.closest('.micrograph');
  if (image) enlarge(image);
  const say = event.target.closest('[data-say]');
  if (say) pronounce(say);
});
window.addEventListener('hashchange',navigate);
window.addEventListener('pagehide',stopSpeech);
window.speechSynthesis?.getVoices();
navigate();
