(function () {
  // --- Synthesized Mechanical Cassette SFX (Web Audio API, no fake voice!) ---
  const sfx = {
    ctx: null, muted: false, lastTick: 0, lastSos: 0, tickBuf: null, realTickBuf: null, realLoading: false,
    ensure() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        const n = Math.floor(this.ctx.sampleRate * 0.018);
        this.tickBuf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
        const d = this.tickBuf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      if (!this.realTickBuf && !this.realLoading) this.loadRealTick();
      return this.ctx;
    },
    loadRealTick() {
      if (this.realLoading || !this.ctx) return;
      this.realLoading = true;
      fetch('/public/audio/scroll-tick.wav')
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((ab) => (ab && this.ctx ? this.ctx.decodeAudioData(ab) : null))
        .then((dec) => { if (dec) this.realTickBuf = dec; })
        .catch(() => {});
    },
    burst(dur = 0.045, freq = 1400, peak = 0.09, q = 1.6) {
      const ctx = this.ensure(); if (!ctx) return;
      const n = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, n, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
      const g = ctx.createGain(); const t = ctx.currentTime;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(t);
    },
    pencilInsert() {
      const ctx = this.ensure(); if (!ctx) return;
      this.burst(0.05, 1900, 0.14, 2.2);
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = 'triangle'; o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(98, t + 0.065);
      g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.09);
    },
    pencilEject() { this.burst(0.038, 1200, 0.1, 1.8); },
    click() {
      const ctx = this.ensure(); if (!ctx) return;
      this.burst(0.03, 2400, 0.12, 2.5);
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = 'sine'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(62, t + 0.05);
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.06);
    },
    stop() {
      const ctx = this.ensure(); if (!ctx) return;
      this.burst(0.06, 900, 0.18, 1.2);
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = 'square'; o.frequency.setValueAtTime(135, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.07);
      g.gain.setValueAtTime(0.07, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.08);
    },
    sos() {
      const now = performance.now();
      if (now - this.lastSos < 820) return;
      this.lastSos = now;
      const ctx = this.ensure();
      if (!ctx) return;
      const t0 = ctx.currentTime;
      const pattern = [[0.0, 0.06, 740], [0.10, 0.06, 740], [0.20, 0.06, 740], [0.32, 0.12, 590], [0.48, 0.12, 590]];
      pattern.forEach(([off, dur, freq]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(freq, t0 + off);
        g.gain.setValueAtTime(0.0001, t0 + off);
        g.gain.exponentialRampToValueAtTime(0.085, t0 + off + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + off + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(t0 + off); o.stop(t0 + off + dur + 0.01);
      });
    },
    tick() {
      const now = performance.now();
      if (now - this.lastTick < 62) return;
      this.lastTick = now;
      const ctx = this.ensure();
      if (!ctx) return;
      const src = ctx.createBufferSource();
      const g = ctx.createGain();
      if (this.realTickBuf) {
        src.buffer = this.realTickBuf;
        src.playbackRate.value = 0.94 + Math.random() * 0.13;
        g.gain.value = 0.42;
        src.connect(g); g.connect(ctx.destination); src.start(ctx.currentTime);
        return;
      }
      if (!this.tickBuf) return;
      src.buffer = this.tickBuf;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600 + Math.random() * 400; f.Q.value = 3.0;
      g.gain.value = 0.028;
      src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(ctx.currentTime);
    },
    slide() { this.burst(0.04, 1500, 0.07, 1.4); },
    rewind(durSec = 1.5) {
      const ctx = this.ensure(); if (!ctx) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(180, t);
      o.frequency.exponentialRampToValueAtTime(520, t + 0.25);
      o.frequency.linearRampToValueAtTime(470, t + Math.max(0.35, durSec - 0.18));
      o.frequency.exponentialRampToValueAtTime(110, t + durSec);
      f.type = 'bandpass'; f.frequency.value = 650; f.Q.value = 2.4;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.055, t + 0.12);
      g.gain.setValueAtTime(0.05, t + Math.max(0.2, durSec - 0.2));
      g.gain.exponentialRampToValueAtTime(0.0001, t + durSec);
      o.connect(f); f.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + durSec + 0.02);
      this.click();
      setTimeout(() => this.stop(), Math.max(120, durSec * 1000 - 40));
    },
  };

  // Ultra-lightweight 96x68 optimized mini-thumbnails (~20 KB total vs 2+ MB!)
  const ALL_FRAMES = [
    '/public/images/reel_frames/f0.jpg',
    '/public/images/reel_frames/f1.jpg',
    '/public/images/reel_frames/f2.jpg',
    '/public/images/reel_frames/f3.jpg',
    '/public/images/reel_frames/f4.jpg',
    '/public/images/reel_frames/f5.jpg',
    '/public/images/reel_frames/f6.jpg',
    '/public/images/reel_frames/f7.jpg',
    '/public/images/reel_frames/f8.jpg',
  ];

  const IDENTITY = {
    brand: 'VISHAL', name: 'Vishal Prajapati', cassetteTitle: "VISHAL'S STORY",
    poem: ['Part-time overthinker,', 'full-time dreamer,', 'and professionally good at', 'doing things my own way.'],
    tagline: 'Not here to fit in, just here to stand out.',
    intro: 'A little crazy, naturally creative, and full of unexpected ideas. I turn random thoughts into projects, problems into opportunities, and boring moments into entertainment. Still figuring life out, but doing it with style, sarcasm, and zero boring vibes.',
    aboutHeading: 'Not just another guy with a laptop.',
    aboutDesc: "I'm passionate about technology, creativity, event management, and exploring things beyond my comfort zone. Still figuring life out, but doing it with style, sarcasm, and zero boring vibes.",
    highlights: [
      ['Creative by nature:', 'Always looking for a different perspective.'],
      ['Tech enthusiast:', 'Exploring AI, coding, and new technologies.'],
      ['Team player:', 'Love collaborating and bringing ideas together.'],
      ['A little competitive:', "Losing isn't exactly my favourite activity."],
      ['Always evolving:', 'Learning, experimenting, failing, and trying again.'],
    ],
    finalQuote: 'Different roles. Different stories. One personality. Still under development, but the potential is already dangerous.',
    finalSub: "This isn't the final version of my story. It's just the beginning.",
    footerSig: 'Vishal Prajapati — Still under development.',
  };

  const NAV = [
    { id: 'home', label: 'Home' },
    { id: 'story', label: 'Story' },
    { id: 'beyond', label: 'Beyond' },
    { id: 'social', label: 'Social' },
    { id: 'about', label: 'About' },
  ];

  const TAPES = [
    { id: 'tape-01', num: '01', tag: 'TAPE 01', title: 'Beyond the Classroom – The Competitive Side', role: 'TABLE TENNIS PLAYER', style: 'gold-spine', word: 'Vishal 02', img: '/public/images/tape-01-table-tennis.jpg', audio: '/public/audio/tape-01.mp3', pos: 'center 32%', dur: 17.79, lines: ['Not every battle happens in the classroom.', 'From table tennis to competing in different activities,', 'I learned that winning is great,', 'but the real fun is in the game.', 'Discipline, focus, and a little competitive attitude never hurt!'] },
    { id: 'tape-02', num: '02', tag: 'TAPE 02', title: 'Building Ideas, Building Connections', role: 'HACKATHON PARTICIPANT – CODING HUB', style: 'clean-photo', word: '24 HR', img: '/public/images/tape-02-hackathon.jpg', audio: '/public/audio/tape-02.mp3', pos: 'center 22%', dur: 20.61, lines: ['Stepped into the world of hackathons,', 'where ideas meet deadlines and creativity meets teamwork.', 'Participated in a 24-hour on-campus hackathon,', 'collaborating with my team to tackle real-world industry challenges.', 'Because sometimes the best ideas come under the most pressure!'] },
    { id: 'tape-03', num: '03', tag: 'TAPE 03', title: 'Taking the Lead – Making Things Happen', role: 'STUDENT COUNCIL DIGITAL HEAD / EVENT TEAM', style: 'sky-editorial', word: 'Lead', img: '/public/images/tape-03-student-council.jpg', audio: '/public/audio/tape-03.mp3', pos: 'center 28%', dur: 18.99, lines: ['From being a participant to taking responsibility,', 'I explored event coordination, digital management, and teamwork.', 'Being a Student Council Digital Head taught me that', "leadership isn't just about having a title;", "it's about taking initiative and making things happen."] },
    { id: 'tape-04', num: '04', tag: 'TAPE 04', title: 'Turning Curiosity into Code', role: 'DEVELOPER / TECH ENTHUSIAST', style: 'warm-studio', word: 'Code', img: '/public/images/tape-04-coding.jpg', audio: '/public/audio/tape-04.mp3', pos: 'center 32%', dur: 19.07, lines: ['A laptop, countless ideas,', 'and sometimes errors that make absolutely no sense!', 'Exploring coding, AI, and development,', 'experimenting with new technologies,', 'turning imagination into something real. Still learning, still debugging!'] },
    { id: 'tape-05', num: '05', tag: 'TAPE 05', title: 'From Learning to Leading the Room', role: 'PRESENTER / PUBLIC SPEAKER', style: 'forest-serif', word: 'Speak', img: '/public/images/tape-05-presentation.jpg', audio: '/public/audio/tape-05.mp3', pos: 'center 20%', dur: 16.27, lines: ['Sharing ideas, presenting concepts,', 'and stepping in front of an audience helped me build confidence.', 'Because having a great idea is one thing,', 'but knowing how to present it', 'and make people listen is another.'] },
  ];

  const VIDEOS = [
    { id: 'beyond-01', category: 'Creative Media', title: 'Video Editor', label: 'Creative Media – Video Editing', desc: 'I turn raw footage into engaging stories through creative editing, transitions, sound effects, and colour grading. From reels to event videos, I bring ideas to life frame by frame.', src: '/public/videos/beyond-01-creative-media.mp4', thumb: '/public/images/beyond-01-thumb.jpg', pos: 'center center', badge: 'CLIP 01 · 0:31' },
    { id: 'beyond-02', category: 'The Hackathon Experience', title: 'Hackathon Participant', label: 'Hackathon – Team Collaboration', desc: 'Took part in a 24-hour on-campus hackathon, collaborating with a team, working on technical challenges, and experiencing real-world problem-solving under pressure.', src: '/public/videos/beyond-02-hackathon.mp4', thumb: '/public/images/beyond-02-thumb.jpg', pos: 'center 24%', badge: 'CLIP 02 · 0:28' },
    { id: 'beyond-03', category: 'Intro Reel & Motion Design', title: 'Animated Intro Reel', label: 'Intro Reel – Motion Graphics & Voiceover', desc: 'A playful motion-graphics intro combining cutout portraits, sticky-note editing humor, and highlights from engineering, video editing, and hackathons—all in one 49-second reel.', src: '/public/videos/beyond-03-intro-reel.mp4', thumb: '/public/images/beyond-03-thumb.jpg', pos: 'center 42%', badge: 'CLIP 03 · 0:49' },
    { id: 'beyond-04', category: 'Digital Storytelling', title: 'Video Editor & Content Creator', label: 'Digital Storytelling – Content Creation', desc: 'Creating visual stories, experimenting with creative concepts, capturing experiences, and producing content that reflects my personality and perspective.', src: '/public/videos/beyond-04-storytelling.mp4', thumb: '/public/images/beyond-04-thumb.jpg', pos: 'center center', badge: 'CLIP 04 · 0:25' },
  ];

  const DECK = [
    { counter: '01 / 04', top: 'Edit', bottom: 'Creative Media', thumb: '/public/images/beyond-01-thumb.jpg', headline: 'Cut, grade, repeat', body: 'Showreel featuring creative video editing, transitions, sound effects, cinematic cuts, and colour grading—bringing ideas to life frame by frame.', link: 'Watch showreel →', vidIdx: 0 },
    { counter: '02 / 04', top: '24h', bottom: 'Hackathon Day', thumb: '/public/images/beyond-02-thumb.jpg', headline: 'Built under pressure', body: 'Inside the 24-hour on-campus hackathon—laptops, debugging, teamwork, and solving real-world challenges when deadlines hit hard.', link: 'Watch clip →', vidIdx: 1 },
    { counter: '03 / 04', top: 'Intro', bottom: 'Motion Reel', thumb: '/public/images/beyond-03-thumb.jpg', headline: "Hi, I'm Vishal", body: 'An animated cutout intro reel mixing engineering, video editing, sticky-note chaos, and hackathon memories—because why sleep.', link: 'Watch reel →', vidIdx: 2 },
    { counter: '04 / 04', top: 'Story', bottom: 'Digital Diary', thumb: '/public/images/beyond-04-thumb.jpg', headline: 'Turning thoughts into frames', body: 'Talking-head storytelling, punchy captions, and everyday campus moments edited into watchable digital content.', link: 'Watch clip →', vidIdx: 3 },
  ];

  const SOCIALS = [
    { id: 'instagram', label: 'Instagram', handle: '@simply_edit0_0', href: 'https://www.instagram.com/simply_edit0_0' },
    { id: 'linkedin', label: 'LinkedIn', handle: 'vishal-prajapati-91294433', href: 'https://www.linkedin.com/in/vishal-prajapati-91294433' },
    { id: 'github', label: 'GitHub', handle: '@vishal0110-ui', href: 'https://github.com/vishal0110-ui' },
    { id: 'email', label: 'Email', handle: 'via0110hal@gmail.com', href: 'mailto:via0110hal@gmail.com' },
  ];

  const ICONS = {
    instagram: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    linkedin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="2" width="20" height="20" rx="4"/><path d="M8 11v5M8 8v.01M12 16v-5c0-1.5 4-1.5 4 0v5"/></svg>',
    github: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',
    email: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
  };

  function catmullRomPath(pts) {
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += ` C ${(p1.x + (p2.x - p0.x) / 6).toFixed(1)} ${(p1.y + (p2.y - p0.y) / 6).toFixed(1)}, ${(p2.x - (p3.x - p1.x) / 6).toFixed(1)} ${(p2.y - (p3.y - p1.y) / 6).toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  function fmt(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  document.getElementById('root').innerHTML = `
    <div class="page-shell">
      <header class="site-nav" role="banner">
        <div class="site-nav__inner">
          <a href="#home" class="site-nav__brand" data-nav="home">${IDENTITY.brand}</a>
          <nav class="site-nav__links">
            ${NAV.map((n, i) => `<a href="#${n.id}" class="site-nav__link ${i === 0 ? 'is-active' : ''}" data-nav="${n.id}">${n.label}</a>`).join('')}
          </nav>
          <button type="button" class="site-nav__toggle" id="menuToggle" aria-label="Menu">☰</button>
        </div>
        <div class="site-nav__drawer" id="mobileDrawer" style="display:none">
          ${NAV.map((n) => `<a href="#${n.id}" class="site-nav__drawer-link" data-nav="${n.id}">${n.label}</a>`).join('')}
        </div>
      </header>

      <!-- ONE unbroken full-page 35mm real-photo film strip -->
      <div class="continuous-reel-layer" id="continuousReelLayer" aria-hidden="true"></div>

      <main>
        <section id="home" class="hero">
          <div class="hero__left" id="heroLeft">
            <p class="hero__poem">${IDENTITY.poem.join('<br />')}</p>
            <div class="hero__identity">
              <h1 class="hero__title">This is, <em>Vishal.</em></h1>
              <p class="hero__tagline">${IDENTITY.tagline}</p>
              <p class="hero__intro">${IDENTITY.intro}</p>
            </div>
          </div>

          <div class="hero__stage">
            <div class="cassette-anchor" id="cassetteAnchor">
              <div class="cassette-wrapper" id="cassetteWrap" style="transform:rotate(16deg) scale(1)">
                <div class="cassette">
                  <span class="cassette__screw cassette__screw--tl"></span>
                  <span class="cassette__screw cassette__screw--tr"></span>
                  <span class="cassette__screw cassette__screw--bl"></span>
                  <span class="cassette__screw cassette__screw--br"></span>
                  <div class="cassette__label">
                    <div class="cassette__title">${IDENTITY.cassetteTitle}</div>
                    <div class="cassette__window">
                      <div class="cassette__reel cassette__reel--left" id="reelL"></div>
                      <!-- Pencil is a SIBLING of the spinning reel so it cranks smoothly instead of spinning 980° into the header! -->
                      <button type="button" class="cassette-pencil is-docked" id="pencilBtn" aria-label="Click pencil to insert into cassette reel">
                        <span class="pencil-shaft"><span class="pencil-tip"></span></span>
                      </button>
                      <div class="cassette__tape-bridge"></div>
                      <div class="cassette__reel" id="reelR"></div>
                    </div>
                    <div class="cassette__meta"><span>A</span><span>Side A</span><span>C60</span></div>
                    <div class="cassette__stripes"><span></span><span></span><span></span><span></span></div>
                  </div>
                  <div class="cassette__bottom-lip">
                    <span class="cassette__hole cassette__hole--round"></span>
                    <span class="cassette__hole"></span>
                    <span class="cassette__hole"></span>
                    <span class="cassette__hole cassette__hole--round"></span>
                  </div>
                </div>
              </div>

              <button type="button" class="hero__click-hint" id="clickHint">← CLICK ME FIRST</button>
              <button type="button" class="hero__scroll-note" id="scrollCue" style="display:none">
                <svg width="24" height="32" viewBox="0 0 24 32" fill="none"><path d="M14 2 C 12 10, 12 18, 12 26 M 6 20 L 12 27 L 18 20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
                <span>SCROLL NOW</span>
              </button>
            </div>
          </div>

          <button type="button" class="hero__sound-cue" id="heroSoundCue">
            <span id="heroSoundIcon">🔊</span>
            <span id="heroSoundText">TURN YOUR SOUND ON. THIS TAPE TALKS.</span>
          </button>
        </section>

        <section id="story" class="story-pin-outer">
          <div class="story-pin-sticky">
            <div class="story-section__header">
              <h2 class="story-section__title">The Story So Far</h2>
              <div class="story-section__controls">
                <button type="button" class="circle-arrow" id="storyPrev" aria-label="Previous">‹</button>
                <button type="button" class="circle-arrow" id="storyNext" aria-label="Next">›</button>
              </div>
            </div>

            <div class="story-track-viewport" id="storyViewport">
              <div class="story-track" id="storyTrack">
                ${TAPES.map(
                  (t, idx) => `
                  <article class="story-card-wrap">
                    ${idx === 0 ? `
                      <div class="story-start-callout" aria-hidden="true">
                        <span class="story-start-callout__label">START<br />HERE</span>
                        <svg viewBox="0 0 60 52" fill="none" class="story-start-callout__arrow">
                          <path d="M 10 8 C 4 28, 22 44, 48 34 M 40 27 L 50 33 L 43 43" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                      </div>` : ''}
                    <div class="tape-flip" id="flip-${t.id}">
                      <div class="tape-flip__inner">
                        <div class="tape-face tape-front">
                          <img class="tape-front__photo" style="object-position:${t.pos}" src="${t.img}" alt="${t.title}" />
                          ${t.style !== 'clean-photo' ? '<div class="tape-front__scrim"></div>' : ''}
                          ${t.style === 'gold-spine' ? `<div class="tape-front__spine"><span>${t.word}</span></div>` : ''}
                          ${t.style !== 'gold-spine' && t.style !== 'clean-photo' ? `<div class="tape-front__poster-word">${t.word}</div>` : ''}
                          <div class="tape-front__actions">
                            <div class="tape-btn-group">
                              <button type="button" class="tape-action-btn tape-action-btn--hear" data-hear="${t.id}">▶ Hear it</button>
                              <button type="button" class="tape-action-btn tape-action-btn--read" data-read="${t.id}">Read it</button>
                            </div>
                            <span class="tape-tag">${t.tag}</span>
                          </div>
                        </div>
                        <div class="tape-face tape-back">
                          <div class="tape-back__top"><span>Tape ${t.num}</span><span id="time-${t.id}">00:00</span></div>
                          <div class="tape-back__lines" id="lines-${t.id}">
                            ${t.lines.map((l) => `<p class="tape-back__line is-read">${l}</p>`).join('')}
                          </div>
                          <div class="tape-back__footer">
                            <div class="tape-back__progress"><div class="tape-back__progress-fill" id="prog-${t.id}" style="width:0%"></div></div>
                            <button type="button" class="tape-stop-btn" data-stop="${t.id}">■ Stop</button>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="story-meta">
                      <h3 class="story-meta__title">${t.title}</h3>
                      <p class="story-meta__role">${t.role}</p>
                    </div>
                  </article>`
                ).join('')}
              </div>
            </div>
          </div>
        </section>

        <section id="beyond" class="beyond-editorial">
          <div class="beyond-editorial__stage">
            <div class="beyond-editorial__left">
              <p class="beyond-editorial__poem">Beyond the classroom,<br />captured in motion.</p>
              <div class="beyond-editorial__heading-row">
                <h2 class="beyond-editorial__headline" id="beyondTitle"></h2>
                <div class="beyond-editorial__hand">
                  <span>YES, THAT'S REALLY ME :)</span>
                  <svg viewBox="0 0 92 38" fill="none"><path d="M 4 30 C 30 34, 58 22, 84 8 M 74 6 L 86 7 L 80 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </div>
              </div>
              <p class="beyond-editorial__desc" id="beyondDesc"></p>
              <div class="beyond-editorial__selector" id="beyondTabs">
                ${VIDEOS.map((v, i) => `<button type="button" class="beyond-tab ${i === 0 ? 'is-active' : ''}" data-tab="${i}"><span class="beyond-tab__num">0${i + 1}</span><span>${v.category}</span></button>`).join('')}
              </div>
            </div>
            <div class="beyond-editorial__feature" id="beyondFeature"></div>
          </div>

          <div class="beyond-mini-strip">
            ${VIDEOS.map((v, i) => `
              <button type="button" class="beyond-mini-card ${i === 0 ? 'is-active' : ''}" data-mini="${i}">
                <img src="${v.thumb}" style="object-position:${v.pos}" alt="${v.label}" />
                <span class="beyond-mini-card__play">▶</span>
                <span class="beyond-mini-card__label">${v.title}</span>
              </button>`).join('')}
          </div>
        </section>

        <section id="social" class="social-section">
          <div class="social-section__head">
            <h2 class="social-section__title">Me on Social Media</h2>
            <p class="social-section__sub">Not on my resume, but it should be.</p>
          </div>
          <div class="social-stage">
            <p class="social-stage__mantra">Posted.<br />Flopped.<br />Posted again.</p>
            <div class="deck-wrap">
              <button type="button" class="circle-arrow" id="deckPrev" aria-label="Previous card">‹</button>
              <div class="deck-stack" id="deckStack">
                <div class="deck-ghost deck-ghost--1"></div>
                <div class="deck-ghost deck-ghost--2"></div>
                <article class="deck-card" id="deckCard"></article>
              </div>
              <button type="button" class="circle-arrow" id="deckNext" aria-label="Next card">›</button>
            </div>
          </div>

          <div class="social-links-bar">
            ${SOCIALS.map((s) => `
              <a class="social-link-item" href="${s.href}" ${s.id === 'email' ? '' : 'target="_blank" rel="noreferrer"'}>
                ${ICONS[s.id]}
                <span class="social-link-item__text">
                  <span class="social-link-item__name">${s.label}</span>
                  <span class="social-link-item__handle">${s.handle}</span>
                </span>
              </a>`).join('')}
          </div>
        </section>

        <section id="about" class="about-section">
          <div class="about-frame">
            <div class="about-frame__mat"><img class="about-frame__img" src="/public/images/about-portrait.jpg" alt="Vishal Prajapati" /></div>
          </div>
          <div class="about-copy">
            <h2 class="about-copy__heading">${IDENTITY.aboutHeading}</h2>
            <p class="about-copy__desc">${IDENTITY.aboutDesc}</p>
            <ul class="about-highlights">
              ${IDENTITY.highlights.map(([k, v]) => `<li><span><strong style="color:var(--ink);font-weight:600">${k}</strong> ${v}</span></li>`).join('')}
            </ul>
          </div>
        </section>

        <section class="final-section">
          <div class="final-section__content">
            <h2 class="final-section__quote">${IDENTITY.finalQuote}</h2>
            <p class="final-section__sub">${IDENTITY.finalSub}</p>
            <button type="button" class="wispr-cta" id="voiceBtn">
              <span class="wispr-cta__wave"><span></span><span></span><span></span><span></span><span></span><span></span></span>
              <span>Listen to my story</span>
            </button>
          </div>
        </section>
      </main>

      <footer class="site-footer">
        <div class="site-footer__inner">
          <nav class="site-footer__nav">${NAV.map((n) => `<a href="#${n.id}" data-nav="${n.id}">${n.label}</a>`).join('')}</nav>
          <div class="site-footer__bottom">
            <p class="site-footer__note">Personal documentary portfolio of ${IDENTITY.name}. Built with warmth, sarcasm, and zero boring vibes.</p>
            <p class="site-footer__signature">${IDENTITY.footerSig}</p>
          </div>
        </div>
      </footer>

      <aside class="tape-deck-hud" id="tapeDeckHud" aria-label="Interactive tape deck">
        <div class="tape-deck__lcd">
          <div class="tape-deck__lcd-left">
            <span class="tape-deck__led" id="deckLed"></span>
            <span class="tape-deck__status" id="deckStatus">READY — PICK A TAPE</span>
          </div>
          <span class="tape-deck__timer" id="deckTimer">00:00</span>
          <div class="tape-deck__progress"><div class="tape-deck__progress-bar" id="deckProg" style="width:0%"></div></div>
        </div>
        <div class="tape-deck__keys">
          <div class="deck-key-slot">
            <span class="deck-key-label">◄◄/REWIND</span>
            <button type="button" class="deck-key-cap" id="keyRewind" title="Rewind"><span id="rewindGlyph">◄◄</span></button>
          </div>
          <div class="deck-key-slot">
            <span class="deck-key-label">STOP</span>
            <button type="button" class="deck-key-cap" id="keyStop" title="Stop"><span class="deck-key__stop-dot"></span></button>
          </div>
          <div class="deck-key-slot">
            <span class="deck-key-label">SOUND</span>
            <button type="button" class="deck-key-cap" id="keySound" title="Toggle sound"><span id="soundIcon">🔊</span></button>
          </div>
        </div>
      </aside>

      <div id="modalRoot"></div>
    </div>
  `;

  // --- State ---
  let pencilEngaged = false;
  let activeTape = null;
  let activeAudio = null;
  let elapsed = 0;
  let timer = null;
  let deckIdx = 0;
  let beyondIdx = 0;
  let isAtEnd = false;
  let isRewinding = false;
  let rewindRaf = null;
  let nudgeTimer = null;
  let lastScrollTickY = 0;
  let reelDocH = 1;
  let reelCurrentY = 0;
  let reelTargetY = 0;
  let reelRaf = null;
  let scrollRaf = null;
  let storyCurX = 0;
  let storyTargetX = 0;
  // Cached layout metrics (zero getBoundingClientRect thrashing during scroll!)
  let storyTopCached = 0;
  let storyScrollableCached = 1;
  let storyOverflowCached = 0;
  let docMaxScrollCached = 1;

  const heroLeft = document.getElementById('heroLeft');
  const cassetteAnchor = document.getElementById('cassetteAnchor');
  const cassetteWrap = document.getElementById('cassetteWrap');
  const pencilBtn = document.getElementById('pencilBtn');
  const clickHint = document.getElementById('clickHint');
  const scrollCue = document.getElementById('scrollCue');
  const reelL = document.getElementById('reelL');
  const reelR = document.getElementById('reelR');
  const storyOuter = document.getElementById('story');
  const storyTrack = document.getElementById('storyTrack');
  const tapeDeckHud = document.getElementById('tapeDeckHud');
  const deckStatus = document.getElementById('deckStatus');
  const deckTimer = document.getElementById('deckTimer');
  const deckProg = document.getElementById('deckProg');
  const deckLed = document.getElementById('deckLed');
  const rewindGlyph = document.getElementById('rewindGlyph');
  const reelHost = document.getElementById('continuousReelLayer');

  function applyScrollLock() {
    const locked = !pencilEngaged;
    document.documentElement.classList.toggle('scroll-locked', locked);
    document.body.classList.toggle('scroll-locked', locked);
  }

  function triggerNudge() {
    pencilBtn.classList.remove('is-nudged');
    clickHint.classList.remove('is-nudged');
    void pencilBtn.offsetWidth;
    pencilBtn.classList.add('is-nudged');
    clickHint.classList.add('is-nudged');
    sfx.sos();
    if (nudgeTimer) clearTimeout(nudgeTimer);
    nudgeTimer = setTimeout(() => {
      pencilBtn.classList.remove('is-nudged');
      clickHint.classList.remove('is-nudged');
    }, 600);
  }

  window.addEventListener('wheel', (e) => {
    if (!pencilEngaged && e.deltaY > 4) { e.preventDefault(); triggerNudge(); }
  }, { passive: false });
  window.addEventListener('touchmove', (e) => {
    if (!pencilEngaged) { e.preventDefault(); triggerNudge(); }
  }, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (!pencilEngaged && ['ArrowDown', 'PageDown', 'Space', ' '].includes(e.key)) { e.preventDefault(); triggerNudge(); }
  });

  function updateMetrics() {
    if (window.innerWidth > 768) {
      storyOverflowCached = Math.max(0, storyTrack.scrollWidth - window.innerWidth + 100);
      storyOuter.style.height = `calc(100vh + ${Math.round(storyOverflowCached * 0.92)}px)`;
    } else {
      storyOverflowCached = 0;
      storyOuter.style.height = 'auto';
    }
    storyTopCached = storyOuter.offsetTop;
    storyScrollableCached = Math.max(1, storyOuter.offsetHeight - window.innerHeight);
    docMaxScrollCached = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  }

  function buildContinuousReel() {
    const docW = document.documentElement.clientWidth || window.innerWidth;
    const mainEl = document.querySelector('main') || document.body;
    const docH = Math.max(mainEl.scrollHeight, document.documentElement.scrollHeight);
    const sy = window.scrollY;
    const isMob = docW <= 768;

    const absBox = (sel) => {
      const el = sel.startsWith('#') || sel.startsWith('.') ? document.querySelector(sel) : document.getElementById(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { cx: r.left + r.width / 2, top: r.top + sy, bottom: r.bottom + sy, h: r.height };
    };

    const cassette = absBox('#cassetteWrap');
    const story = absBox('#story');
    const beyond = absBox('#beyond');
    const social = absBox('#social');
    const about = absBox('#about');
    const finalEl = absBox('.final-section');
    const quoteEl = absBox('.final-section__quote');

    const startX = cassette ? cassette.cx - (isMob ? 2 : 8) : docW * 0.68;
    // Start DEEP inside the cassette body so there is ZERO white gap as the cassette moves on scroll!
    const startY = cassette ? cassette.top + cassette.h * 0.58 : 380;
    const edgeR = docW - (isMob ? 16 : 44);
    const edgeL = isMob ? 16 : 44;

    const pts = isMob
      ? [
          { x: startX, y: startY },
          { x: startX, y: cassette ? cassette.bottom + 26 : startY + 150 },
          { x: docW * 0.64, y: story ? story.top - 12 : startY + 230 },
          { x: edgeR, y: story ? story.top + 48 : startY + 320 },
        ]
      : [
          { x: startX, y: startY },
          { x: startX, y: cassette ? cassette.bottom + 36 : startY + 180 },
          { x: startX - 80, y: cassette ? cassette.bottom + 150 : startY + 300 },
        ];
    if (story) {
      const bandTop = story.top + (isMob ? 110 : 48);
      const bandBot = story.bottom - (isMob ? 24 : 48);
      if (!isMob) {
        pts.push({ x: docW * 0.62, y: bandTop - 10 });
        pts.push({ x: edgeR, y: bandTop + 140 });
      }
      pts.push({ x: edgeR - (isMob ? 0 : 18), y: bandTop + (bandBot - bandTop) * 0.42 });
      pts.push({ x: edgeR, y: bandTop + (bandBot - bandTop) * 0.78 });
      pts.push({ x: edgeR - (isMob ? 0 : 20), y: bandBot });
    }
    if (beyond && social) {
      const gapY = (beyond.bottom + social.top) / 2;
      pts.push({ x: edgeR - (isMob ? 0 : 8), y: beyond.top + beyond.h * 0.48 });
      pts.push({ x: edgeR - (isMob ? 2 : 22), y: beyond.bottom + (isMob ? 10 : 24) });
      pts.push({ x: docW * 0.52, y: gapY });
      pts.push({ x: edgeL + (isMob ? 2 : 26), y: gapY + (isMob ? 6 : 12) });
    }
    if (social && about) {
      const gapY = (social.bottom + about.top) / 2;
      pts.push({ x: edgeL, y: social.top + social.h * 0.5 });
      pts.push({ x: edgeL + (isMob ? 2 : 24), y: social.bottom + (isMob ? 10 : 22) });
      pts.push({ x: docW * 0.5, y: gapY });
      pts.push({ x: edgeR - (isMob ? 2 : 22), y: gapY + (isMob ? 6 : 10) });
    }
    if (about && finalEl) {
      const quoteTop = quoteEl ? quoteEl.top : finalEl.top + 180;
      const openBandY = (about.bottom + quoteTop) / 2;
      pts.push({ x: edgeR + (isMob ? 0 : 24), y: about.top + about.h * 0.48 });
      pts.push({ x: edgeR - (isMob ? 2 : 18), y: about.bottom + (isMob ? 8 : 20) });
      pts.push({ x: docW * 0.56, y: openBandY + 2 });
      pts.push({ x: docW * 0.24, y: openBandY + 6 });
      pts.push({ x: -110, y: openBandY - 8 });
    }

    reelDocH = Math.max(1, docH);
    const d = catmullRomPath(pts);
    const stripW = isMob ? 26 : 54;
    const fw = isMob ? 19 : 40;
    const fh = isMob ? 13.5 : 28;
    const step = isMob ? 29 : 56;
    const holeW = isMob ? 3.4 : 6;
    const holeH = isMob ? 2.4 : 4.2;
    const holeDx = isMob ? [-6.5, 0, 6.5] : [-12, 0, 12];
    const holeInset = isMob ? 3.0 : 5.6;

    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${docW} ${docH}`);
    svg.setAttribute('width', String(docW));
    svg.setAttribute('height', String(docH));
    svg.setAttribute('fill', 'none');

    const defs = document.createElementNS(ns, 'defs');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('id', 'master-reel-path');
    path.setAttribute('d', d);
    defs.appendChild(path);
    svg.appendChild(defs);

    const sh = document.createElementNS(ns, 'use');
    sh.setAttribute('href', '#master-reel-path');
    sh.setAttribute('stroke', 'rgba(24,23,21,0.12)');
    sh.setAttribute('stroke-width', String(stripW + 4));
    sh.setAttribute('transform', 'translate(0, 6)');
    svg.appendChild(sh);

    const base = document.createElementNS(ns, 'use');
    base.setAttribute('href', '#master-reel-path');
    base.setAttribute('stroke', '#1b1a18');
    base.setAttribute('stroke-width', String(stripW));
    svg.appendChild(base);

    const fg = document.createElementNS(ns, 'g');
    svg.appendChild(fg);

    reelHost.innerHTML = '';
    reelHost.appendChild(svg);

    const totalLen = path.getTotalLength();
    const count = Math.floor(totalLen / step);
    const frag = document.createDocumentFragment();
    for (let i = 0; i <= count; i++) {
      const dist = i * step + step * 0.45;
      if (dist > totalLen) break;
      const pt = path.getPointAtLength(dist);
      const p1 = path.getPointAtLength(Math.max(0, dist - 3));
      const p2 = path.getPointAtLength(Math.min(totalLen, dist + 3));
      const ang = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
      const wg = document.createElementNS(ns, 'g');
      wg.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${ang.toFixed(1)})`);

      const im = document.createElementNS(ns, 'image');
      const src = ALL_FRAMES[i % ALL_FRAMES.length];
      im.setAttribute('href', src);
      im.setAttributeNS('http://www.w3.org/1999/xlink', 'href', src);
      im.setAttribute('x', String(-fw / 2)); im.setAttribute('y', String(-fh / 2));
      im.setAttribute('width', String(fw)); im.setAttribute('height', String(fh));
      im.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      wg.appendChild(im);

      [-1, 1].forEach((side) => {
        const py = side * (stripW / 2 - holeInset) - holeH / 2;
        holeDx.forEach((dx) => {
          const h = document.createElementNS(ns, 'rect');
          h.setAttribute('x', String(dx - holeW / 2)); h.setAttribute('y', String(py));
          h.setAttribute('width', String(holeW)); h.setAttribute('height', String(holeH));
          h.setAttribute('rx', isMob ? '0.6' : '1'); h.setAttribute('fill', '#f6f4ef');
          wg.appendChild(h);
        });
      });
      frag.appendChild(wg);
    }
    fg.appendChild(frag);
    docMaxScrollCached = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    updateReelReveal();
  }

  function stepReelLerp() {
    let keepGoing = false;
    const diff = reelTargetY - reelCurrentY;
    if (Math.abs(diff) > 0.8) {
      reelCurrentY += diff * 0.22;
      keepGoing = true;
    } else {
      reelCurrentY = reelTargetY;
    }
    const pct = Math.min(100, Math.max(0, (reelCurrentY / reelDocH) * 100));
    reelHost.style.clipPath = `inset(0 0 ${(100 - pct).toFixed(2)}% 0)`;

    if (window.innerWidth > 768) {
      const sdiff = storyTargetX - storyCurX;
      if (Math.abs(sdiff) > 0.4) {
        storyCurX += sdiff * 0.22;
        keepGoing = true;
      } else {
        storyCurX = storyTargetX;
      }
      storyTrack.style.transform = `translate3d(${(-storyCurX).toFixed(1)}px, 0, 0)`;
    }

    reelRaf = keepGoing ? requestAnimationFrame(stepReelLerp) : null;
  }

  function updateReelReveal() {
    const sy = window.scrollY;
    // Steady Story-style vertical reel reveal all the way through the bottom of the page!
    reelTargetY = sy < 10 ? 0 : Math.min(reelDocH, sy + window.innerHeight * 0.78);
    if (!reelRaf) reelRaf = requestAnimationFrame(stepReelLerp);
  }

  function updateDeckUI() {
    const showDeck = pencilEngaged || window.scrollY > 90 || Boolean(activeTape);
    tapeDeckHud.classList.toggle('is-visible', showDeck);
    if (isRewinding) {
      deckStatus.textContent = '◄◄ REWINDING TO SIDE A...';
      deckLed.classList.remove('is-end');
    } else if (activeTape) {
      const playing = activeAudio ? !activeAudio.paused : Boolean(timer);
      const dur = activeAudio && Number.isFinite(activeAudio.duration) && activeAudio.duration > 0 ? activeAudio.duration : activeTape.dur;
      deckStatus.textContent = (playing ? '▶ ' : '❚❚ ') + activeTape.title.toUpperCase();
      deckTimer.textContent = fmt(elapsed);
      deckProg.style.width = `${Math.min(100, (elapsed / dur) * 100)}%`;
      deckLed.classList.remove('is-end');
    } else {
      deckStatus.textContent = isAtEnd ? 'END OF TAPE — BE KIND, REWIND' : 'READY — PICK A TAPE';
      deckTimer.textContent = '00:00';
      deckProg.style.width = '0%';
      deckLed.classList.toggle('is-end', isAtEnd);
    }
    rewindGlyph.innerHTML = isAtEnd || isRewinding ? '<span class="deck-mini-reel is-spinning"></span>' : '◄◄';
  }

  function applyScrollFrame() {
    scrollRaf = null;
    const y = window.scrollY;
    const h = window.innerHeight || 800;
    const heroP = Math.min(1, Math.max(0, y / (h * 0.9)));

    if (!timer) {
      const deg = y * 1.15;
      reelL.style.transform = `rotate(${deg}deg)`;
      reelR.style.transform = `rotate(${deg}deg)`;
    }
    if (pencilEngaged) {
      const crank = -48 + Math.sin(y * 0.045) * 14;
      pencilBtn.style.transform = `translate(-50%, -100%) rotate(${crank}deg)`;
    } else {
      pencilBtn.style.transform = '';
    }

    // Fire extracted reference scroll-tick SFX continuously all the way to the LAST scroll pixel!
    if (!isRewinding && Math.abs(y - lastScrollTickY) >= 58) {
      lastScrollTickY = y;
      sfx.tick();
    }

    const tilt = (pencilEngaged ? 12 : 16) - heroP * 6;
    cassetteAnchor.style.transform = `translate3d(0, ${(heroP * 28).toFixed(1)}px, 0)`;
    cassetteWrap.style.transform = `rotate(${tilt.toFixed(1)}deg) scale(${pencilEngaged ? 1.03 : 1})`;

    const fade = Math.max(0, 1 - heroP * 1.55);
    heroLeft.style.opacity = String(fade);
    heroLeft.style.transform = `translate3d(0, ${(-heroP * 28).toFixed(1)}px, 0)`;

    // Cached pinned horizontal Story track (smooth rAF lerp, zero layout thrash!)
    if (window.innerWidth > 768) {
      const sp = Math.min(1, Math.max(0, (y - storyTopCached) / storyScrollableCached));
      storyTargetX = sp * storyOverflowCached;
    }

    updateReelReveal();

    isAtEnd = docMaxScrollCached - y < 220;
    updateDeckUI();
  }

  function onScroll() {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(applyScrollFrame);
  }

  function setPencil(engaged, playSound = true) {
    pencilEngaged = engaged;
    pencilBtn.classList.toggle('is-inserted', engaged);
    pencilBtn.classList.toggle('is-docked', !engaged);
    if (!engaged) pencilBtn.style.transform = '';
    clickHint.style.display = engaged ? 'none' : '';
    scrollCue.style.display = engaged ? 'inline-flex' : 'none';
    applyScrollLock();
    // Critical fix: rebuild full-page continuous reel IMMEDIATELY after scroll unlocks
    // so SVG measures the true full document height (~5500px+) instead of 100vh!
    if (engaged) {
      updateMetrics();
      requestAnimationFrame(() => buildContinuousReel());
    }
    if (playSound) {
      if (engaged) sfx.pencilInsert();
      else sfx.pencilEject();
    }
    onScroll();
  }

  pencilBtn.addEventListener('click', () => {
    const next = !pencilEngaged;
    setPencil(next);
    if (!next) window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  clickHint.addEventListener('click', () => setPencil(true));
  scrollCue.addEventListener('click', () => {
    sfx.click();
    storyOuter.scrollIntoView({ behavior: 'smooth' });
  });

  // Navbar links auto-insert pencil if user clicks them while scroll-locked!
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const id = a.dataset.nav;
      drawer.style.display = 'none';
      if (id !== 'home' && !pencilEngaged) {
        setPencil(true, true);
        setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 260);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  function syncTranscript(t, curSec, durSec) {
    const safeDur = Math.max(0.1, durSec || t.dur);
    const frac = Math.min(1, Math.max(0, curSec / safeDur));
    const activeLine = Math.min(t.lines.length - 1, Math.floor(frac * t.lines.length));
    const timeEl = document.getElementById(`time-${t.id}`);
    const progEl = document.getElementById(`prog-${t.id}`);
    if (timeEl) timeEl.textContent = fmt(curSec);
    if (progEl) progEl.style.width = `${frac * 100}%`;
    document.querySelectorAll(`#lines-${t.id} .tape-back__line`).forEach((p, i) => {
      p.classList.toggle('is-active', i === activeLine);
      p.classList.toggle('is-read', i < activeLine);
      if (i === activeLine) p.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }

  function stopTape() {
    if (!activeTape) return;
    sfx.stop();
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio = null;
    }
    if (timer) { clearInterval(timer); timer = null; }
    document.getElementById(`flip-${activeTape.id}`)?.classList.remove('is-flipped');
    const pEl = document.getElementById(`prog-${activeTape.id}`);
    const tEl = document.getElementById(`time-${activeTape.id}`);
    if (pEl) pEl.style.width = '0%';
    if (tEl) tEl.textContent = '00:00';
    activeTape = null; elapsed = 0;
    reelL.classList.remove('is-spinning'); reelR.classList.remove('is-spinning');
    updateDeckUI();
  }

  function startTape(id, flipOnly) {
    const t = TAPES.find((x) => x.id === id);
    if (!t) return;
    sfx.click();
    if (activeTape && activeTape.id === id && activeAudio && !activeAudio.paused && !flipOnly) {
      activeAudio.pause();
      reelL.classList.remove('is-spinning'); reelR.classList.remove('is-spinning');
      updateDeckUI(); return;
    }
    if (activeTape && activeTape.id === id && activeAudio && activeAudio.paused && !flipOnly) {
      activeAudio.play().catch(() => {});
      reelL.classList.add('is-spinning'); reelR.classList.add('is-spinning');
      updateDeckUI(); return;
    }
    if (activeTape && activeTape.id !== id) stopTape();
    activeTape = t; elapsed = 0;
    document.getElementById(`flip-${t.id}`)?.classList.add('is-flipped');
    reelL.classList.add('is-spinning'); reelR.classList.add('is-spinning');

    if (activeAudio) { activeAudio.pause(); activeAudio = null; }
    if (timer) { clearInterval(timer); timer = null; }

    // Play the REAL uploaded MP3 story narration!
    const audio = new Audio(t.audio);
    audio.muted = sfx.muted;
    activeAudio = audio;
    audio.addEventListener('timeupdate', () => {
      elapsed = audio.currentTime;
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : t.dur;
      syncTranscript(t, elapsed, dur);
      updateDeckUI();
    });
    audio.addEventListener('ended', () => {
      reelL.classList.remove('is-spinning'); reelR.classList.remove('is-spinning');
      updateDeckUI();
    });
    audio.play().catch(() => {
      reelL.classList.remove('is-spinning'); reelR.classList.remove('is-spinning');
    });
    updateDeckUI();
  }

  document.querySelectorAll('[data-hear]').forEach((b) => b.addEventListener('click', () => startTape(b.dataset.hear, false)));
  document.querySelectorAll('[data-read]').forEach((b) => b.addEventListener('click', () => startTape(b.dataset.read, true)));
  document.querySelectorAll('[data-stop]').forEach((b) => b.addEventListener('click', stopTape));

  document.getElementById('storyPrev').addEventListener('click', () => {
    sfx.slide();
    if (window.innerWidth <= 768) document.getElementById('storyViewport').scrollBy({ left: -320, behavior: 'smooth' });
    else window.scrollBy({ top: -480, behavior: 'smooth' });
  });
  document.getElementById('storyNext').addEventListener('click', () => {
    sfx.slide();
    if (window.innerWidth <= 768) document.getElementById('storyViewport').scrollBy({ left: 320, behavior: 'smooth' });
    else window.scrollBy({ top: 480, behavior: 'smooth' });
  });

  // Animated Full Reverse Rewind back to Home, rolling film strip BACK UP into cassette + ejecting pencil!
  document.getElementById('keyRewind').addEventListener('click', () => {
    if (activeTape) { sfx.rewind(0.8); startTape(activeTape.id, false); return; }
    if (rewindRaf) cancelAnimationFrame(rewindRaf);
    const startY = window.scrollY;
    if (startY < 20) { setPencil(false, true); return; }
    const durMs = Math.min(2000, Math.max(900, startY * 0.4));
    sfx.rewind(durMs / 1000);
    isRewinding = true;
    updateDeckUI();
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / durMs);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      window.scrollTo({ top: startY * (1 - e), behavior: 'instant' });
      if (p < 1) {
        rewindRaf = requestAnimationFrame(step);
      } else {
        isRewinding = false;
        rewindRaf = null;
        setPencil(false, false);
        updateDeckUI();
      }
    };
    rewindRaf = requestAnimationFrame(step);
  });

  document.getElementById('keyStop').addEventListener('click', stopTape);

  function toggleMute() {
    sfx.muted = !sfx.muted;
    if (activeAudio) activeAudio.muted = sfx.muted;
    document.getElementById('keySound').classList.toggle('is-muted', sfx.muted);
    document.getElementById('soundIcon').textContent = sfx.muted ? '🔇' : '🔊';
    document.getElementById('heroSoundIcon').textContent = sfx.muted ? '🔇' : '🔊';
    document.getElementById('heroSoundText').textContent = sfx.muted
      ? 'SOUND MUTED — TAP TO TURN ON.'
      : 'TURN YOUR SOUND ON. THIS TAPE TALKS.';
    if (!sfx.muted) sfx.click();
  }
  document.getElementById('keySound').addEventListener('click', toggleMute);
  document.getElementById('heroSoundCue').addEventListener('click', toggleMute);

  // Beyond + Video Modal
  const modalRoot = document.getElementById('modalRoot');
  function openVideo(idx) {
    const v = VIDEOS[idx]; if (!v) return;
    sfx.click();
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="vidBackdrop">
        <div class="modal-panel" id="vidPanel">
          <div class="modal-header"><h3 class="modal-title">${v.label}</h3><button type="button" class="modal-close" id="vidClose">✕</button></div>
          <div class="modal-video-wrap"><video src="${v.src}" controls autoplay playsinline></video></div>
          <div class="modal-body">${v.desc}</div>
        </div>
      </div>`;
    const close = () => { sfx.stop(); modalRoot.innerHTML = ''; };
    document.getElementById('vidClose').onclick = close;
    document.getElementById('vidBackdrop').onclick = (e) => { if (e.target.id === 'vidBackdrop') close(); };
  }

  function renderBeyond() {
    const v = VIDEOS[beyondIdx];
    document.getElementById('beyondTitle').textContent = v.label;
    document.getElementById('beyondDesc').textContent = v.desc;
    document.getElementById('beyondFeature').innerHTML = `
      <div class="beyond-feature-card" id="featCard" role="button" tabindex="0">
        <img class="beyond-feature-card__img" style="object-position:${v.pos}" src="${v.thumb}" alt="${v.label}" />
        <div class="beyond-feature-card__scrim"></div>
        <span class="beyond-feature-card__badge">${v.badge}</span>
        <span class="beyond-feature-card__play">▶</span>
      </div>`;
    document.getElementById('featCard').onclick = () => openVideo(beyondIdx);
    document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.tab) === beyondIdx));
    document.querySelectorAll('[data-mini]').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.mini) === beyondIdx));
  }
  renderBeyond();
  document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { sfx.slide(); beyondIdx = Number(b.dataset.tab); renderBeyond(); }));
  document.querySelectorAll('[data-mini]').forEach((b) => b.addEventListener('click', () => { beyondIdx = Number(b.dataset.mini); renderBeyond(); openVideo(beyondIdx); }));

  // Social Deck + Swipe
  const deckCard = document.getElementById('deckCard');
  function renderDeck(dir = 0) {
    const c = DECK[deckIdx];
    if (dir !== 0) { deckCard.style.opacity = '0'; deckCard.style.transform = `translateX(${-dir * 38}px) rotate(${-dir * 2.5}deg)`; }
    setTimeout(() => {
      deckCard.innerHTML = `
        <div class="deck-card__media" id="deckMedia" style="background-image:linear-gradient(180deg,rgba(16,15,14,.38),rgba(16,15,14,.72)),url('${c.thumb}');background-size:cover;background-position:center;">
          <span class="deck-card__cover-top">${c.top}</span><span class="deck-card__play">▶</span><span class="deck-card__cover-bottom">${c.bottom}</span>
        </div>
        <div class="deck-card__body">
          <span class="deck-card__counter">${c.counter}</span>
          <div><h3 class="deck-card__headline">${c.headline}</h3><p class="deck-card__text">${c.body}</p></div>
          <button type="button" class="deck-card__link" id="deckWatch">${c.link}</button>
        </div>`;
      document.getElementById('deckMedia').onclick = () => openVideo(c.vidIdx);
      document.getElementById('deckWatch').onclick = () => openVideo(c.vidIdx);
      deckCard.style.opacity = '1'; deckCard.style.transform = 'translateX(0) rotate(0)';
    }, dir === 0 ? 0 : 120);
  }
  renderDeck(0);
  const deckPrev = () => { sfx.slide(); deckIdx = (deckIdx - 1 + DECK.length) % DECK.length; renderDeck(-1); };
  const deckNext = () => { sfx.slide(); deckIdx = (deckIdx + 1) % DECK.length; renderDeck(1); };
  document.getElementById('deckPrev').onclick = deckPrev;
  document.getElementById('deckNext').onclick = deckNext;
  let dragX = null;
  const deckStack = document.getElementById('deckStack');
  deckStack.addEventListener('pointerdown', (e) => { dragX = e.clientX; });
  deckStack.addEventListener('pointerup', (e) => {
    if (dragX == null) return;
    const dx = e.clientX - dragX; dragX = null;
    if (dx < -45) deckNext(); else if (dx > 45) deckPrev();
  });

  // Ending Voiceover Player (auto-plays real /public/audio/intro.mp3!)
  document.getElementById('voiceBtn').onclick = () => {
    stopTape();
    sfx.click();
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="voiceBackdrop">
        <div class="modal-panel modal-panel--voice">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px">
            <h3 class="modal-title">Listen to my story</h3>
            <button type="button" class="modal-close" id="voiceClose" aria-label="Close">✕</button>
          </div>
          <div style="background:var(--lcd-bg);border-radius:12px;padding:18px;display:flex;align-items:center;gap:14px;color:#fff;box-shadow:inset 0 2px 8px rgba(0,0,0,0.65)">
            <button type="button" id="voicePlayBtn" aria-label="Pause voiceover" style="width:46px;height:46px;border-radius:50%;border:none;background:var(--lavender-pill);color:var(--ink);font-size:16px;font-weight:700;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0">❚❚</button>
            <div style="flex:1;min-width:0">
              <div id="voiceStatus" style="font-family:var(--font-mono);font-size:11px;color:var(--lcd-amber);letter-spacing:0.05em;margin-bottom:9px">▶ VISHAL — SIGNING OFF</div>
              <div id="voiceBarWrap" style="height:6px;background:rgba(255,255,255,0.16);border-radius:99px;overflow:hidden;cursor:pointer">
                <div id="voiceProg" style="height:100%;width:0%;background:var(--lcd-green);transition:width 0.1s linear"></div>
              </div>
            </div>
            <span id="voiceTimer" style="font-family:var(--font-mono);font-size:11px;color:var(--lcd-green);flex-shrink:0">00:00 / 00:17</span>
          </div>
          <p style="margin-top:14px;font-family:var(--font-editorial);font-style:italic;font-size:16.5px;color:var(--ink-soft);text-align:center">
            “Naam yaad rakhna — Vishal. Signing off!”
          </p>
        </div>
      </div>`;

    const introAudio = new Audio('/public/audio/intro.mp3');
    introAudio.muted = sfx.muted;
    const playBtn = document.getElementById('voicePlayBtn');
    const statusEl = document.getElementById('voiceStatus');
    const progEl = document.getElementById('voiceProg');
    const timerEl = document.getElementById('voiceTimer');
    const barWrap = document.getElementById('voiceBarWrap');

    const updateUI = () => {
      const dur = Number.isFinite(introAudio.duration) && introAudio.duration > 0 ? introAudio.duration : 17.4;
      progEl.style.width = `${Math.min(100, (introAudio.currentTime / dur) * 100)}%`;
      timerEl.textContent = `${fmt(introAudio.currentTime)} / ${fmt(dur)}`;
    };

    introAudio.addEventListener('timeupdate', updateUI);
    introAudio.addEventListener('loadedmetadata', updateUI);
    introAudio.addEventListener('ended', () => {
      playBtn.textContent = '▶';
      statusEl.textContent = '■ END — HIT PLAY TO REPLAY';
    });

    playBtn.onclick = () => {
      if (introAudio.paused) {
        introAudio.play().catch(() => {});
        playBtn.textContent = '❚❚';
        statusEl.textContent = '▶ VISHAL — SIGNING OFF';
      } else {
        introAudio.pause();
        playBtn.textContent = '▶';
        statusEl.textContent = '❚❚ PAUSED';
      }
    };

    barWrap.onclick = (e) => {
      const r = barWrap.getBoundingClientRect();
      const dur = Number.isFinite(introAudio.duration) && introAudio.duration > 0 ? introAudio.duration : 17.4;
      introAudio.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * dur;
      updateUI();
    };

    introAudio.play().catch(() => {
      playBtn.textContent = '▶';
      statusEl.textContent = 'READY — TAP PLAY';
    });

    const close = () => {
      introAudio.pause();
      introAudio.src = '';
      sfx.stop();
      modalRoot.innerHTML = '';
    };
    document.getElementById('voiceClose').onclick = close;
    document.getElementById('voiceBackdrop').onclick = (e) => { if (e.target.id === 'voiceBackdrop') close(); };
  };

  // Mobile nav
  const drawer = document.getElementById('mobileDrawer');
  document.getElementById('menuToggle').onclick = () => {
    drawer.style.display = drawer.style.display === 'none' ? 'flex' : 'none';
  };

  // Active nav highlight
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        document.querySelectorAll('.site-nav__link').forEach((a) =>
          a.classList.toggle('is-active', a.dataset.nav === entry.target.id)
        );
      }
    }),
    { rootMargin: '-30% 0px -45% 0px', threshold: 0.01 }
  );
  NAV.forEach((n) => observer.observe(document.getElementById(n.id)));

  // Boot
  applyScrollLock();
  updateMetrics();
  setTimeout(() => { buildContinuousReel(); onScroll(); }, 180);
  window.addEventListener('resize', () => { updateMetrics(); buildContinuousReel(); onScroll(); });
  window.addEventListener('scroll', onScroll, { passive: true });
})();
