import { useEffect, useRef, useState, useCallback } from 'react';
import { tapeSfx } from '../utils/tapeSfx';

export function useTapeAudio(tapes) {
  const [activeTapeId, setActiveTapeId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [durationSec, setDurationSec] = useState(0);
  const [hasRealAudio, setHasRealAudio] = useState(false);

  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const activeTape = tapes.find((t) => t.id === activeTapeId) || null;

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const destroyAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
  }, []);

  const stopTape = useCallback(() => {
    tapeSfx.playDeckStop();
    stopTimer();
    destroyAudio();
    setIsPlaying(false);
    setElapsedSec(0);
    setHasRealAudio(false);
    setActiveTapeId(null);
  }, [stopTimer, destroyAudio]);

  const startSimulatedTimer = useCallback(
    (fallbackDuration, startAt = 0) => {
      stopTimer();
      setHasRealAudio(false);
      setDurationSec(fallbackDuration);
      setElapsedSec(startAt);
      setIsPlaying(true);

      const started = Date.now() - startAt * 1000;
      timerRef.current = window.setInterval(() => {
        const next = (Date.now() - started) / 1000;
        if (next >= fallbackDuration) {
          stopTimer();
          setElapsedSec(fallbackDuration);
          setIsPlaying(false);
        } else {
          setElapsedSec(next);
        }
      }, 120);
    },
    [stopTimer]
  );

  const playTape = useCallback(
    (tapeId) => {
      const target = tapes.find((t) => t.id === tapeId);
      if (!target) return;
      tapeSfx.playDeckClick();

      if (activeTapeId === tapeId && isPlaying) {
        if (audioRef.current && hasRealAudio) audioRef.current.pause();
        stopTimer();
        setIsPlaying(false);
        return;
      }

      stopTimer();
      destroyAudio();
      setActiveTapeId(tapeId);
      setDurationSec(target.durationSec || 22);

      const audio = new Audio(target.audioSrc);
      audio.muted = isMuted;
      audioRef.current = audio;

      let settled = false;
      const fallbackToTimer = () => {
        if (settled) return;
        settled = true;
        destroyAudio();
        startSimulatedTimer(target.durationSec || 22, 0);
      };

      audio.addEventListener('loadedmetadata', () => {
        if (audio.duration && Number.isFinite(audio.duration)) {
          setDurationSec(audio.duration);
        }
      });
      audio.addEventListener('timeupdate', () => setElapsedSec(audio.currentTime));
      audio.addEventListener('ended', () => {
        setIsPlaying(false);
        setElapsedSec(audio.duration || target.durationSec || 22);
      });
      audio.addEventListener('error', fallbackToTimer, { once: true });

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (!settled) {
              settled = true;
              setHasRealAudio(true);
              setIsPlaying(true);
            }
          })
          .catch(() => fallbackToTimer());
      } else {
        fallbackToTimer();
      }
    },
    [tapes, activeTapeId, isPlaying, isMuted, hasRealAudio, stopTimer, destroyAudio, startSimulatedTimer]
  );

  const rewindTape = useCallback(() => {
    tapeSfx.playRewindWhir(0.9);
    if (!activeTape) return;
    if (audioRef.current && hasRealAudio) {
      audioRef.current.currentTime = 0;
      setElapsedSec(0);
    } else if (isPlaying) {
      startSimulatedTimer(activeTape.durationSec || 22, 0);
    } else {
      setElapsedSec(0);
    }
  }, [activeTape, hasRealAudio, isPlaying, startSimulatedTimer]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      tapeSfx.setMuted(next);
      if (audioRef.current) audioRef.current.muted = next;
      if (!next) tapeSfx.playDeckClick();
      return next;
    });
  }, []);

  const openTranscript = useCallback(
    (tapeId) => {
      if (activeTapeId !== tapeId) playTape(tapeId);
    },
    [activeTapeId, playTape]
  );

  useEffect(() => {
    return () => {
      stopTimer();
      destroyAudio();
    };
  }, [stopTimer, destroyAudio]);

  return {
    activeTape,
    activeTapeId,
    isPlaying,
    isMuted,
    elapsedSec,
    durationSec,
    progress: durationSec > 0 ? Math.min(1, elapsedSec / durationSec) : 0,
    hasRealAudio,
    playTape,
    stopTape,
    rewindTape,
    toggleMute,
    openTranscript,
  };
}

export function formatTime(seconds) {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
