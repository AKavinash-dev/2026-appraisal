/* Cinematic layer: the 8-poster hero sequence and the typography transitions.
   Loads after animations.js. If GSAP is missing, the page simply shows normally. */
function initStory() {
  if (!window.gsap || !window.ScrollTrigger) {
    console.warn('[story] GSAP or ScrollTrigger is not loaded, so the cinematic effects are off.');
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  const $$ = (s) => gsap.utils.toArray(s);

  // ---------- Settings you can change ----------
  const POSTER_SCROLL = 65;   // how much scrolling each poster gets (65 = 65% of a screen)
  const SNAP = false;         // true = gently settles on each poster when you stop scrolling

  // ---------- Lightweight word splitter (a small stand-in for SplitText) ----------
  const reverts = [];
  const split = (el, mask) => {
    const original = el.innerHTML;
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());   // screen readers read the whole text
    const words = [];
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 1) return walk(n);
      if (n.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) return frag.append(' ');
        const word = document.createElement('span');
        word.className = 'sw';
        word.setAttribute('aria-hidden', 'true');
        word.textContent = part;
        words.push(word);
        if (mask) {
          const box = document.createElement('span');
          box.className = 'sw-mask';
          box.append(word);
          frag.append(box);
        } else frag.append(word);
      });
      n.replaceWith(frag);
    });
    walk(el);
    reverts.push(() => { el.innerHTML = original; el.removeAttribute('aria-label'); });
    return words;
  };

  // Each section gets its own style of entrance (where each word starts)
  const scatter = [[-140, 0], [0, 90], [140, 0], [0, -90], [-90, 60], [90, -60]];
  const styles = {
    converge: (i) => ({ x: i % 2 ? 140 : -140 }),                                    // words slide in from both sides
    drop: () => ({ y: -70, rotationX: -80 }),                                        // words fall and flip into place
    scatter: (i) => ({ x: scatter[i % 6][0], y: scatter[i % 6][1] }),                // words arrive from every direction
    mask: () => ({ yPercent: 115 })                                                  // words rise out of a hidden line
  };

  const heading = (el, style, simple) => {
    const start = styles[style];
    const words = split(el, style === 'mask');
    gsap.from(words, {
      opacity: style === 'mask' ? 1 : 0,
      filter: simple || style === 'mask' ? 'none' : 'blur(14px)',                    // blur-to-sharp
      x: (i) => (simple ? 0 : start(i).x || 0),
      y: (i) => (simple ? 24 : start(i).y || 0),
      yPercent: (i) => (simple ? 0 : start(i).yPercent || 0),
      rotationX: (i) => (simple ? 0 : start(i).rotationX || 0),
      transformPerspective: 600,
      duration: simple ? 0.7 : 1.1, ease: 'power3.out', stagger: simple ? 0.05 : 0.09, clearProps: 'all',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  };
  const paragraph = (el) => {
    gsap.from(split(el), {
      opacity: 0, y: 18, duration: 0.6, ease: 'power2.out', stagger: 0.02, clearProps: 'all',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true }
    });
  };

  const typography = (simple) => {
    [['.archive h2', '.archive .intro', 'converge'], ['.kc h2', '.kc-intro', 'drop'],
     ['.kp h2', '.kp-intro', 'scatter'], ['.nx-top h2', '.nx-top > p:not(.nx-label)', 'mask']]
      .forEach(([h, p, style]) => {
        const title = document.querySelector(h);
        const text = document.querySelector(p);
        if (title) heading(title, style, simple); else console.warn('[story] heading not found:', h);
        if (text) paragraph(text);
      });
    $$('.kp h3').forEach((h) => heading(h, 'mask', simple));
    // Supporting labels appear after the numbers have counted up
    gsap.from('.kp-card span', {
      autoAlpha: 0, y: 12, duration: 0.7, stagger: 0.15, delay: 1.9, clearProps: 'all',
      scrollTrigger: { trigger: '.kp-cards', start: 'top 85%', once: true }
    });
    // The September poster is unveiled with a wipe (size and proportions never change)
    $$('.kp-art img').forEach((img) => gsap.from(img, {
      clipPath: 'inset(0 100% 0 0)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath',
      scrollTrigger: { trigger: img, start: 'top 85%', once: true }
    }));
  };

  const mm = gsap.matchMedia();

  // ---------- Phones and small tablets: simpler, no pinning ----------
  mm.add('(max-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
    typography(true);
    return () => reverts.splice(0).forEach((undo) => undo());
  });

  // ---------- Large screens: the 8-poster sequence ----------
  mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
    const hero = document.querySelector('.hero');
    const slides = $$('.hero .slide');
    const controls = document.querySelector('.controls');
    const playButton = document.getElementById('play');
    const status = document.getElementById('status');
    const cleanups = [];

    typography(false);

    const canPin = hero && slides.length > 1 && hero.offsetHeight <= window.innerHeight + 1;
    if (!canPin) console.warn('[story] hero sequence skipped (hero missing, one poster only, or screen too short).');

    if (canPin) {
      const total = slides.length;
      const END = total + 0.1;                                  // the timeline is exactly this long
      hero.classList.add('story');

      // The sequence replaces autoplay: pause it, and restore it afterwards
      const wasPlaying = playButton.getAttribute('aria-label') === 'Pause slideshow';
      if (wasPlaying) playButton.click();

      const counter = document.createElement('div');
      counter.className = 'story-count';
      counter.setAttribute('aria-hidden', 'true');
      counter.innerHTML = '<span class="story-n">01</span> / ' + String(total).padStart(2, '0') + '<i><b></b></i>';
      hero.append(counter);
      const number = counter.querySelector('.story-n');
      const fill = counter.querySelector('b');
      const dots = $$('.dot');

      const hidden = { autoAlpha: 0, '--s': 0.86, '--sry': 28, '--sz': -200 };
      const shown = { autoAlpha: 1, '--s': 1, '--sry': 0, '--sz': 0 };
      gsap.set(slides, hidden);
      gsap.set(slides[0], shown);

      let last = -1;
      let tl;
      const update = () => {
        const i = Math.min(total - 1, Math.max(0, Math.floor(tl.time() + 0.05)));
        fill.style.width = (tl.time() / END * 100) + '%';
        if (i === last) return;
        last = i;
        number.textContent = String(i + 1).padStart(2, '0');
        dots.forEach((d, k) => d.classList.toggle('active', k === i));
        status.textContent = 'Poster ' + (i + 1) + ' of ' + total;
      };
      tl = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: () => tl && update(),
        scrollTrigger: {
          trigger: hero, start: 'top top', pin: true, scrub: 0.5, anticipatePin: 1, refreshPriority: 10,
          end: () => '+=' + Math.round(window.innerHeight * (POSTER_SCROLL / 100) * END),
          snap: SNAP ? { snapTo: 'labelsDirectional', duration: { min: 0.25, max: 0.7 }, delay: 0.2, ease: 'power2.inOut' } : false
        }
      });
      slides.forEach((slide, i) => {
        tl.addLabel('poster' + i, i + 0.45);
        if (i) tl.fromTo(slide, hidden, { ...shown, duration: 0.45, ease: 'power2.out' }, i - 0.25);   // arrives while the last one leaves
        if (i < total - 1) tl.to(slide, { autoAlpha: 0, '--s': 1.06, '--sry': -24, '--sz': 120, duration: 0.45, ease: 'power2.in' }, i + 0.6);
      });
      // Finale: the last poster and the cover text dissolve, then the pin releases
      tl.to(slides[total - 1], { autoAlpha: 0, '--s': 1.1, '--sry': -18, '--sz': 160, duration: 0.5, ease: 'power2.in' }, total - 0.4);
      tl.to('.cover, .controls, .story-count', { autoAlpha: 0, duration: 0.4 }, total - 0.3);
      tl.set({}, {}, END);

      // Scroll to a poster
      const goTo = (i) => {
        const st = tl.scrollTrigger;
        const target = Math.min(total - 1, Math.max(0, i));
        window.scrollTo({ top: st.start + (st.end - st.start) * ((target + 0.45) / END), behavior: 'smooth' });
      };
      const current = () => Math.max(0, last);
      const active = () => tl.scrollTrigger.isActive;

      // Arrows and dots now move through the posters by scrolling
      const click = (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const dot = dots.indexOf(btn);
        if (btn.id !== 'prev' && btn.id !== 'next' && dot < 0) return;
        e.stopImmediatePropagation();
        goTo(dot >= 0 ? dot : current() + (btn.id === 'next' ? 1 : -1));
      };
      controls.addEventListener('click', click, true);
      const key = (e) => {
        if (document.getElementById('viewer')?.open) return;
        if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && active()) {
          e.stopImmediatePropagation();
          goTo(current() + (e.key === 'ArrowRight' ? 1 : -1));
        }
        // Space should scroll the page, not toggle the (paused) slideshow
        if (e.key === ' ' && !/^(BUTTON|INPUT|TEXTAREA|VIDEO)$/.test(e.target.tagName)) e.stopImmediatePropagation();
      };
      window.addEventListener('keydown', key, true);

      cleanups.push(() => {
        controls.removeEventListener('click', click, true);
        window.removeEventListener('keydown', key, true);
        counter.remove();
        hero.classList.remove('story');
        gsap.set(slides, { clearProps: 'all' });
        gsap.set('.cover, .controls', { clearProps: 'opacity,visibility' });
        if (typeof show === 'function') show(0);
        if (wasPlaying && playButton.getAttribute('aria-label') === 'Play slideshow') playButton.click();
      });
    }

    return () => {
      cleanups.forEach((undo) => undo());
      reverts.splice(0).forEach((undo) => undo());
    };
  });

  let wait;
  const refresh = () => { clearTimeout(wait); wait = setTimeout(() => ScrollTrigger.refresh(), 150); };
  window.addEventListener('load', refresh);
  document.querySelectorAll('main img').forEach((img) => img.addEventListener('load', refresh));
  if (document.fonts) document.fonts.ready.then(refresh);
  console.info('[story] ready');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initStory);
else initStory();
