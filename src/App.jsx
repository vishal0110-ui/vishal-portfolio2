import { useEffect, useState, useCallback, useRef } from 'react';
import { STORY_TAPES, NAV_ITEMS } from './data/portfolioData';
import { useTapeAudio } from './hooks/useTapeAudio';
import { tapeSfx } from './utils/tapeSfx';
import Navbar from './components/Navbar';
import ContinuousReel from './components/ContinuousReel';
import HeroCassette from './components/HeroCassette';
import StorySection from './components/StorySection';
import BeyondSection from './components/BeyondSection';
import SocialSection from './components/SocialSection';
import AboutSection from './components/AboutSection';
import FinalCTA from './components/FinalCTA';
import Footer from './components/Footer';
import TapeDeckHUD from './components/TapeDeckHUD';
import VoiceIntroModal from './components/VoiceIntroModal';

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [pencilEngaged, setPencilEngaged] = useState(false);
  const [scrollNudge, setScrollNudge] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [isAtEnd, setIsAtEnd] = useState(false);
  const [isRewinding, setIsRewinding] = useState(false);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);

  const tapeAudio = useTapeAudio(STORY_TAPES);
  const rewindRafRef = useRef(null);
  const nudgeTimeoutRef = useRef(null);

  const triggerNudge = useCallback(() => {
    setScrollNudge(true);
    tapeSfx.playSos();
    if (nudgeTimeoutRef.current) window.clearTimeout(nudgeTimeoutRef.current);
    nudgeTimeoutRef.current = window.setTimeout(() => setScrollNudge(false), 620);
  }, []);

  // Hard scroll lock until the pencil is clicked into the cassette!
  useEffect(() => {
    const locked = !pencilEngaged;
    document.documentElement.classList.toggle('scroll-locked', locked);
    document.body.classList.toggle('scroll-locked', locked);
    if (!locked) return;

    const blockWheel = (e) => {
      if (e.deltaY > 4) {
        e.preventDefault();
        triggerNudge();
      }
    };
    const blockTouch = (e) => {
      e.preventDefault();
      triggerNudge();
    };
    const blockKeys = (e) => {
      if (['ArrowDown', 'PageDown', 'Space', ' '].includes(e.key)) {
        e.preventDefault();
        triggerNudge();
      }
    };

    window.addEventListener('wheel', blockWheel, { passive: false });
    window.addEventListener('touchmove', blockTouch, { passive: false });
    window.addEventListener('keydown', blockKeys);
    return () => {
      window.removeEventListener('wheel', blockWheel);
      window.removeEventListener('touchmove', blockTouch);
      window.removeEventListener('keydown', blockKeys);
    };
  }, [pencilEngaged, triggerNudge]);

  const scrollToSection = useCallback(
    (sectionId) => {
      if (sectionId !== 'home' && !pencilEngaged) {
        setPencilEngaged(true);
        tapeSfx.playPencilInsert();
      }
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, sectionId !== 'home' && !pencilEngaged ? 260 : 0);
    },
    [pencilEngaged]
  );

  const handleTogglePencil = useCallback(() => {
    setPencilEngaged((prev) => {
      const next = !prev;
      if (next) {
        tapeSfx.playPencilInsert();
      } else {
        tapeSfx.playPencilEject();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return next;
    });
  }, []);

  // Smooth fast reverse-rewind scroll all the way back to Home & eject pencil!
  const handleFullRewind = useCallback(() => {
    if (tapeAudio.activeTape) {
      tapeAudio.rewindTape();
      return;
    }
    if (rewindRafRef.current) cancelAnimationFrame(rewindRafRef.current);
    const startY = window.scrollY;
    if (startY < 20) {
      setPencilEngaged(false);
      tapeSfx.playPencilEject();
      return;
    }
    const durationMs = Math.min(2100, Math.max(900, startY * 0.4));
    tapeSfx.playRewindWhir(durationMs / 1000);
    setIsRewinding(true);

    const startTime = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      window.scrollTo({ top: startY * (1 - eased), behavior: 'instant' });
      if (t < 1) {
        rewindRafRef.current = requestAnimationFrame(step);
      } else {
        setIsRewinding(false);
        setPencilEngaged(false);
        rewindRafRef.current = null;
      }
    };
    rewindRafRef.current = requestAnimationFrame(step);
  }, [tapeAudio]);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      Boolean
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: 0.01 }
    );
    sections.forEach((sec) => observer.observe(sec));

    const handleScroll = () => {
      setScrolledPastHero(window.scrollY > 90);
      const distanceFromBottom =
        document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      setIsAtEnd(distanceFromBottom < 220);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      if (rewindRafRef.current) cancelAnimationFrame(rewindRafRef.current);
      if (nudgeTimeoutRef.current) window.clearTimeout(nudgeTimeoutRef.current);
    };
  }, []);

  const deckVisible = pencilEngaged || scrolledPastHero || Boolean(tapeAudio.activeTape);

  return (
    <div className="page-shell">
      <Navbar activeSection={activeSection} onNavigate={scrollToSection} />

      {/* ONE unbroken continuous 35mm real-photo film strip spanning the ENTIRE page */}
      <ContinuousReel unlocked={pencilEngaged} />

      <main>
        <HeroCassette
          pencilEngaged={pencilEngaged}
          scrollNudge={scrollNudge}
          onTogglePencil={handleTogglePencil}
          isMuted={tapeAudio.isMuted}
          onToggleMute={tapeAudio.toggleMute}
          onScrollToStory={() => scrollToSection('story')}
          isTapePlaying={tapeAudio.isPlaying}
        />

        <StorySection tapeAudio={tapeAudio} />

        <BeyondSection />

        <SocialSection onJumpToBeyond={() => scrollToSection('beyond')} />

        <AboutSection />

        <FinalCTA
          onOpenVoiceIntro={() => {
            tapeSfx.playDeckClick();
            setVoiceModalOpen(true);
          }}
        />
      </main>

      <Footer onNavigate={scrollToSection} />

      <TapeDeckHUD
        tapeAudio={tapeAudio}
        isVisible={deckVisible}
        isAtEnd={isAtEnd}
        isRewinding={isRewinding}
        onFullRewind={handleFullRewind}
      />

      <VoiceIntroModal
        isOpen={voiceModalOpen}
        onClose={() => {
          tapeSfx.playDeckStop();
          setVoiceModalOpen(false);
        }}
      />
    </div>
  );
}
