import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Instagram,
  Linkedin,
  Github,
  Mail,
} from 'lucide-react';
import { SOCIAL_DECK_CARDS, SOCIAL_LINKS } from '../data/portfolioData';
import { tapeSfx } from '../utils/tapeSfx';

const ICON_MAP = {
  instagram: Instagram,
  linkedin: Linkedin,
  github: Github,
  email: Mail,
};

export default function SocialSection({ onJumpToBeyond }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const dragStartX = useRef(null);

  const card = SOCIAL_DECK_CARDS[activeIndex];

  const handlePrev = () => {
    setDirection(-1);
    tapeSfx.playCardSlide();
    setActiveIndex(
      (prev) => (prev - 1 + SOCIAL_DECK_CARDS.length) % SOCIAL_DECK_CARDS.length
    );
  };

  const handleNext = () => {
    setDirection(1);
    tapeSfx.playCardSlide();
    setActiveIndex((prev) => (prev + 1) % SOCIAL_DECK_CARDS.length);
  };

  return (
    <section id="social" className="social-section" aria-label="Me on Social Media">
      <div className="social-section__head">
        <h2 className="social-section__title">Me on Social Media</h2>
        <p className="social-section__sub">Not on my resume, but it should be.</p>
      </div>

      <div className="social-stage">
        <p className="social-stage__mantra">
          Posted.
          <br />
          Flopped.
          <br />
          Posted again.
        </p>

        <div className="deck-wrap">
          <button
            type="button"
            className="circle-arrow"
            onClick={handlePrev}
            aria-label="Previous social card"
          >
            <ChevronLeft size={18} />
          </button>

          <div
            className="deck-stack"
            onPointerDown={(e) => (dragStartX.current = e.clientX)}
            onPointerUp={(e) => {
              if (dragStartX.current == null) return;
              const dx = e.clientX - dragStartX.current;
              dragStartX.current = null;
              if (dx < -45) handleNext();
              else if (dx > 45) handlePrev();
            }}
          >
            <div className="deck-ghost deck-ghost--1" aria-hidden="true" />
            <div className="deck-ghost deck-ghost--2" aria-hidden="true" />

            <AnimatePresence mode="wait" custom={direction}>
              <motion.article
                key={card.id}
                className="deck-card"
                custom={direction}
                initial={{ opacity: 0, x: direction * 46, rotate: direction * 2.5 }}
                animate={{ opacity: 1, x: 0, rotate: 0 }}
                exit={{ opacity: 0, x: -direction * 46, rotate: -direction * 2.5 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              >
                <div
                  className="deck-card__media"
                  role="button"
                  tabIndex={0}
                  onClick={onJumpToBeyond}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onJumpToBeyond();
                    }
                  }}
                  aria-label={`View ${card.coverBottom} video in Beyond section`}
                  style={{
                    backgroundImage: `linear-gradient(180deg, rgba(16,15,14,0.38), rgba(16,15,14,0.72)), url(${card.thumbnail})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                >
                  <span className="deck-card__cover-top">{card.coverTop}</span>
                  <span className="deck-card__play" aria-hidden="true">
                    <Play size={20} fill="currentColor" style={{ marginLeft: '2px' }} />
                  </span>
                  <span className="deck-card__cover-bottom">{card.coverBottom}</span>
                </div>

                <div className="deck-card__body">
                  <span className="deck-card__counter">{card.counter}</span>
                  <div>
                    <h3 className="deck-card__headline">{card.editorialHeadline}</h3>
                    <p className="deck-card__text">{card.editorialBody}</p>
                  </div>
                  <button
                    type="button"
                    className="deck-card__link"
                    onClick={onJumpToBeyond}
                  >
                    {card.linkLabel}
                  </button>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>

          <button
            type="button"
            className="circle-arrow"
            onClick={handleNext}
            aria-label="Next social card"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="social-links-bar" aria-label="Social profile links">
        {SOCIAL_LINKS.map((item) => {
          const Icon = ICON_MAP[item.id] || Mail;
          const isEmail = item.id === 'email';
          return (
            <a
              key={item.id}
              href={item.href}
              className="social-link-item"
              target={!isEmail ? '_blank' : undefined}
              rel={!isEmail ? 'noreferrer' : undefined}
            >
              <Icon size={18} strokeWidth={1.7} />
              <span className="social-link-item__text">
                <span className="social-link-item__name">{item.label}</span>
                <span className="social-link-item__handle">{item.handle}</span>
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
