import { useEffect, useRef, useState } from 'react';
import { Play, Square, FileText } from 'lucide-react';
import { formatTime } from '../hooks/useTapeAudio';

export default function StoryCard({
  tape,
  index,
  isActive,
  isPlaying,
  elapsedSec,
  progress,
  onHear,
  onRead,
  onStop,
}) {
  const [imgError, setImgError] = useState(false);
  const [manualFlip, setManualFlip] = useState(false);
  const linesWrapRef = useRef(null);

  const isFlipped = manualFlip || isActive;
  const isLightPaperCard = tape.posterStyle === 'paper-red';

  const activeLineIndex = isActive
    ? Math.min(
        tape.transcriptLines.length - 1,
        Math.floor(progress * tape.transcriptLines.length)
      )
    : -1;

  // Smoothly auto-scroll active transcript line into comfortable center view
  useEffect(() => {
    if (!isActive || activeLineIndex < 0 || !linesWrapRef.current) return;
    const lineEl = linesWrapRef.current.children[activeLineIndex];
    if (lineEl && typeof lineEl.scrollIntoView === 'function') {
      lineEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }, [activeLineIndex, isActive]);

  const handleReadClick = () => {
    setManualFlip(true);
    onRead(tape.id);
  };

  const handleStopClick = () => {
    setManualFlip(false);
    if (isActive) onStop();
  };

  return (
    <article className="story-card-wrap">
      {index === 0 && (
        <div className="story-start-callout" aria-hidden="true">
          <span className="story-start-callout__label">
            START
            <br />
            HERE
          </span>
          <svg viewBox="0 0 60 52" fill="none" className="story-start-callout__arrow">
            <path
              d="M 10 8 C 4 28, 22 44, 48 34 M 40 27 L 50 33 L 43 43"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      <div className={`tape-flip ${isFlipped ? 'is-flipped' : ''}`}>
        <div className="tape-flip__inner">
          {/* FRONT POSTER FACE */}
          <div className="tape-face tape-front" style={{ background: tape.bgTone }}>
            {!imgError && (
              <img
                src={tape.image}
                alt={`${tape.title} — ${tape.role}`}
                className="tape-front__photo"
                style={{ objectPosition: tape.objectPosition || 'center center' }}
                loading="lazy"
                onError={() => setImgError(true)}
              />
            )}

            {imgError && (
              <div className="tape-front__placeholder">
                <span className="tape-front__placeholder-frame">
                  DROP PHOTO: /public/images/{tape.imagePlaceholderName}
                </span>
              </div>
            )}

            {!isLightPaperCard && tape.posterStyle !== 'clean-photo' && (
              <div className="tape-front__scrim" />
            )}

            {tape.posterStyle === 'gold-spine' && (
              <div className="tape-front__spine" aria-hidden="true">
                <span>{tape.posterWord}</span>
              </div>
            )}

            {tape.posterStyle !== 'gold-spine' &&
              tape.posterStyle !== 'clean-photo' && (
                <div className="tape-front__poster-word" aria-hidden="true">
                  {tape.posterWord}
                </div>
              )}

            <div className="tape-front__actions">
              <div className="tape-btn-group">
                <button
                  type="button"
                  className="tape-action-btn tape-action-btn--hear"
                  onClick={() => onHear(tape.id)}
                >
                  <Play size={12} fill="currentColor" />
                  {isActive && isPlaying ? 'Pause' : 'Hear it'}
                </button>
                <button
                  type="button"
                  className="tape-action-btn tape-action-btn--read"
                  onClick={handleReadClick}
                >
                  <FileText size={12} />
                  Read it
                </button>
              </div>
              <span className="tape-tag">{tape.tapeTag}</span>
            </div>
          </div>

          {/* BACK COBALT VOICE TRANSCRIPT FACE */}
          <div className="tape-face tape-back">
            <div className="tape-back__top">
              <span>Tape {tape.number}</span>
              <span>{isActive ? formatTime(elapsedSec) : '00:00'}</span>
            </div>

            <div className="tape-back__lines" ref={linesWrapRef}>
              {tape.transcriptLines.map((line, lineIdx) => {
                const isLineActive = lineIdx === activeLineIndex;
                const isLineRead = isActive ? lineIdx < activeLineIndex : true;
                return (
                  <p
                    key={lineIdx}
                    className={`tape-back__line ${
                      isLineActive ? 'is-active' : isLineRead ? 'is-read' : ''
                    }`}
                  >
                    {line}
                  </p>
                );
              })}
            </div>

            <div className="tape-back__footer">
              <div className="tape-back__progress">
                <div
                  className="tape-back__progress-fill"
                  style={{ width: `${isActive ? Math.max(4, progress * 100) : 0}%` }}
                />
              </div>
              <button
                type="button"
                className="tape-stop-btn"
                onClick={handleStopClick}
              >
                <Square size={10} fill="currentColor" />
                Stop
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="story-meta">
        <h3 className="story-meta__title">{tape.title}</h3>
        <p className="story-meta__role">{tape.role}</p>
      </div>
    </article>
  );
}
