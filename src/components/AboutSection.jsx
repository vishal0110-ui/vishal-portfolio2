import { useState } from 'react';
import { motion } from 'framer-motion';
import { IDENTITY } from '../data/portfolioData';

export default function AboutSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="about" className="about-section" aria-label="About Vishal Prajapati">
      <motion.div
        className="about-frame"
        initial={{ opacity: 0, rotate: -2, y: 18 }}
        whileInView={{ opacity: 1, rotate: -1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6 }}
      >
        <div className="about-frame__mat">
          {!imgError ? (
            <img
              src={IDENTITY.aboutPortrait}
              alt={IDENTITY.name}
              className="about-frame__img"
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            <span className="about-frame__placeholder">
              PORTRAIT FRAME
              <br />
              /public/images/
              <br />
              {IDENTITY.aboutPortraitPlaceholderLabel}
            </span>
          )}
        </div>
      </motion.div>

      <motion.div
        className="about-copy"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, delay: 0.08 }}
      >
        <h2 className="about-copy__heading">{IDENTITY.aboutHeading}</h2>
        <p className="about-copy__desc">{IDENTITY.aboutDescription}</p>

        <ul className="about-highlights" aria-label="A little more about my mindset">
          {IDENTITY.aboutHighlights.map((highlight, idx) => (
            <li key={idx}>
              <span>
                <strong style={{ color: 'var(--ink)', fontWeight: 600 }}>
                  {highlight.lead}
                </strong>{' '}
                {highlight.text}
              </span>
            </li>
          ))}
        </ul>
      </motion.div>
    </section>
  );
}
