/**
 * Ultra-robust English Text-to-Speech engine.
 * 1. Uses Web Speech API (SpeechSynthesis) with standard BCP 47 'en-US' language code
 * 2. Falls back to Youdao & Google Open TTS MP3 streams if Web Speech is missing or errors out on Linux/Chromium.
 */

export function speakEnglish(text: string): void {
  if (!text || !text.trim()) return;

  const cleanText = text.trim();

  // Try Web Speech API first
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      utterance.volume = 1.0;

      let hasStarted = false;

      utterance.onstart = () => {
        hasStarted = true;
      };

      utterance.onerror = (err) => {
        console.warn('SpeechSynthesis error, switching to MP3 Audio stream:', err);
        if (!hasStarted) {
          playFallbackAudio(cleanText);
        }
      };

      window.speechSynthesis.speak(utterance);

      // Safety timeout: if OS speech engine hangs or stays silent for 750ms
      setTimeout(() => {
        if (!hasStarted && !window.speechSynthesis.speaking) {
          playFallbackAudio(cleanText);
        }
      }, 750);

      return;
    } catch (e) {
      console.warn('SpeechSynthesis failed to start:', e);
    }
  }

  // Direct Audio fallback
  playFallbackAudio(cleanText);
}

function playFallbackAudio(text: string): void {
  try {
    const encoded = encodeURIComponent(text);
    // Youdao US English TTS MP3 stream
    const primaryUrl = `https://dict.youdao.com/dictvoice?audio=${encoded}&type=2`;
    const audio = new Audio(primaryUrl);
    audio.volume = 1.0;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(err => {
        console.warn('Primary MP3 playback rejected, trying secondary Google GTX stream:', err);
        // Secondary: Google Open GTX TTS Stream
        const secondaryUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encoded}&tl=en&client=gtx`;
        const audio2 = new Audio(secondaryUrl);
        audio2.play().catch(e => console.error('All TTS audio sources rejected:', e));
      });
    }
  } catch (err) {
    console.error('playFallbackAudio error:', err);
  }
}
