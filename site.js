const toggle = document.querySelector('.toggle');
const links = document.querySelector('#links');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
}

toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    toggle.focus();
  }
});
links.addEventListener('focusout', event => {
  if (!links.contains(event.relatedTarget) && event.relatedTarget !== toggle) setMenu(false);
});

// Keep vertical scrolling and pinch zoom native.
function swipePhotos(image, move) {
  let start;
  image.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  image.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5) {
      move(dx < 0 ? 1 : -1);
    }
    start = null;
  }, { passive: true });
}

const snapshot = document.querySelector('.snapshot');
if (snapshot) {
  const photo = snapshot.querySelector('img');
  const caption = snapshot.querySelector('span');
  const slides = [
    [photo.getAttribute('src'), photo.alt, caption.textContent],
    ['assets/web/flower_cake.webp', 'A cake decorated with piped purple and white flowers', 'Buttercream flowers'],
    ['assets/web/coffe_cookie.webp', 'Coffee topped with chocolate drizzle and a cookie', 'Coffee break'],
    ['assets/web/breads_and_rolls.webp', 'A basket of rolls and baguettes', 'Fresh bread'],
  ];
  let current = 0;
  function move(step) {
    current = (current + step + slides.length) % slides.length;
    [photo.src, photo.alt, caption.textContent] = slides[current];
  }
  swipePhotos(photo, move);
  snapshot.querySelectorAll('button').forEach((button, index) => {
    button.addEventListener('click', () => move(index ? 1 : -1));
  });
}

const viewer = document.querySelector('.viewer');
if (viewer) {
  const thumbnails = document.querySelectorAll('.album .grid a');
  const image = viewer.querySelector('img');
  const caption = viewer.querySelector('.controls span');
  let current = 0;
  function show(index) {
    current = (index + thumbnails.length) % thumbnails.length;
    const thumb = thumbnails[current].querySelector('img');
    image.src = thumb.src;
    image.alt = thumb.alt;
    caption.textContent = thumb.alt;
  }
  thumbnails.forEach((link, index) => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      show(index);
      viewer.showModal();
    });
  });
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.querySelectorAll('.controls button').forEach((button, index) => {
    button.addEventListener('click', () => show(current + (index ? 1 : -1)));
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
  swipePhotos(image, step => show(current + step));
}

const categories = document.querySelector('#categories');
if (categories) {
  const sections = [...document.querySelectorAll('.food section')];
  function markCategory() {
    const edge = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) + 10;
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const visible = sections.filter(section => section.getBoundingClientRect().top <= edge);
    const index = atBottom ? sections.length - 1 : Math.max(0, visible.length - 1);
    // Wide screens show two categories side by side on each sheet.
    const current = sections[matchMedia('(min-width: 900px)').matches ? index - index % 2 : index];
    for (const link of categories.querySelectorAll('a')) {
      if (link.hash.slice(1) === current?.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  markCategory();
  window.addEventListener('scroll', markCategory, { passive: true });
  window.addEventListener('resize', markCategory);
}
