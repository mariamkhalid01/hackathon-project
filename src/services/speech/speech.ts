/** German pronunciation through the voices installed on the device. */

function germanVoice(): SpeechSynthesisVoice | undefined {
  if (!('speechSynthesis' in window)) return undefined;
  const voices = window.speechSynthesis.getVoices().filter((v) => /^de\b/i.test(v.lang.replace('_', '-')));
  return voices.find((v) => /de-de/i.test(v.lang.replace('_', '-'))) ?? voices[0];
}

export function canSpeakGerman(): boolean {
  return germanVoice() !== undefined;
}

export function speakGerman(text: string): void {
  const voice = germanVoice();
  if (!voice) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

/** Voices arrive asynchronously in most browsers. */
export function onVoicesChanged(callback: () => void): () => void {
  if (!('speechSynthesis' in window)) return () => {};
  window.speechSynthesis.addEventListener('voiceschanged', callback);
  return () => window.speechSynthesis.removeEventListener('voiceschanged', callback);
}
