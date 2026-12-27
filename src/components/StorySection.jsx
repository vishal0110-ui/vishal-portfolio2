import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { STORY_TAPES } from '../data/portfolioData';
import StoryCard from './StoryCard';

export default function StorySection({ tapeAudio }) {
  const outerRef = useRef(null);
  const trackRef = useRef(null);
  const curXRef = useRef(0);
  const targetXRef = useRef(0);
  const rafRef = useRef(null);
  const metricsRef = useRef({ top: 0, scrollable: 1, overflow: 0 });
  const [maxScroll, setMaxScroll] = useState(0);

  useEffect(() => {
    const stepLerp = () => {
      const diff = targetXRef.current - curXRef.current;
      if (Math.abs(diff) > 0.4) {
        curXRef.current += diff * 0.22;
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${(-curXRef.current).toFixed(1)}px, 0, 0)`;
        }
        rafRef.current = requestAnimationFrame(stepLerp);
      } else {
        curXRef.current = targetXRef.current;
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${(-curXRef.current).toFixed(1)}px, 0, 0)`;
        }
        rafRef.current = null;
      }
    };

    const updateMetrics = () => {
      const outer = outerRef.current;
      const track = trackRef.current;
      if (!outer || !track) return;
      const overflow = Math.max(0, track.scrollWidth - window.innerWidth + 100);
      setMaxScroll(overflow);
      metricsRef.current = {
        top: outer.offsetTop,
        scrollable: Math.max(1, outer.offsetHeight - window.innerHeight),
        overflow,
      };
    };

    const handleScroll = () => {
      if (window.innerWidth <= 768) {
        targetXRef.current = 0;
        if (trackRef.current) trackRef.current.style.transform = 'none';
        return;
      }
      const { top, scrollable, overflow } = metricsRef.current;
      const progressed = Math.min(1, Math.max(0, (window.scrollY - top) / scrollable));
      targetXRef.current = progressed * overflow;
      if (!rafRef.current) rafRef.current = requestAnimationFrame(stepLerp);
    };

    updateMetrics();
    handleScroll();
    window.addEventListener('resize', updateMetrics);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', updateMetrics);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const nudgeBy = (dir) => {
    const outer = outerRef.current;
    if (!outer) return;
    if (window.innerWidth <= 768 && trackRef.current) {
      trackRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
      return;
    }
    const step = Math.max(420, (outer.offsetHeight - window.innerHeight) / 4);
    window.scrollBy({ top: dir * step, behavior: 'smooth' });
  };

  const desktopHeight =
    maxScroll > 0 ? `calc(100vh + ${Math.round(maxScroll * 0.92)}px)` : 'auto';

  return (
    <section
      id="story"
      ref={outerRef}
      className="story-pin-outer"
      style={{ '--story-runway': desktopHeight }}
      aria-label="The Story So Far"
    >
      <div className="story-pin-sticky">
        <div className="story-section__header">
          <h2 className="story-section__title">The Story So Far</h2>
          <div className="story-section__controls" aria-label="Scroll story tapes">
            <button
              type="button"
              className="circle-arrow"
              onClick={() => nudgeBy(-1)}
              aria-label="Scroll to previous story tape"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="circle-arrow"
              onClick={() => nudgeBy(1)}
              aria-label="Scroll to next story tape"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="story-track-viewport">
          <div
            ref={trackRef}
            className="story-track"
            role="list"
          >
            {STORY_TAPES.map((tape, idx) => (
              <StoryCard
                key={tape.id}
                tape={tape}
                index={idx}
                isActive={tapeAudio.activeTapeId === tape.id}
                isPlaying={tapeAudio.isPlaying && tapeAudio.activeTapeId === tape.id}
                elapsedSec={tapeAudio.activeTapeId === tape.id ? tapeAudio.elapsedSec : 0}
                progress={tapeAudio.activeTapeId === tape.id ? tapeAudio.progress : 0}
                onHear={tapeAudio.playTape}
                onRead={tapeAudio.openTranscript}
                onStop={tapeAudio.stopTape}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
