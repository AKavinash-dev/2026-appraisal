/* Premium motion layer. If GSAP cannot load, the site works without it. */
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  // Prepare elements once: workflow wrapper, tool names and title letters
  const flowList = document.querySelector('.kc-flow');
  const stageBox = document.createElement('div');
  stageBox.className = 'kc-stage';
  flowList.previousElementSibling.before(stageBox);
  stageBox.append(stageBox.nextElementSibling, flowList);

  const stack = document.querySelector('.kc-stack');
  [...stack.childNodes].forEach((node) => {
    if (node.nodeType !== 3 || !node.textContent.trim()) return;
    const tool = document.createElement('span');
    tool.className = 'kc-tool';
    tool.textContent = node.textContent.trim();
    node.replaceWith(' ', tool, ' ');
  });

  const heading = document.querySelector('.nx-thanks h2');
  const words = heading.textContent;
  heading.setAttribute('aria-label', words);
  heading.innerHTML = words.split(' ').map((word) =>
    '<span class="nx-word" aria-hidden="true">' +
    [...word].map((c) => '<span class="nx-char">' + c + '</span>').join('') + '</span>').join(' ');

  const mm = gsap.matchMedia();

  // Runs only for visitors who have not asked for reduced motion
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const root = document.documentElement;
    root.classList.add('gsap-on');
    gsap.defaults({ ease: 'power3.out', duration: 0.9 });
    const all = (s) => gsap.utils.toArray(s);

    // ---------- Reusable helpers ----------
    const tall = window.matchMedia('(min-width: 1025px) and (min-height: 600px)').matches;
    const fits = (el) => tall && el.offsetHeight <= window.innerHeight;
    // Plays once on entering the screen
    const reveal = (targets, trigger, from) => gsap.from(targets, {
      autoAlpha: 0, y: 40, stagger: 0.12, clearProps: 'all', ...from,
      scrollTrigger: { trigger, start: 'top 85%', once: true }
    });
    // Follows the scroll position, forwards and backwards
    const scrub = (trigger, start, end, extra) => gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger, start, end, scrub: 0.6, ...extra }
    });
    const pinned = (el, length) => scrub(el, 'center center', '+=' + length, { pin: true, anticipatePin: 1 });

    const bar = document.createElement('div');
    bar.className = 'story-bar';
    document.body.append(bar);
    gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

    // ---------- 1. Opening ----------
    gsap.timeline()
      .from('.cover .issue', { autoAlpha: 0, letterSpacing: '0.8em', duration: 1.2 })
      .from('.cover h1 span', { autoAlpha: 0, yPercent: 60, rotationX: -55, transformPerspective: 700, stagger: 0.15, duration: 1.1 }, '-=0.7')
      .from('.cover p:not(.issue)', { autoAlpha: 0, y: 20, stagger: 0.1 }, '-=0.6')
      .from('.slides, .controls', { autoAlpha: 0, duration: 1.2 }, 0.2);
    // Hold the hero on screen. To hold it longer, raise HERO_HOLD (100 = one screen)
    const HERO_HOLD = 100;
    const hero = document.querySelector('.hero');
    if (hero.offsetHeight <= window.innerHeight + 1) {
      scrub(hero, 'top top', '+=' + HERO_HOLD + '%', { pin: true })
        .to({}, { duration: 0.7 })                  // nothing moves at first
        .to('.slides', { scale: 0.95, duration: 0.3 })
        .to('.cover > *', { top: -30, duration: 0.3 }, '<');
    }

    // Champagne line that joins each chapter to the next
    all('main > section:not(.hero)').forEach((sec) => scrub(sec, 'top bottom', 'top 30%').fromTo(sec, { '--seam': 0 }, { '--seam': 1 }));

    // ---------- 2. Creative archive ----------
    reveal('.archive > p, .archive h2', '.archive', { y: 60, clipPath: 'inset(0 0 100% 0)' });
    const cards = all('.card');
    const grid = document.querySelector('.cards');
    const show = (card) => [{ opacity: 0.12, yPercent: 14, scale: 0.9 }, { opacity: 1, yPercent: 0, scale: 1 }];
    const zoom = (card, tl, at) => {
      const img = card.querySelector('img');
      if (img) tl.fromTo(img, { scale: 0.82 }, { scale: 1 }, at);
    };
    if (fits(grid)) {
      const tl = pinned(grid, 1100);
      cards.forEach((card, i) => {
        if (i) { tl.fromTo(card, ...show(), i - 1); zoom(card, tl, i - 1); }
      });
      tl.to({}, { duration: 0.4 });
    } else {
      cards.forEach((card) => {
        const tl = scrub(card, 'top 95%', 'top 55%').fromTo(card, ...show(), 0);
        zoom(card, tl, 0);
      });
    }

    // ---------- 3. Design automation ----------
    reveal('.kc-label, .kc-badge, .kc h2, .kc-intro, .kc-note', '.kc-featured');
    scrub('.kc-stack', 'top 90%', 'top 45%').fromTo('.kc-tool', { opacity: 0.15, y: 24 }, { opacity: 1, y: 0, color: '#D5C3A5', stagger: 0.5 });
    all('.kc-points li').forEach((li) => scrub(li, 'top 95%', 'top 70%').fromTo(li, { opacity: 0.2, x: -24 }, { opacity: 1, x: 0 }));
    reveal('.kc aside', '.kc aside', { y: 0, x: 40 });

    const stage = document.querySelector('.kc-stage');
    const flow = fits(stage) ? pinned(stage, 1400) : scrub('.kc-flow', 'top 85%', 'bottom 55%');
    all('.kc-flow li').forEach((step, i) => {
      if (i) flow.fromTo(step, { '--draw': 0 }, { '--draw': 1, duration: 0.5 });
      // the box's own parts fade, so the incoming line stays visible
      flow.from(step, { scale: 0.85, borderColor: 'rgba(213,195,165,0.2)', color: 'rgba(245,241,233,0.25)', backgroundColor: 'rgba(213,195,165,0)', duration: 0.6 });
    });

    // ---------- 4. Performance ----------
    reveal('.kp-label, .kp h2, .kp-intro', '.kp');
    reveal('.kp-card', '.kp-cards', { y: 80, rotationY: -20, transformPerspective: 900, stagger: 0.18 });
    all('.kp-card strong').forEach((el) => {
      const end = Number(el.textContent);
      if (!end) { reveal(el, el, { y: 0, scale: 0.4, duration: 1.2, ease: 'back.out(1.8)' }); return; }
      const count = { value: 0 };
      gsap.to(count, {
        value: end, duration: 2, ease: 'power2.out',
        onUpdate: () => { el.textContent = Math.round(count.value); },
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });
    reveal('.kp tbody tr, .kp tfoot tr', '.kp table', { y: 18, stagger: 0.08 });
    scrub('.kp-line', 'top 70%', 'bottom 60%').fromTo('.kp-line', { '--grow': 0 }, { '--grow': 1 });
    all('.kp-month').forEach((m) => scrub(m, 'top 92%', 'top 62%').fromTo(m.children, { opacity: 0.15, x: 50 }, { opacity: 1, x: 0, stagger: 0.15 }));
    // September artwork gets its own showcase move
    scrub('.kp-art', 'top bottom', 'center 55%').fromTo('.kp-art', { scale: 0.7, rotationY: 28, transformPerspective: 900 }, { scale: 1, rotationY: 0 });
    reveal('.kp-cover li', '.kp-cover', { y: 16, stagger: 0.05 });

    // ---------- 5. Looking ahead ----------
    reveal('.nx-top > *', '.nx-top');
    all('.nx-item').forEach((item) => scrub(item, 'top 92%', 'top 60%')
      .fromTo(item, { opacity: 0.12, rotationX: -30, y: 50, transformPerspective: 900 }, { opacity: 1, rotationX: 0, y: 0 }));

    const thanks = document.querySelector('.nx-thanks');
    const title = thanks.querySelector('h2');
    const finale = fits(thanks)
      ? scrub(thanks, 'top top', '+=1200', { pin: true })
      : scrub(thanks, 'top 80%', 'top 10%');
    finale
      .fromTo(thanks, { clipPath: 'circle(12% at 50% 50%)' }, { clipPath: 'circle(150% at 50% 50%)', duration: 1 })
      .from('.nx-char', { opacity: 0, yPercent: 80, rotationX: -90, transformPerspective: 600, stagger: 0.08 }, 0.3)
      .from('.nx-thanks > :not(h2)', { opacity: 0, y: 30, stagger: 0.35 });

    // Gallery: thumbnails arrive one after another
    const open = () => gsap.from('.viewer .grid button', { autoAlpha: 0, y: 30, stagger: 0.05, duration: 0.5, clearProps: 'all' });
    // Keyboard users see a card fully as soon as they reach it
    const focusCard = (e) => gsap.set(e.currentTarget, { opacity: 1 });
    cards.forEach((c) => { c.addEventListener('click', open); c.addEventListener('focus', focusCard); });

    return () => {
      root.classList.remove('gsap-on');
      bar.remove();
      cards.forEach((c) => { c.removeEventListener('click', open); c.removeEventListener('focus', focusCard); });
    };
  });

  // Pointer effects: desktop with a mouse only
  mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const off = [];
    const listen = (el, type, fn) => { el.addEventListener(type, fn); off.push(() => el.removeEventListener(type, fn)); };
    const position = (e, el) => {
      const r = el.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5];
    };

    const hero = document.querySelector('.hero');
    const lean = (x, y) => { hero.style.setProperty('--ry', x * 7 + 'deg'); hero.style.setProperty('--rx', -y * 5 + 'deg'); };
    listen(hero, 'pointermove', (e) => lean(...position(e, hero)));
    listen(hero, 'pointerleave', () => lean(0, 0));

    gsap.utils.toArray('.card').forEach((card) => {
      const thumb = card.querySelector('.thumb');
      listen(card, 'pointermove', (e) => {
        const [x, y] = position(e, card);
        gsap.to(card, { rotationY: x * 9, rotationX: -y * 7, y: -8, transformPerspective: 900, duration: 0.5, overwrite: 'auto' });
        gsap.to(thumb, { scale: 1.025, duration: 0.5 });
      });
      listen(card, 'pointerleave', () => {
        gsap.to(card, { rotationX: 0, rotationY: 0, y: 0, duration: 0.7, overwrite: 'auto' });
        gsap.to(thumb, { scale: 1, duration: 0.7 });
      });
    });
    return () => off.forEach((remove) => remove());
  });

  let wait;
  const refresh = () => { clearTimeout(wait); wait = setTimeout(() => ScrollTrigger.refresh(), 150); };
  window.addEventListener('load', refresh);
  document.querySelectorAll('main img').forEach((img) => img.addEventListener('load', refresh));
  if (document.fonts) document.fonts.ready.then(refresh);
}