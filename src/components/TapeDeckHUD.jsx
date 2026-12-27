import { Volume2, VolumeX, Rewind } from 'lucide-react';
import { formatTime } from '../hooks/useTapeAudio';

export default function TapeDeckHUD({
  tapeAudio,
  isVisible,
  isAtEnd,
  isRewinding,
  onFullRewind,
}) {
  const { activeTape, isPlaying, isMuted, elapsedSec, progress, stopTape, toggleMute } =
    tapeAudio;

  let statusText = 'READY — PICK A TAPE';
  if (isRewinding) {
    statusText = '◄◄ REWINDING TO SIDE A...';
  } else if (activeTape) {
    statusText = `${isPlaying ? '▶ ' : '❚❚ '}${activeTape.title.toUpperCase()}`;
  } else if (isAtEnd) {
    statusText = 'END OF TAPE — BE KIND, REWIND';
  }

  return (
    <aside
      className={`tape-deck-hud ${isVisible ? 'is-visible' : ''}`}
      aria-label="Interactive tape deck player"
    >
      <div className="tape-deck__lcd">
        <div className="tape-deck__lcd-left">
          <span
            className={`tape-deck__led ${!activeTape && isAtEnd ? 'is-end' : ''}`}
            aria-hidden="true"
          />
          <span className="tape-deck__status">{statusText}</span>
        </div>

        <span className="tape-deck__timer">{formatTime(elapsedSec)}</span>

        <div className="tape-deck__progress" aria-hidden="true">
          <div
            className="tape-deck__progress-bar"
            style={{ width: `${activeTape ? progress * 100 : 0}%` }}
          />
        </div>
      </div>

      <div className="tape-deck__keys">
        <div className="deck-key-slot">
          <span className="deck-key-label">◄◄/REWIND</span>
          <button
            type="button"
            className="deck-key-cap"
            onClick={onFullRewind}
            title={activeTape ? 'Rewind current tape' : 'Rewind back to top'}
          >
            {isAtEnd || isRewinding ? (
              <span
                className={`deck-mini-reel ${isRewinding || isAtEnd ? 'is-spinning' : ''}`}
                aria-hidden="true"
              />
            ) : (
              <Rewind size={12} />
            )}
          </button>
        </div>

        <div className="deck-key-slot">
          <span className="deck-key-label">STOP</span>
          <button
            type="button"
            className="deck-key-cap"
            onClick={stopTape}
            disabled={!activeTape}
            title="Stop playback"
          >
            <span className="deck-key__stop-dot" aria-hidden="true" />
          </button>
        </div>

        <div className="deck-key-slot">
          <span className="deck-key-label">SOUND</span>
          <button
            type="button"
            className={`deck-key-cap ${isMuted ? 'is-muted' : ''}`}
            onClick={toggleMute}
            aria-pressed={isMuted}
            title={isMuted ? 'Unmute audio' : 'Mute audio'}
          >
            {isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
          </button>
        </div>
      </div>
    </aside>
  );
}
