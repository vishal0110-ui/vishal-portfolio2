import { useEffect, useRef } from 'react';

const REEL_FRAMES = [
  '/images/reel_frames/f0.jpg',
  '/images/reel_frames/f1.jpg',
  '/images/reel_frames/f2.jpg',
  '/images/reel_frames/f3.jpg',
  '/images/reel_frames/f4.jpg',
  '/images/reel_frames/f5.jpg',
  '/images/reel_frames/f6.jpg',
  '/images/reel_frames/f7.jpg',
  '/images/reel_frames/f8.jpg',
];

export function catmullRomPath(pts) {
  if (!pts || pts.length < 2) return '';
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function computeZeroTextReelPath() {
  const docW = document.documentElement.clientWidth || window.innerWidth;
  const mainEl = document.querySelector('main') || document.body;
  const docH = Math.max(mainEl.scrollHeight, document.documentElement.scrollHeight);
  const sy = window.scrollY;
  const isMobile = docW <= 768;

  const absBox = (selector) => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return {
      cx: r.left + r.width / 2,
      top: r.top + sy,
      bottom: r.bottom + sy,
      h: r.height,
    };
  };

  const cassette = absBox('#cassetteWrap');
  const story = absBox('#story');
  const beyond = absBox('#beyond');
  const social = absBox('#social');
  const about = absBox('#about');
  const finalSec = absBox('.final-section');
  const quoteEl = absBox('.final-section__quote');

  const startX = cassette ? cassette.cx - (isMobile ? 4 : 8) : docW * 0.68;
  const startY = cassette ? cassette.top + cassette.h * 0.58 : 380;
  const edgeR = docW - (isMobile ? 22 : 44);
  const edgeL = isMobile ? 22 : 44;

  const pts = [
    { x: startX, y: startY },
    { x: startX, y: cassette ? cassette.bottom + 36 : startY + 180 },
    { x: startX - (isMobile ? 20 : 80), y: cassette ? cassette.bottom + 150 : startY + 300 },
  ];

  if (story) {
    const bandTop = story.top + 48;
    const bandBot = story.bottom - 48;
    pts.push({ x: docW * 0.62, y: bandTop - 10 });
    pts.push({ x: edgeR, y: bandTop + 140 });
    pts.push({ x: edgeR - 18, y: bandTop + (bandBot - bandTop) * 0.38 });
    pts.push({ x: edgeR, y: bandTop + (bandBot - bandTop) * 0.72 });
    pts.push({ x: edgeR - 20, y: bandBot });
  }

  if (beyond && social) {
    const gapY = (beyond.bottom + social.top) / 2;
    pts.push({ x: edgeR - 8, y: beyond.top + beyond.h * 0.48 });
    pts.push({ x: edgeR - 22, y: beyond.bottom + 24 });
    pts.push({ x: docW * 0.56, y: gapY });
    pts.push({ x: edgeL + 26, y: gapY + 12 });
  }

  if (social && about) {
    const gapY = (social.bottom + about.top) / 2;
    pts.push({ x: edgeL, y: social.top + social.h * 0.5 });
    pts.push({ x: edgeL + 24, y: social.bottom + 22 });
    pts.push({ x: docW * 0.48, y: gapY });
    pts.push({ x: edgeR - 22, y: gapY + 10 });
  }

  if (about && finalSec) {
    const quoteTop = quoteEl ? quoteEl.top : finalSec.top + 180;
    const openBandY = (about.bottom + quoteTop) / 2;
    pts.push({ x: edgeR + 24, y: about.top + about.h * 0.48 });
    pts.push({ x: edgeR - 18, y: about.bottom + 20 });
    pts.push({ x: docW * 0.58, y: openBandY + 4 });
    pts.push({ x: docW * 0.24, y: openBandY + 10 });
    // Exit cleanly OFF the left edge of the screen so the reel never ends mid-air!
    pts.push({ x: -110, y: openBandY - 10 });
  }

  return { d: catmullRomPath(pts), width: docW, height: docH, startY };
}

/**
 * Silky 60fps continuous 35mm real-photo film strip.
 * Uses GPU-composited clip-path + tiny 96x68 thumbnails (~20 KB total) +
 * smooth rAF lerp glide so scrolling is effortless all the way to the footer.
 */
export default function ContinuousReel({ frames = REEL_FRAMES, unlocked = false }) {
  const hostRef = useRef(null);
  const clipRef = useRef(null);
  const rafRef = useRef(null);
  const stateRef = useRef({ docH: 1, startY: 380, currentY: 0, targetY: 0 });

  useEffect(() => {
    const host = hostRef.current;
    const clip = clipRef.current;
    if (!host || !clip) return;

    const tick = () => {
      const s = stateRef.current;
      const diff = s.targetY - s.currentY;
      if (Math.abs(diff) > 0.6) {
        s.currentY += diff * 0.24;
        const pct = Math.min(100, Math.max(0, (s.currentY / s.docH) * 100));
        clip.style.clipPath = `inset(0 0 ${(100 - pct).toFixed(2)}% 0)`;
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        s.currentY = s.targetY;
        const pct = Math.min(100, Math.max(0, (s.currentY / s.docH) * 100));
        clip.style.clipPath = `inset(0 0 ${(100 - pct).toFixed(2)}% 0)`;
        rafRef.current = null;
      }
    };

    const scheduleTarget = () => {
      const sy = window.scrollY;
      const s = stateRef.current;
      // Steady Story-style vertical reel reveal all the way through the bottom of the page!
      s.targetY = sy < 10 ? 0 : Math.min(s.docH, sy + window.innerHeight * 0.78);
      if (!rafRef.current) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const build = () => {
      const { d, width, height, startY } = computeZeroTextReelPath();
      if (height < 1200 && unlocked) {
        window.requestAnimationFrame(build);
        return;
      }

      stateRef.current.docH = Math.max(1, height);
      stateRef.current.startY = startY;

      const isMob = width <= 768;
      const stripW = isMob ? 40 : 54;
      const fw = isMob ? 28 : 40;
      const fh = isMob ? 20 : 28;
      const step = isMob ? 42 : 56;

      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      svg.setAttribute('width', String(width));
      svg.setAttribute('height', String(height));
      svg.setAttribute('fill', 'none');

      const defs = document.createElementNS(ns, 'defs');
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('id', 'master-reel-path');
      path.setAttribute('d', d);
      defs.appendChild(path);
      svg.appendChild(defs);

      const shadow = document.createElementNS(ns, 'use');
      shadow.setAttribute('href', '#master-reel-path');
      shadow.setAttribute('stroke', 'rgba(24,23,21,0.12)');
      shadow.setAttribute('stroke-width', String(stripW + 4));
      shadow.setAttribute('transform', 'translate(0, 6)');
      svg.appendChild(shadow);

      const base = document.createElementNS(ns, 'use');
      base.setAttribute('href', '#master-reel-path');
      base.setAttribute('stroke', '#1b1a18');
      base.setAttribute('stroke-width', String(stripW));
      svg.appendChild(base);

      const framesG = document.createElementNS(ns, 'g');
      svg.appendChild(framesG);

      host.innerHTML = '';
      host.appendChild(svg);

      const totalLen = path.getTotalLength();
      const count = Math.floor(totalLen / step);
      const frag = document.createDocumentFragment();

      for (let i = 0; i <= count; i++) {
        const dist = i * step + step * 0.45;
        if (dist > totalLen) break;
        const pt = path.getPointAtLength(dist);
        const p1 = path.getPointAtLength(Math.max(0, dist - 3));
        const p2 = path.getPointAtLength(Math.min(totalLen, dist + 3));
        const angle = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;

        const wg = document.createElementNS(ns, 'g');
        wg.setAttribute(
          'transform',
          `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${angle.toFixed(1)})`
        );

        const im = document.createElementNS(ns, 'image');
        const src = frames[i % frames.length];
        im.setAttribute('href', src);
        im.setAttributeNS('http://www.w3.org/1999/xlink', 'href', src);
        im.setAttribute('x', String(-fw / 2));
        im.setAttribute('y', String(-fh / 2));
        im.setAttribute('width', String(fw));
        im.setAttribute('height', String(fh));
        im.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        wg.appendChild(im);

        [-1, 1].forEach((side) => {
          const sy = side * (stripW / 2 - 5.6) - 2.1;
          [-12, 0, 12].forEach((dx) => {
            const h = document.createElementNS(ns, 'rect');
            h.setAttribute('x', String(dx - 3));
            h.setAttribute('y', String(sy));
            h.setAttribute('width', '6');
            h.setAttribute('height', '4.2');
            h.setAttribute('rx', '1');
            h.setAttribute('fill', '#f6f4ef');
            wg.appendChild(h);
          });
        });
        frag.appendChild(wg);
      }
      framesG.appendChild(frag);
      scheduleTarget();
    };

    const t = window.setTimeout(build, unlocked ? 60 : 140);
    window.addEventListener('resize', build);
    window.addEventListener('scroll', scheduleTarget, { passive: true });
    return () => {
      window.clearTimeout(t);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', build);
      window.removeEventListener('scroll', scheduleTarget);
    };
  }, [frames, unlocked]);

  return (
    <div ref={clipRef} className="continuous-reel-layer" aria-hidden="true">
      <div ref={hostRef} className="continuous-reel-inner" />
    </div>
  );
}
