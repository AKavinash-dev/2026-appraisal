// 1. Your images and their descriptions (read aloud by screen readers)
const images = [
  ['images/01-smash-burger-20-off.jpg', 'Smash burger 20% off promotion'],
  ['images/02-chicken-promotion.jpg', 'Chicken promotion'],
  ['images/03-pizza-save-5.jpg', 'Pizza save 5 promotion'],
  ['images/04-hamburger-15.jpg', 'Hamburger 15 promotion'],
  ['images/05-masala-grill.jpg', 'Masala grill promotion'],
  ['images/06-pizza-30-off.jpg', 'Pizza 30% off promotion'],
  ['images/07-frizzles-20-off.jpg', 'Frizzles 20% off promotion'],
  ['images/08-marios-pizza.jpg', "Mario's pizza promotion"]
];

const DELAY = 5000; // 5 seconds

const hero = document.querySelector('.hero');
const slidesBox = document.getElementById('slides');
const dotsBox = document.getElementById('dots');
const playButton = document.getElementById('play');
const status = document.getElementById('status');

let current = 0;
let timer;
// Visitors who prefer less motion start with the slideshow paused
let playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 2. Build one slide and one indicator for each image
images.forEach(([src, description], i) => {
  const slide = document.createElement('div');
  slide.className = 'slide';

  const backdrop = new Image();
  backdrop.className = 'backdrop';
  backdrop.alt = '';
  backdrop.src = src;

  const art = new Image();
  art.className = 'art';
  art.alt = description;
  art.src = src;
  art.onerror = () => {
    const note = document.createElement('p');
    note.className = 'missing';
    note.textContent = 'Image not found: ' + src;
    backdrop.remove();
    art.replaceWith(note);
  };

  slide.append(backdrop, art);
  slidesBox.append(slide);

  const dot = document.createElement('button');
  dot.type = 'button';
  dot.className = 'dot';
  dot.setAttribute('aria-label', 'Show design ' + (i + 1) + ': ' + description);
  dot.onclick = () => show(i, true);
  dotsBox.append(dot);
});

// 3. Show a chosen slide
function show(index, byUser) {
  current = (index + images.length) % images.length;

  [...slidesBox.children].forEach((slide, i) => {
    slide.classList.toggle('active', i === current);
  });
  [...dotsBox.children].forEach((dot, i) => {
    dot.classList.toggle('active', i === current);
    dot.setAttribute('aria-current', i === current);
  });

  // Announce only changes the visitor made
  if (byUser) {
    status.textContent = 'Design ' + (current + 1) + ' of ' + images.length + ': ' + images[current][1];
  }
  schedule();
}

// 4. Timer for automatic changes
function schedule() {
  clearTimeout(timer);
  // Restart the indicator's progress line together with the timer
  hero.classList.remove('playing');
  void hero.offsetWidth;
  if (playing && !document.hidden) {
    hero.classList.add('playing');
    timer = setTimeout(() => show(current + 1), DELAY);
  }
}

function togglePlay() {
  playing = !playing;
  updatePlayButton();
  schedule();
}

function updatePlayButton() {
  playButton.textContent = playing ? '❚❚' : '▶';
  playButton.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
}

// 5. Buttons, keyboard and swipe
document.getElementById('prev').onclick = () => show(current - 1, true);
document.getElementById('next').onclick = () => show(current + 1, true);
playButton.onclick = togglePlay;

document.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') show(current - 1, true);
  if (event.key === 'ArrowRight') show(current + 1, true);
  // Space already works on a focused button, so handle it only elsewhere
  if (event.key === ' ' && event.target.tagName !== 'BUTTON') {
    event.preventDefault();
    togglePlay();
  }
});

let touchStart = 0;
hero.addEventListener('touchstart', (e) => { touchStart = e.changedTouches[0].clientX; }, { passive: true });
hero.addEventListener('touchend', (e) => {
  const distance = e.changedTouches[0].clientX - touchStart;
  if (Math.abs(distance) > 50) show(current + (distance < 0 ? 1 : -1), true);
});

document.addEventListener('visibilitychange', schedule);

updatePlayButton();
show(0);