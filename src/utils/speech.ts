/**
 * Single-channel English Text-to-Speech engine.
 * Guarantees only one utterance or audio stream plays at a time (no double audio).
 */

let speechToken = 0;
let startTimerId: number | null = null;
let fallbackTimerId: number | null = null;
let activeAudio: HTMLAudioElement | null = null;

export function stopSpeech(): void {
  speechToken += 1;

  if (startTimerId !== null) {
    window.clearTimeout(startTimerId);
    startTimerId = null;
  }
  if (fallbackTimerId !== null) {
    window.clearTimeout(fallbackTimerId);
    fallbackTimerId = null;
  }

  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.src = '';
    } catch {
      // ignore cleanup error
    }
    activeAudio = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore synthesis cancel error
    }
  }
}

export function speakEnglish(text: string): void {
  if (!text || !text.trim() || typeof window === 'undefined') return;

  const cleanText = text.trim();

  // Stop any ongoing or queued speech immediately
  stopSpeech();
  const myToken = speechToken;

  // Short debounce prevents React StrictMode double-mount or rapid double-taps from playing twice
  startTimerId = window.setTimeout(() => {
    startTimerId = null;
    if (myToken !== speechToken) return;

    if ('speechSynthesis' in window) {
      try {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = 'en-US';
        utterance.rate = 0.9;
        utterance.volume = 1.0;

        let settled = false;

        utterance.onstart = () => {
          settled = true;
          if (fallbackTimerId !== null) {
            window.clearTimeout(fallbackTimerId);
            fallbackTimerId = null;
          }
        };

        utterance.onend = () => {
          settled = true;
          if (fallbackTimerId !== null) {
            window.clearTimeout(fallbackTimerId);
            fallbackTimerId = null;
          }
        };

        utterance.onerror = event => {
          if (fallbackTimerId !== null) {
            window.clearTimeout(fallbackTimerId);
            fallbackTimerId = null;
          }
          // Ignore intentional cancellations from stopSpeech()
          const errCode = event?.error;
          if (errCode === 'canceled' || errCode === 'interrupted') {
            settled = true;
            return;
          }
          if (!settled && myToken === speechToken) {
            settled = true;
            playFallbackAudio(cleanText, myToken);
          }
        };

        window.speechSynthesis.speak(utterance);

        // Only trigger fallback if Web Speech never started AND is neither speaking nor pending
        fallbackTimerId = window.setTimeout(() => {
          fallbackTimerId = null;
          if (
            !settled &&
            myToken === speechToken &&
            !window.speechSynthesis.speaking &&
            !window.speechSynthesis.pending
          ) {
            settled = true;
            try {
              window.speechSynthesis.cancel();
            } catch {
              // ignore
            }
            playFallbackAudio(cleanText, myToken);
          }
        }, 900);

        return;
      } catch {
        // Fall through to audio stream fallback
      }
    }

    playFallbackAudio(cleanText, myToken);
  }, 40);
}

function playFallbackAudio(text: string, token: number): void {
  if (token !== speechToken) return;
  try {
    const encoded = encodeURIComponent(text);
    const primaryUrl = `https://dict.youdao.com/dictvoice?audio=${encoded}&type=2`;
    const audio = new Audio(primaryUrl);
    audio.volume = 1.0;
    activeAudio = audio;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        if (token !== speechToken) return;
        const secondaryUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encoded}&tl=en&client=gtx`;
        const audio2 = new Audio(secondaryUrl);
        audio2.volume = 1.0;
        activeAudio = audio2;
        audio2.play().catch(() => {
          // ignore playback block
        });
      });
    }
  } catch {
    // ignore fallback error
  }
}
