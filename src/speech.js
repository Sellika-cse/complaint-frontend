/** Web Speech API BCP-47 tags for India (user-selected app language). */
export const SPEECH_LANG = {
  en: 'en-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
};

export function getSpeechRecognitionConstructor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}
