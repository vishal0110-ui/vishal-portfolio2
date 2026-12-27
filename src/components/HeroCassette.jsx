import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { IDENTITY } from '../data/portfolioData';
import { tapeSfx } from '../utils/tapeSfx';

export default function HeroCassette({
  pencilEngaged,
  scrollNudge,
  onTogglePencil,
  isMuted,
  onToggleMute,
  onScrollToStory,
  isTapePlaying,
}) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let lastTickY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const h = window.innerHeight || 800;
      const p = Math.min(1, Math.max(0, y / (h * 0.9)));
      setScrollY(y);
      setScrollProgress(p);
      // Fire extracted reference scroll-tick SFX continuously all the way to the LAST scroll pixel!
      if (Math.abs(y - lastTickY) >= 58) {
        lastTickY = y;
        tapeSfx.playReelTick();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // White toothed reels spin continuously with scroll across the whole page!
  const reelDeg = scrollY * 1.15;
  // Pencil cranks smoothly back-and-forth like winding a tape by hand — never clips off-screen!
  const pencilCrank = -48 + Math.sin(scrollY * 0.045) * 14;
  const cassetteTilt = (pencilEngaged ? 12 : 16) - scrollProgress * 6;
  // Keep hero copy crisp at opacity:1 until user actually scrolls!
  const textFade = Math.max(0, 1 - scrollProgress * 1.55);

  return (
    <section id="home" className="hero" aria-label="Home introduction">
      <div
        className="hero__left"
        style={{
          opacity: textFade,
          transform: `translateY(${-scrollProgress * 28}px)`,
        }}
      >
        <p className="hero__poem">
          {IDENTITY.heroPoemLines.map((line, i) => (
            <span key={i}>
              {line}
              {i < IDENTITY.heroPoemLines.length - 1 && <br />}
            </span>
          ))}
        </p>

        <div className="hero__identity">
          <h1 className="hero__title">
            {IDENTITY.heroLead} <em>{IDENTITY.heroName}</em>
          </h1>
          <p className="hero__tagline">{IDENTITY.heroTagline}</p>
          <p className="hero__intro">{IDENTITY.heroIntro}</p>
        </div>
      </div>

      <div className={`hero__stage ${pencilEngaged ? 'is-engaged' : ''}`}>
        <div
          className="cassette-anchor"
          style={{
            transform: `translateY(${scrollProgress * 28}px)`,
          }}
        >
          <div
            id="cassetteWrap"
            className={`cassette-wrapper ${pencilEngaged ? 'is-engaged' : ''}`}
            style={{
              transform: `rotate(${cassetteTilt}deg) scale(${pencilEngaged ? 1.03 : 1})`,
            }}
          >
            <div
              className="cassette"
              role="img"
              aria-label="Interactive retro cassette tape labeled Vishal's Story"
            >
              <span className="cassette__screw cassette__screw--tl" />
              <span className="cassette__screw cassette__screw--tr" />
              <span className="cassette__screw cassette__screw--bl" />
              <span className="cassette__screw cassette__screw--br" />

              <div className="cassette__label">
                <div className="cassette__title">{IDENTITY.cassetteTitle}</div>

                <div className="cassette__window">
                  <div
                    className={`cassette__reel cassette__reel--left ${
                      isTapePlaying ? 'is-spinning' : ''
                    }`}
                    style={
                      !isTapePlaying ? { transform: `rotate(${reelDeg}deg)` } : undefined
                    }
                  />

                  {/* Pencil is a SIBLING of the spinning reel so it cranks smoothly instead of spinning 980° off-screen! */}
                  <button
                    type="button"
                    className={`cassette-pencil ${
                      pencilEngaged ? 'is-inserted' : 'is-docked'
                    } ${scrollNudge && !pencilEngaged ? 'is-nudged' : ''}`}
                    style={
                      pencilEngaged
                        ? { transform: `translate(-50%, -100%) rotate(${pencilCrank}deg)` }
                        : undefined
                    }
                    onClick={onTogglePencil}
                    aria-pressed={pencilEngaged}
                    aria-label={
                      pencilEngaged
                        ? 'Eject pencil from cassette reel'
                        : 'Click pencil to insert into cassette reel'
                    }
                  >
                    <span className="pencil-shaft" aria-hidden="true">
                      <span className="pencil-tip" />
                    </span>
                  </button>

                  <div className="cassette__tape-bridge" />

                  <div
                    className={`cassette__reel ${isTapePlaying ? 'is-spinning' : ''}`}
                    style={
                      !isTapePlaying ? { transform: `rotate(${reelDeg}deg)` } : undefined
                    }
                  />
                </div>

                <div className="cassette__meta">
                  <span>A</span>
                  <span>{IDENTITY.tapeSide}</span>
                  <span>{IDENTITY.tapeLength}</span>
                </div>

                <div className="cassette__stripes" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>

              <div className="cassette__bottom-lip" aria-hidden="true">
                <span className="cassette__hole cassette__hole--round" />
                <span className="cassette__hole" />
                <span className="cassette__hole" />
                <span className="cassette__hole cassette__hole--round" />
              </div>
            </div>
          </div>

          {!pencilEngaged ? (
            <button
              type="button"
              className={`hero__click-hint ${scrollNudge ? 'is-nudged' : ''}`}
              onClick={onTogglePencil}
            >
              ← CLICK ME FIRST
            </button>
          ) : (
            <button
              type="button"
              className="hero__scroll-note"
              onClick={onScrollToStory}
            >
              <svg width="24" height="32" viewBox="0 0 24 32" fill="none" aria-hidden="true">
                <path
                  d="M14 2 C 12 10, 12 18, 12 26 M 6 20 L 12 27 L 18 20"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>SCROLL NOW</span>
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        className="hero__sound-cue"
        onClick={onToggleMute}
        aria-label={isMuted ? 'Unmute tape audio' : 'Mute tape audio'}
      >
        {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        <span>
          {isMuted
            ? 'SOUND MUTED — TAP TO TURN ON.'
            : 'TURN YOUR SOUND ON. THIS TAPE TALKS.'}
        </span>
      </button>
    </section>
  );
}
