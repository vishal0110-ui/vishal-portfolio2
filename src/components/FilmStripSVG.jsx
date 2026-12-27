import { useEffect, useRef } from 'react';

const DEFAULT_FRAMES = [
  '/images/tape-01-table-tennis.jpg',
  '/images/tape-02-hackathon.jpg',
  '/images/tape-03-student-council.jpg',
  '/images/tape-04-coding.jpg',
  '/images/tape-05-presentation.jpg',
  '/images/beyond-01-thumb.jpg',
  '/images/beyond-02-thumb.jpg',
  '/images/beyond-03-thumb.jpg',
  '/images/beyond-04-thumb.jpg',
];

/**
 * Renders an authentic 35mm perforated film strip populated with REAL miniature
 * photographs positioned tangent-by-tangent along an SVG path.
 */
export default function FilmStripSVG({
  variant = 'story-wave',
  frames = DEFAULT_FRAMES,
  className = '',
  progress = 1, // 0..1 reveal amount for cassette unspooling
}) {
  const svgRef = useRef(null);
  const pathRef = useRef(null);
  const framesGroupRef = useRef(null);

  const configs = {
    'cassette-spout': {
      viewBox: '0 0 600 480',
      d: 'M 250 -10 C 260 110, 390 125, 360 265 C 330 390, 210 385, 225 500',
      stripWidth: 50,
      frameW: 36,
      frameH: 26,
      step: 46,
    },
    'story-wave': {
      viewBox: '0 0 2400 460',
      d: 'M -40 315 C 210 205, 420 400, 660 270 C 900 140, 860 35, 1080 78 C 1300 120, 1250 385, 1540 365 C 1830 345, 1870 62, 2110 118 C 2250 150, 2320 270, 2450 245',
      stripWidth: 58,
      frameW: 44,
      frameH: 30,
      step: 54,
    },
    'beyond-flow': {
      viewBox: '0 0 1440 160',
      d: 'M -40 108 C 290 142, 620 55, 960 72 C 1180 82, 1340 48, 1480 28',
      stripWidth: 52,
      frameW: 40,
      frameH: 27,
      step: 50,
    },
    'social-arc': {
      viewBox: '0 0 1440 150',
      d: 'M -40 40 C 310 132, 760 24, 1140 94 C 1295 122, 1390 102, 1480 76',
      stripWidth: 52,
      frameW: 40,
      frameH: 27,
      step: 50,
    },
    'closing-curve': {
      viewBox: '0 0 1440 240',
      d: 'M -60 185 C 260 30, 720 42, 1080 125 C 1260 165, 1380 112, 1500 48',
      stripWidth: 58,
      frameW: 44,
      frameH: 30,
      step: 54,
    },
  };

  const cfg = configs[variant] || configs['story-wave'];
  const pathId = `fp-${variant}`;

  useEffect(() => {
    const pathEl = pathRef.current;
    const gEl = framesGroupRef.current;
    if (!pathEl || !gEl) return;

    const totalLen = pathEl.getTotalLength();
    gEl.innerHTML = '';

    const ns = 'http://www.w3.org/2000/svg';
    const clipIdPrefix = `clip-${variant}`;
    const count = Math.floor(totalLen / cfg.step);

    for (let i = 0; i <= count; i++) {
      const dist = i * cfg.step + cfg.step * 0.45;
      if (dist > totalLen) break;
      const pt = pathEl.getPointAtLength(dist);
      const p1 = pathEl.getPointAtLength(Math.max(0, dist - 3));
      const p2 = pathEl.getPointAtLength(Math.min(totalLen, dist + 3));
      const angle = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;

      const wrap = document.createElementNS(ns, 'g');
      wrap.setAttribute(
        'transform',
        `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${angle.toFixed(1)})`
      );

      // Dark film frame recess
      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('x', String(-cfg.frameW / 2));
      rect.setAttribute('y', String(-cfg.frameH / 2));
      rect.setAttribute('width', String(cfg.frameW));
      rect.setAttribute('height', String(cfg.frameH));
      rect.setAttribute('rx', '2');
      rect.setAttribute('fill', '#2a2825');
      wrap.appendChild(rect);

      // Real photograph thumbnail clipped neatly inside the film frame
      const img = document.createElementNS(ns, 'image');
      const src = frames[i % frames.length];
      img.setAttribute('href', src);
      img.setAttributeNS('http://www.w3.org/1999/xlink', 'href', src);
      img.setAttribute('x', String(-cfg.frameW / 2 + 1));
      img.setAttribute('y', String(-cfg.frameH / 2 + 1));
      img.setAttribute('width', String(cfg.frameW - 2));
      img.setAttribute('height', String(cfg.frameH - 2));
      img.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      img.setAttribute('data-clip', `${clipIdPrefix}-${i}`);
      wrap.appendChild(img);

      // Top & bottom sprocket holes flanking each frame
      [-1, 1].forEach((side) => {
        const sy = side * (cfg.stripWidth / 2 - 6.2) - 2.3;
        [-13, 0, 13].forEach((dx) => {
          const hole = document.createElementNS(ns, 'rect');
          hole.setAttribute('x', String(dx - 3.2));
          hole.setAttribute('y', String(sy));
          hole.setAttribute('width', '6.4');
          hole.setAttribute('height', '4.6');
          hole.setAttribute('rx', '1');
          hole.setAttribute('fill', '#f6f4ef');
          wrap.appendChild(hole);
        });
      });

      gEl.appendChild(wrap);
    }
  }, [variant, cfg.step, cfg.frameW, cfg.frameH, cfg.stripWidth, frames]);

  return (
    <div
      className={`film-ribbon film-ribbon--${variant} ${className}`}
      aria-hidden="true"
      style={
        variant === 'cassette-spout'
          ? {
              clipPath: `inset(0 0 ${Math.max(0, (1 - progress) * 100)}% 0)`,
              opacity: progress > 0.01 ? 1 : 0,
            }
          : undefined
      }
    >
      <svg
        ref={svgRef}
        viewBox={cfg.viewBox}
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <path id={pathId} ref={pathRef} d={cfg.d} />
        </defs>
        {/* Subtle drop shadow */}
        <use
          href={`#${pathId}`}
          stroke="rgba(24,23,21,0.14)"
          strokeWidth={cfg.stripWidth + 5}
          transform="translate(0, 7)"
        />
        {/* Celluloid base */}
        <use href={`#${pathId}`} stroke="#1b1a18" strokeWidth={cfg.stripWidth} />
        {/* Real miniature photographs + sprocket holes */}
        <g ref={framesGroupRef} />
      </svg>
    </div>
  );
}
