import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';

// Client-side audio URL cache so replay is instant
const clientAudioCache = new Map<string, string>();

// Global audio coordinator so playing one button automatically stops any other active button
let activeStopCallback: (() => void) | null = null;
let globalPlaySequence = 0;

function claimGlobalAudioSlot(stopFn: () => void): number {
  if (activeStopCallback && activeStopCallback !== stopFn) {
    try {
      activeStopCallback();
    } catch {
      // ignore cleanup error from previous player
    }
  }
  activeStopCallback = stopFn;
  globalPlaySequence += 1;
  return globalPlaySequence;
}

function releaseGlobalAudioSlot(stopFn: () => void) {
  if (activeStopCallback === stopFn) {
    activeStopCallback = null;
  }
}

interface ArabicAudioPlayerProps {
  text: string;
  label?: string;
  compact?: boolean;
  voice?: 'Kore' | 'Puck' | 'Zephyr';
  autoPlay?: boolean;
  onPlayed?: () => void;
}

export const ArabicAudioPlayer: React.FC<ArabicAudioPlayerProps> = ({
  text,
  label = 'Putar Audio',
  compact = false,
  voice = 'Kore',
  autoPlay = false,
  onPlayed,
}) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'paused'>('idle');
  const [slowMode, setSlowMode] = useState(false);
  const [errorNote, setErrorNote] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const usingSpeechFallbackRef = useRef(false);
  const playSeqRef = useRef(0);
  const mountedRef = useRef(true);

  const cleanText = text.trim();
  const hasPlayableText = cleanText.length > 0;

  const stopInstance = useCallback(() => {
    // Invalidate any in-flight async fetch/voice load for this instance
    playSeqRef.current = -1;
    if (audioRef.current) {
      try {
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      audioRef.current = null;
    }
    if (usingSpeechFallbackRef.current && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    usingSpeechFallbackRef.current = false;
    if (mountedRef.current) {
      setStatus('idle');
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopInstance();
      releaseGlobalAudioSlot(stopInstance);
    };
  }, [text, stopInstance]);

  const autoPlayedTextRef = useRef<string | null>(null);
  useEffect(() => {
    if (autoPlay && hasPlayableText && autoPlayedTextRef.current !== cleanText) {
      autoPlayedTextRef.current = cleanText;
      const t = setTimeout(() => {
        if (mountedRef.current) {
          void handlePlay();
        }
      }, 120);
      return () => clearTimeout(t);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, cleanText, hasPlayableText]);

  const playWithWebSpeech = (rate: number, seq: number) => {
    if (!mountedRef.current || seq !== globalPlaySequence) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setErrorNote('Audio tidak dapat diputar otomatis di perangkat ini.');
      setStatus('idle');
      releaseGlobalAudioSlot(stopInstance);
      return;
    }

    const speakNow = () => {
      if (!mountedRef.current || seq !== globalPlaySequence) return;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(cleanText);
        const voices = window.speechSynthesis.getVoices();
        const arabicVoice =
          voices.find((v) => v.lang.toLowerCase() === 'ar-sa') ||
          voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
        if (arabicVoice) {
          utterance.voice = arabicVoice;
        }
        utterance.lang = 'ar-SA';
        utterance.rate = rate;
        utterance.onstart = () => {
          if (!mountedRef.current || seq !== globalPlaySequence) return;
          usingSpeechFallbackRef.current = true;
          setStatus('playing');
          onPlayed?.();
        };
        utterance.onend = () => {
          if (!mountedRef.current || seq !== globalPlaySequence) return;
          usingSpeechFallbackRef.current = false;
          setStatus('idle');
          releaseGlobalAudioSlot(stopInstance);
        };
        utterance.onerror = (event) => {
          if (!mountedRef.current) return;
          usingSpeechFallbackRef.current = false;
          setStatus('idle');
          releaseGlobalAudioSlot(stopInstance);
          if (event.error !== 'interrupted' && event.error !== 'canceled') {
            setErrorNote(
              'Audio tidak dapat diputar otomatis di perangkat ini. Pastikan suara perangkat aktif atau coba browser lain.'
            );
          }
        };
        usingSpeechFallbackRef.current = true;
        window.speechSynthesis.speak(utterance);
      } catch {
        setErrorNote('Audio tidak dapat diputar otomatis di perangkat ini.');
        setStatus('idle');
        releaseGlobalAudioSlot(stopInstance);
      }
    };

    const existingVoices = window.speechSynthesis.getVoices();
    if (existingVoices.length > 0 || !('onvoiceschanged' in window.speechSynthesis)) {
      speakNow();
    } else {
      let triggered = false;
      const onVoices = () => {
        if (triggered) return;
        triggered = true;
        window.speechSynthesis.removeEventListener('voiceschanged', onVoices);
        speakNow();
      };
      window.speechSynthesis.addEventListener('voiceschanged', onVoices);
      setTimeout(() => {
        if (!triggered) {
          triggered = true;
          window.speechSynthesis.removeEventListener('voiceschanged', onVoices);
          speakNow();
        }
      }, 250);
    }
  };

  const playHtmlAudio = async (src: string, seq: number): Promise<void> => {
    if (!mountedRef.current || seq !== globalPlaySequence) return;
    const audio = new Audio(src);
    audio.preload = 'auto';
    audio.playbackRate = slowMode ? 0.8 : 1.0;
    audioRef.current = audio;

    audio.onended = () => {
      if (!mountedRef.current || seq !== globalPlaySequence) return;
      setStatus('idle');
      releaseGlobalAudioSlot(stopInstance);
    };
    audio.onerror = () => {
      if (!mountedRef.current || seq !== globalPlaySequence) return;
      playWithWebSpeech(slowMode ? 0.75 : 0.95, seq);
    };

    try {
      await audio.play();
      if (!mountedRef.current || seq !== globalPlaySequence) {
        audio.pause();
        return;
      }
      setStatus('playing');
      onPlayed?.();
    } catch {
      if (!mountedRef.current || seq !== globalPlaySequence) return;
      playWithWebSpeech(slowMode ? 0.75 : 0.95, seq);
    }
  };

  const handlePlay = async () => {
    setErrorNote(null);

    if (!hasPlayableText) {
      setErrorNote('Audio tidak tersedia untuk bagian ini.');
      return;
    }

    if (status === 'paused' && audioRef.current) {
      const seq = claimGlobalAudioSlot(stopInstance);
      playSeqRef.current = seq;
      audioRef.current.playbackRate = slowMode ? 0.8 : 1.0;
      try {
        await audioRef.current.play();
        if (mountedRef.current && seq === globalPlaySequence) {
          setStatus('playing');
        }
      } catch {
        playWithWebSpeech(slowMode ? 0.75 : 0.95, seq);
      }
      return;
    }

    if (status === 'paused' && usingSpeechFallbackRef.current && 'speechSynthesis' in window) {
      const seq = claimGlobalAudioSlot(stopInstance);
      playSeqRef.current = seq;
      window.speechSynthesis.resume();
      setStatus('playing');
      return;
    }

    stopInstance();
    const seq = claimGlobalAudioSlot(stopInstance);
    playSeqRef.current = seq;

    const cacheKey = `${voice}::${cleanText}`;
    const cachedSrc = clientAudioCache.get(cacheKey);

    if (cachedSrc) {
      await playHtmlAudio(cachedSrc, seq);
      return;
    }

    setStatus('loading');
    try {
      const res = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText, voice }),
      });

      if (!res.ok) {
        throw new Error('TTS server unavailable');
      }

      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (!data.audioBase64) {
        throw new Error('Empty audio payload');
      }

      const src = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
      clientAudioCache.set(cacheKey, src);

      await playHtmlAudio(src, seq);
    } catch {
      // Fallback to browser Web Speech Arabic TTS only if this player is still active
      if (mountedRef.current && seq === globalPlaySequence) {
        playWithWebSpeech(slowMode ? 0.75 : 0.95, seq);
      }
    }
  };

  const handlePause = () => {
    if (audioRef.current && status === 'playing') {
      audioRef.current.pause();
      setStatus('paused');
    } else if (usingSpeechFallbackRef.current && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
      setStatus('paused');
    }
  };

  const handleReplay = () => {
    if (!hasPlayableText) {
      setErrorNote('Audio tidak tersedia untuk bagian ini.');
      return;
    }
    stopInstance();
    setTimeout(() => {
      if (mountedRef.current) {
        void handlePlay();
      }
    }, 30);
  };

  const toggleSpeed = () => {
    const nextSlow = !slowMode;
    setSlowMode(nextSlow);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextSlow ? 0.8 : 1.0;
    }
  };

  if (compact) {
    return (
      <div className="inline-flex flex-col items-start gap-1">
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={status === 'playing' ? handlePause : () => void handlePlay()}
            disabled={status === 'loading' || !hasPlayableText}
            aria-label={status === 'playing' ? 'Jeda audio' : label}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-100 px-3 py-2 text-xs font-semibold text-sky-900 transition hover:bg-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {status === 'loading' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : status === 'playing' ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
            <span>{!hasPlayableText ? 'Audio Kosong' : status === 'playing' ? 'Jeda' : label}</span>
          </button>
          {status !== 'idle' && hasPlayableText && (
            <button
              type="button"
              onClick={handleReplay}
              aria-label="Ulangi audio"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        {errorNote && <p className="text-[11px] font-medium text-rose-600">{errorNote}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-4 py-3">
      <button
        type="button"
        onClick={status === 'playing' ? handlePause : () => void handlePlay()}
        disabled={status === 'loading' || !hasPlayableText}
        className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:opacity-50 whitespace-nowrap shrink-0"
      >
        {status === 'loading' ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : status === 'playing' ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4" />
        )}
        <span>
          {!hasPlayableText
            ? 'Audio Tidak Tersedia'
            : status === 'loading'
            ? 'Memuat Suara...'
            : status === 'playing'
            ? 'Jeda Audio'
            : status === 'paused'
            ? 'Lanjutkan'
            : label}
        </span>
      </button>

      <button
        type="button"
        onClick={handleReplay}
        disabled={status === 'loading' || !hasPlayableText}
        className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-sky-100/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:opacity-50 whitespace-nowrap shrink-0"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>Putar Ulang</span>
      </button>

      <button
        type="button"
        onClick={toggleSpeed}
        disabled={!hasPlayableText}
        className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-50 whitespace-nowrap shrink-0 ${
          slowMode
            ? 'border-amber-300 bg-amber-100 text-amber-900'
            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
        }`}
      >
        <span>{slowMode ? 'Tempo: Perlahan (0.8x)' : 'Tempo: Normal (1.0x)'}</span>
      </button>

      {errorNote && <p className="w-full text-xs text-rose-600 mt-1">{errorNote}</p>}
    </div>
  );
};
