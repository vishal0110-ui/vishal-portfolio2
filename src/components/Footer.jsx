import { IDENTITY, NAV_ITEMS } from '../data/portfolioData';

export default function Footer({ onNavigate }) {
  return (
    <footer className="site-footer" role="contentinfo">
      <div className="site-footer__inner">
        <nav className="site-footer__nav" aria-label="Footer navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.id);
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="site-footer__bottom">
          <p className="site-footer__note">
            Personal documentary portfolio of {IDENTITY.name}. Built with warmth, sarcasm, and zero boring vibes.
          </p>
          <p className="site-footer__signature">{IDENTITY.footerSignature}</p>
        </div>
      </div>
    </footer>
  );
}
