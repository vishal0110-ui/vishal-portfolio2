import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, X } from 'lucide-react';
import { BEYOND_VIDEOS } from '../data/portfolioData';
import { tapeSfx } from '../utils/tapeSfx';

export default function BeyondSection() {
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [activeReel, setActiveReel] = useState(0);

  const featured = BEYOND_VIDEOS[activeReel];

  const openVideo = (item) => {
    tapeSfx.playDeckClick();
    setSelectedVideo(item);
  };

  return (
    <section id="beyond" className="beyond-editorial" aria-label="Beyond experiences and videos">
      <div className="beyond-editorial__stage">
        <div className="beyond-editorial__left">
          <p className="beyond-editorial__poem">
            Beyond the classroom,
            <br />
            captured in motion.
          </p>

          <div className="beyond-editorial__heading-row">
            <h2 className="beyond-editorial__headline">{featured.label}</h2>
            <div className="beyond-editorial__hand" aria-hidden="true">
              <span>YES, THAT&apos;S REALLY ME :)</span>
              <svg viewBox="0 0 92 38" fill="none">
                <path
                  d="M 4 30 C 30 34, 58 22, 84 8 M 74 6 L 86 7 L 80 18"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          <p className="beyond-editorial__desc">{featured.description}</p>

          <div className="beyond-editorial__selector" role="tablist" aria-label="Choose video reel">
            {BEYOND_VIDEOS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeReel}
                className={`beyond-tab ${idx === activeReel ? 'is-active' : ''}`}
                onClick={() => {
                  tapeSfx.playCardSlide();
                  setActiveReel(idx);
                }}
              >
                <span className="beyond-tab__num">0{idx + 1}</span>
                <span>{item.category}</span>
              </button>
            ))}
          </div>
        </div>

        <motion.div
          key={featured.id}
          className="beyond-editorial__feature"
          initial={{ opacity: 0, y: 14, rotate: 0.6 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="beyond-feature-card"
            role="button"
            tabIndex={0}
            onClick={() => openVideo(featured)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openVideo(featured);
              }
            }}
            aria-label={`Play ${featured.label}`}
          >
            <img
              src={featured.thumbnail}
              alt={featured.label}
              className="beyond-feature-card__img"
              style={{ objectPosition: featured.thumbPosition || 'center center' }}
            />
            <div className="beyond-feature-card__scrim" />
            <span className="beyond-feature-card__badge">{featured.badgeText}</span>
            <span className="beyond-feature-card__play" aria-hidden="true">
              <Play size={26} fill="currentColor" style={{ marginLeft: '3px' }} />
            </span>
          </div>
        </motion.div>
      </div>

      <div className="beyond-mini-strip" aria-label="All four experience videos">
        {BEYOND_VIDEOS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`beyond-mini-card ${idx === activeReel ? 'is-active' : ''}`}
            onClick={() => {
              setActiveReel(idx);
              openVideo(item);
            }}
          >
            <img
              src={item.thumbnail}
              alt={item.label}
              style={{ objectPosition: item.thumbPosition || 'center center' }}
            />
            <span className="beyond-mini-card__play"><Play size={12} fill="currentColor" /></span>
            <span className="beyond-mini-card__label">{item.title}</span>
          </button>
        ))}
      </div>

      {selectedVideo && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedVideo.label}
          onClick={() => {
            tapeSfx.playDeckStop();
            setSelectedVideo(null);
          }}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{selectedVideo.label}</h3>
              <button
                type="button"
                className="modal-close"
                aria-label="Close video modal"
                onClick={() => {
                  tapeSfx.playDeckStop();
                  setSelectedVideo(null);
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-video-wrap">
              <video src={selectedVideo.videoSrc} controls autoPlay playsInline />
            </div>
            <div className="modal-body">{selectedVideo.description}</div>
          </div>
        </div>
      )}
    </section>
  );
}
