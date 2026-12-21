// ====== CHANGE ONLY THESE THREE NUMBERS WHEN YOU ADD FILES ======
const MENU_COUNT = 14;    // images/menu/menu-01.jpg, menu-02.jpg ...
const POSTER_COUNT = 16;  // NEW posters: images/posters/poster-01.jpg ...
const VIDEO_COUNT = 3;   // images/videos/video-01.mp4, video-02.mp4 ...

// Builds the file paths: folder/name-01.ext, folder/name-02.ext ...
const numbered = (start, count, ext) =>
  Array.from({ length: count }, (_, i) => start + String(i + 1).padStart(2, '0') + '.' + ext);

// Shows four placeholders while a category has no files
const orEmpty = (list) => list.length ? list : [null, null, null, null];

const galleries = {
  menu: { title: 'Menu Boards', items: orEmpty(numbered('images/menu/menu-', MENU_COUNT, 'jpg')) },
  posters: { title: 'Posters', items: [
    // Your original eight designs
    'images/01-smash-burger-20-off.jpg', 'images/02-chicken-promotion.jpg',
    'images/03-pizza-save-5.jpg', 'images/04-hamburger-15.jpg',
    'images/05-masala-grill.jpg', 'images/06-pizza-30-off.jpg',
    'images/07-frizzles-20-off.jpg', 'images/08-marios-pizza.jpg',
    // New posters are added after them
    ...numbered('images/posters/poster-', POSTER_COUNT, 'jpg')
  ] },
  videos: { title: 'Videos', items: orEmpty(numbered('images/videos/video-', VIDEO_COUNT, 'mp4')) }
};

(() => {
  const viewer = document.getElementById('viewer');
  const grid = viewer.querySelector('.grid');
  const preview = viewer.querySelector('.preview');
  const stage = viewer.querySelector('.stage');
  const back = document.getElementById('back');
  let gallery, index, opener;

  // Makes an image, a video or a placeholder
  function media(src, label, large) {
    if (!src) {
      const box = document.createElement('span');
      box.className = 'thumb';
      box.textContent = label + ' (placeholder)';
      return box;
    }
    const isVideo = /\.(mp4|webm)$/i.test(src);
    const el = document.createElement(isVideo ? 'video' : 'img');
    if (isVideo) {
      el.src = large ? src : src + '#t=0.1';
      el.controls = large;
      el.playsInline = true;
      el.preload = 'metadata';
      el.muted = !large;
      el.setAttribute('aria-label', label);
    } else {
      el.src = src;
      el.alt = label;
    }
    // Tells you which file is missing or unsupported
    el.onerror = () => {
      const note = document.createElement('span');
      note.textContent = 'Cannot open: ' + src;
      el.replaceWith(note);
    };
    return el;
  }

  const name = (i) => gallery.title + ', item ' + (i + 1);

  function showGrid() {
    stage.replaceChildren();   // also stops any playing video
    preview.hidden = back.hidden = true;
    grid.hidden = false;
  }

  function showItem(i) {
    index = (i + gallery.items.length) % gallery.items.length;
    stage.replaceChildren(media(gallery.items[index], name(index), true));
    document.getElementById('count').textContent = (index + 1) + ' / ' + gallery.items.length;
    grid.hidden = true;
    preview.hidden = back.hidden = false;
    back.focus();
  }

  function openGallery(card) {
    opener = card;
    gallery = galleries[card.dataset.gallery];
    document.getElementById('viewer-title').textContent = gallery.title;
    grid.replaceChildren(...gallery.items.map((src, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', 'Open ' + name(i));
      const inner = document.createElement('span');
      inner.className = 'thumb';
      const content = media(src, name(i), false);
      if (src) inner.append(content); else inner.textContent = content.textContent;
      button.append(inner);
      button.onclick = () => showItem(i);
      return button;
    }));
    showGrid();
    document.body.classList.add('gallery-open');
    viewer.showModal();
  }

  function closeGallery() {
    viewer.classList.add('closing');
    setTimeout(() => {
      showGrid();
      viewer.close();
      viewer.classList.remove('closing');
      document.body.classList.remove('gallery-open');
      opener.focus();
    }, 250);
  }

  // Escape: leaves the large preview first, then closes the gallery
  function escape() {
    if (preview.hidden) return closeGallery();
    showGrid();
    grid.children[index].focus();
  }

  document.querySelectorAll('.card').forEach((card) => {
    card.onclick = () => openGallery(card);
  });
  document.getElementById('close').onclick = closeGallery;
  back.onclick = escape;
  document.getElementById('older').onclick = () => showItem(index - 1);
  document.getElementById('newer').onclick = () => showItem(index + 1);
  viewer.addEventListener('cancel', (e) => { e.preventDefault(); escape(); });

  viewer.addEventListener('keydown', (e) => {
    e.stopPropagation();   // stops these keys also moving the hero slideshow
    if (e.key === 'Escape') { e.preventDefault(); escape(); }
    if (preview.hidden || e.target.tagName === 'VIDEO') return;
    if (e.key === 'ArrowLeft') showItem(index - 1);
    if (e.key === 'ArrowRight') showItem(index + 1);
  });
})();
