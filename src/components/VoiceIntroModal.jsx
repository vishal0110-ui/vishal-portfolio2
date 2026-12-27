import { useEffect, useRef, useState } from 'react';
import { X, Play, Pause } from 'lucide-react';
import { IDENTITY } from '../data/portfolioData';
import { formatTime } from '../hooks/useTapeAudio';

export default function VoiceIntroModal({ isOpen, onClose }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(17.4);

  useEffect(() => {
    const el = audioRef.current;
    if (!isOpen) {
      if (el) {
        el.pause();
        el.currentTime = 0;
      }
      setIsPlaying(false);
      setElapsed(0);
      return;
    }
    if (el) {
      el.currentTime = 0;
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleSeek = (e) => {
    const el = audioRef.current;
    if (!el || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    el.currentTime = frac * duration;
    setElapsed(el.currentTime);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Listen to my story ending voiceover"
      onClick={onClose}
    >
      <div
        className="modal-panel modal-panel--voice"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '18px',
          }}
        >
          <h3 className="modal-title">{IDENTITY.finalCtaLabel}</h3>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close voiceover player"
          >
            <X size={18} />
          </button>
        </div>

        <audio
          ref={audioRef}
          src={IDENTITY.introAudioSrc}
          preload="metadata"
          onLoadedMetadata={(e) => {
            if (e.currentTarget.duration && Number.isFinite(e.currentTarget.duration)) {
              setDuration(e.currentTarget.duration);
            }
          }}
          onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime || 0)}
          onEnded={() => setIsPlaying(false)}
        />

        <div
          style={{
            background: 'var(--lcd-bg)',
            borderRadius: '12px',
            padding: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            color: '#ffffff',
            boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.65)',
          }}
        >
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause voiceover' : 'Play voiceover'}
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              border: 'none',
              background: 'var(--lavender-pill)',
              color: 'var(--ink)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} fill="currentColor" />}
          </button>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                color: 'var(--lcd-amber)',
                letterSpacing: '0.05em',
                marginBottom: '9px',
              }}
            >
              {isPlaying ? '▶ VISHAL — SIGNING OFF' : 'READY — HIT PLAY'}
            </div>
            <div
              onClick={handleSeek}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(elapsed)}
              style={{
                height: '6px',
                background: 'rgba(255,255,255,0.16)',
                borderRadius: '99px',
                overflow: 'hidden',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${duration > 0 ? Math.min(100, (elapsed / duration) * 100) : 0}%`,
                  background: 'var(--lcd-green)',
                  transition: 'width 0.1s linear',
                }}
              />
            </div>
          </div>

          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--lcd-green)',
              flexShrink: 0,
            }}
          >
            {formatTime(elapsed)} / {formatTime(duration)}
          </span>
        </div>

        <p
          style={{
            marginTop: '14px',
            fontFamily: 'var(--font-editorial)',
            fontStyle: 'italic',
            fontSize: '16.5px',
            color: 'var(--ink-soft)',
            textAlign: 'center',
          }}
        >
          “Naam yaad rakhna — Vishal. Signing off!”
        </p>
      </div>
    </div>
  );
}
