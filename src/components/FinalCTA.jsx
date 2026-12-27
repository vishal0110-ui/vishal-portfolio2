import { motion } from 'framer-motion';
import { IDENTITY } from '../data/portfolioData';

export default function FinalCTA({ onOpenVoiceIntro }) {
  return (
    <section className="final-section" aria-label="Closing message">
      <motion.div
        className="final-section__content"
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.65 }}
      >
        <h2 className="final-section__quote">{IDENTITY.finalLinePrimary}</h2>
        <p className="final-section__sub">{IDENTITY.finalLineSecondary}</p>

        <button
          type="button"
          className="wispr-cta"
          onClick={onOpenVoiceIntro}
        >
          <span className="wispr-cta__wave" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </span>
          <span>{IDENTITY.finalCtaLabel}</span>
        </button>
      </motion.div>
    </section>
  );
}
