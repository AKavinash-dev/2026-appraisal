/* Mouse hover effects. Only for devices with a real mouse, and only without reduced motion. */
function startHover() {
  if (!window.gsap) { console.warn('[hover] GSAP did not load, so hover effects are off.'); return; }
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const CHAMPAGNE = '#D5C3A5', IVORY = '#F5F1E9';
    const off = [];
    // Pointer events from a finger or stylus-on-touch are ignored; mouse and trackpad work
    const on = (el, type, fn) => {
      if (!el) { console.warn('[hover] element not found, listener skipped for:', type); return; }
      const handler = (e) => { if (e.pointerType !== 'touch') fn(e); };
      el.addEventListener(type, handler);
      off.push(() => el.removeEventListener(type, handler));
    };
    const $$ = (s) => gsap.utils.toArray(s);
    // One failing effect must not stop the others
    const section = (name, build) => {
      try { build(); } catch (err) { console.error('[hover] "' + name + '" effects failed:', err); }
    };
    const found = (name, list) => { if (!list.length) console.warn('[hover] nothing found for ' + name); return list; };
    // Pointer position inside an element, from -0.5 to 0.5
    const where = (e, el) => {
      const r = el.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5];
    };
    const ease = { duration: 0.5, ease: 'power3.out', overwrite: 'auto' };
    const settle = { duration: 0.8, ease: 'power3.out', overwrite: 'auto' };

    // 1. Category cards: tilt, lift, image depth, title movement
    section('cards', () => {
    // (border and shadow are handled by CSS in animations.css)
    $$('.card').forEach((card) => {
      const thumb = card.querySelector('.thumb');
      const title = card.querySelector('h3');
      if (!thumb || !title) { console.warn('[hover] card is missing .thumb or h3:', card); return; }
      const restColour = getComputedStyle(title).color;
      on(card, 'pointermove', (e) => {
        const [x, y] = where(e, card);
        gsap.to(card, { rotationY: x * 10, rotationX: -y * 8, y: -10, transformPerspective: 900, ...ease });
        gsap.to(thumb, { scale: 1.03, x: -x * 8, y: -y * 8, ...ease });   // image moves against the tilt
        gsap.to(title, { x: 6, color: CHAMPAGNE, ...ease });
      });
      on(card, 'pointerleave', () => {
        gsap.to(card, { rotationX: 0, rotationY: 0, y: 0, ...settle });
        gsap.to(thumb, { scale: 1, x: 0, y: 0, ...settle });
        gsap.to(title, { x: 0, color: restColour, ...settle });
      });
    });
    });

    // 2. Gallery thumbnails (created when a gallery opens, so one delegated listener)
    section('gallery', () => {
    const grid = document.querySelector('.viewer .grid');
    on(grid, 'pointermove', (e) => {
      const item = e.target.closest('button');
      if (!item) return;
      const [x, y] = where(e, item);
      gsap.to(item, { scale: 1.04, rotationY: x * 8, rotationX: -y * 8, transformPerspective: 800, ...ease });
    });
    on(grid, 'pointerout', (e) => {
      const item = e.target.closest('button');
      if (item && !item.contains(e.relatedTarget)) gsap.to(item, { scale: 1, rotationX: 0, rotationY: 0, ...settle });
    });

    //    Large preview image follows the pointer slightly (videos keep their normal controls)
    const stage = document.querySelector('.viewer .stage');
    on(stage, 'pointermove', (e) => {
      const img = stage.querySelector('img');
      if (!img) return;
      const [x, y] = where(e, stage);
      gsap.to(img, { rotationY: x * 7, rotationX: -y * 5, x: x * 10, y: y * 8, transformPerspective: 1000, ...ease });
    });
    on(stage, 'pointerleave', () => {
      const img = stage.querySelector('img');
      if (img) gsap.to(img, { rotationX: 0, rotationY: 0, x: 0, y: 0, ...settle });
    });

    //    September poster showcase and KPI cards
    $$('.kp-art img').forEach((img) => {
      const box = img.parentElement;
      on(box, 'pointermove', (e) => {
        const [x, y] = where(e, box);
        gsap.to(img, { rotationY: x * 8, rotationX: -y * 8, transformPerspective: 900, ...ease });
      });
      on(box, 'pointerleave', () => gsap.to(img, { rotationX: 0, rotationY: 0, ...settle }));
    });
    $$('.kp-card').forEach((card) => {
      on(card, 'pointerenter', () => gsap.to(card, { y: -6, ...ease }));
      on(card, 'pointerleave', () => gsap.to(card, { y: 0, ...settle }));
    });
    });

    // 3. Buttons: magnetic pull, and arrows that nudge
    section('buttons', () => {
    $$('.controls button, .viewer button.action').forEach((btn) => {
      on(btn, 'pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const pull = (v, size) => gsap.utils.clamp(-8, 8, v * 0.3 - size * 0.15);
        gsap.to(btn, { x: pull(e.clientX - r.left, r.width), y: pull(e.clientY - r.top, r.height), duration: 0.4, ease: 'power3.out', overwrite: 'auto' });
      });
      on(btn, 'pointerleave', () => gsap.to(btn, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' }));
    });
    [['#prev', -5], ['#next', 5]].forEach(([id, shift]) => {
      const btn = document.querySelector(id);
      if (!btn) { console.warn('[hover] button not found: ' + id); return; }
      if (!btn.querySelector('.hover-arrow')) btn.innerHTML = '<span class="hover-arrow" aria-hidden="true">' + btn.textContent + '</span>';
      const arrow = btn.firstElementChild;
      on(btn, 'pointerenter', () => gsap.to(arrow, { x: shift, duration: 0.3, ease: 'power2.out' }));
      on(btn, 'pointerleave', () => gsap.to(arrow, { x: 0, duration: 0.5, ease: 'power3.out' }));
    });
    });

    // 4. Typography: labels and key headings only
    section('typography', () => {
    const nudge = (selector, shift, colour) => $$(selector).forEach((el) => {
      const rest = getComputedStyle(el).color;
      on(el, 'pointerenter', () => gsap.to(el, { x: shift, color: colour, duration: 0.35, ease: 'power2.out', overwrite: 'auto' }));
      on(el, 'pointerleave', () => gsap.to(el, { x: 0, color: rest, duration: 0.6, ease: 'power3.out', overwrite: 'auto' }));
    });
    nudge('.archive .kicker, .kc-label, .kp-label, .nx-label, .cover .issue', 6, IVORY);
    nudge('.archive h2, .kp h2, .nx-top h2, .kp h3, .nx-item h3', 8, CHAMPAGNE);
    $$('.cover h1 span').forEach((word) => {
      on(word, 'pointerenter', () => gsap.to(word, { x: 10, duration: 0.4, ease: 'power2.out', overwrite: 'auto' }));
      on(word, 'pointerleave', () => gsap.to(word, { x: 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto' }));
    });
    });

    console.info('[hover] ready. cards: ' + $$('.card').length + ', controls: ' + $$('.controls button, .viewer button.action').length + ', gallery grid: ' + !!document.querySelector('.viewer .grid'));

    // Removes every listener if the visitor's setup changes
    return () => off.forEach((remove) => remove());
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startHover);
else startHover();
