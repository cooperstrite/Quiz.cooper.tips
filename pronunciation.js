// Each subject supplies its own recording URL and text for the device voice.
let active;

export function stopSpeech() {
  if (!active) return;
  const { button, clip, synth } = active;
  active = null;
  button.classList.remove('speaking');
  button.setAttribute('aria-pressed', 'false');
  clip.pause();
  synth?.cancel();
}

export function playPronunciation(button, url, text) {
  const same = active?.button === button;
  stopSpeech();
  if (same) return;

  const notice = document.getElementById('voice-notice');
  notice.hidden = true;
  const clip = new Audio(url);
  const current = { button, clip };
  active = current;
  button.classList.add('speaking');
  button.setAttribute('aria-pressed', 'true');

  // A late media event must never start speech or stop a newer recording.
  function finish(failed = false) {
    if (active !== current) return;
    current.synth = null;
    stopSpeech();
    if (failed) {
      notice.hidden = false;
      notice.textContent = 'Audio unavailable. Check your connection or enable an English voice on this device.';
    }
  }
  function fallback() {
    if (active !== current || current.synth) return;
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) return finish(true);
    current.synth = synth;
    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = 'en-US';
    voice.rate = .82;
    voice.voice = synth.getVoices().find(v => v.lang === 'en-US' && v.default) || null;
    voice.onend = () => finish();
    voice.onerror = event => finish(!['interrupted','canceled'].includes(event.error));
    synth.speak(voice);
  }

  clip.onended = () => finish();
  clip.onerror = fallback;
  clip.play().catch(fallback);
}
