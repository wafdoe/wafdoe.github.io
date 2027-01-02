const projects = document.querySelectorAll('.projects article');
const dialog = document.querySelector('dialog');

for (const project of projects) {
  project.querySelector('button')?.addEventListener('click', () => {
    dialog.querySelector('img').src = project.querySelector('img').src;
    dialog.querySelector('.status').textContent = project.querySelector('.status')?.textContent ?? '';
    dialog.querySelector('h3').textContent = project.querySelector('h4').textContent;
    dialog.querySelector('.description').textContent = project.querySelector('p').textContent;
    dialog.showModal();
  });
}

dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) {
    dialog.close();
  }
});

function setupShowcase() {
  const hero = document.querySelector('.hero');
  const track = hero.querySelector('.slides');
  const pagination = hero.querySelector('.pagination');
  const autoplay = hero.querySelector('.autoplay');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const published = [...projects].filter(project => project.querySelector('h4 a'));
  const featured = published.findIndex(project => project.hasAttribute('data-featured'));
  if (featured > 0) published.unshift(...published.splice(featured, 1));
  const count = published.length;
  if (!count) return;

  const slides = published.map((project, index) => {
    const link = project.querySelector('h4 a');
    const slide = link.cloneNode(false);
    slide.className = 'slide';
    slide.draggable = false;
    const image = project.querySelector('img').cloneNode();
    image.removeAttribute('class');
    image.draggable = false;
    const title = document.createElement('h2');
    title.textContent = link.textContent;
    if (link.dataset.en) title.dataset.en = link.dataset.en;
    slide.removeAttribute('data-en');
    slide.append(image, title, project.querySelector('p').cloneNode(true));
    track.append(slide);

    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', link.textContent);
    if (link.dataset.en) {
      button.dataset.attr = 'aria-label';
      button.dataset.en = link.dataset.en;
    }
    button.addEventListener('click', () => show(index));
    pagination.append(button);
    return { slide, image, button };
  });

  let current = 0;
  let playing = !motion.matches;
  let hovering = false;
  let timer;
  const number = value => String(value).padStart(2, '0');
  const transform = offset => `translateX(calc(${offset} * (100% + var(--gap))))`;
  hero.querySelector('.total').textContent = number(count);

  function schedule() {
    clearTimeout(timer);
    autoplay.setAttribute('aria-pressed', playing);
    if (playing && !hovering && !document.hidden && count > 1) {
      timer = setTimeout(() => show(current + 1), 5000);
    }
  }

  function show(index) {
    const next = (index + count) % count;
    const step = (next - current + count) % count;
    const direction = step === count - 1 ? -1 : step;
    // 左へ送るときは、左端から消える画像も画面外まで移動させる。
    const leftSlots = direction === 1 ? 2 : 1;
    slides.forEach((item, i) => {
      const { slide, image, button } = item;
      let pos = (i - next + count) % count;
      if (pos > 1 && pos >= count - leftSlots) pos -= count;
      image.style.transform = transform(pos);
      if (item.animation?.playState === 'running') {
        item.animation.cancel();
      } else if (Math.abs(direction) === 1 && !motion.matches) {
        item.animation = image.animate([{ transform: transform(pos + direction) }, { transform: transform(pos) }],
          { duration: 720, easing: 'cubic-bezier(.65, 0, .2, 1)' });
      }
      slide.tabIndex = i === next ? 0 : -1;
      for (const element of [slide, button]) {
        if (i === next) element.setAttribute('aria-current', 'true');
        else element.removeAttribute('aria-current');
      }
    });
    current = next;
    hero.querySelector('.current').textContent = number(current + 1);
    schedule();
  }

  autoplay.addEventListener('click', () => {
    playing = !playing;
    schedule();
  });
  motion.addEventListener('change', () => {
    playing = !motion.matches;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  track.addEventListener('pointerenter', event => {
    hovering = event.pointerType === 'mouse';
    schedule();
  });
  track.addEventListener('pointerleave', () => {
    hovering = false;
    schedule();
  });
  hero.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible') && event.target !== autoplay) {
      playing = false;
      schedule();
    }
  });
  hero.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
    if (event.target !== autoplay) {
      const target = event.target.closest('.slide') ? 'slide' : 'button';
      slides[current][target].focus({ preventScroll: true });
    }
  });

  let start;
  track.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
    clearTimeout(timer);
  }, { passive: true });
  track.addEventListener('touchend', event => {
    schedule();
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(end.clientY - start.clientY)) return;
    event.preventDefault();
    show(current + (dx < 0 ? 1 : -1));
  });
  track.addEventListener('touchcancel', schedule);

  show(0);
  hero.hidden = false;
}

setupShowcase();

const languages = document.querySelectorAll('.language button');
const translations = Array.from(document.querySelectorAll('[data-en]'), element => {
  const { attr, en } = element.dataset;
  const ja = attr ? element.getAttribute(attr) : element.textContent;
  return { element, attr, ja, en };
});
for (const language of languages) {
  language.addEventListener('click', () => {
    if (document.documentElement.lang === language.lang) return;
    document.documentElement.lang = language.lang;
    for (const button of languages) {
      button.setAttribute('aria-pressed', button === language);
    }
    for (const entry of translations) {
      const value = entry[language.lang];
      if (entry.attr) entry.element.setAttribute(entry.attr, value);
      else entry.element.textContent = value;
    }
    updateNavigation();
  });
}

const navigation = document.querySelectorAll('.nav a');
const header = document.querySelector('.header');
const works = document.querySelector('#works');
const about = document.querySelector('#about');
let currentSection;

function updateNavigation() {
  const remaining = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
  const worksTop = works.getBoundingClientRect().top;
  const threshold = header.offsetHeight + 100;
  let section = worksTop < threshold ? '#works' : '#home';
  if (about.getBoundingClientRect().top < threshold) {
    section = '#about';
  } else if (remaining < 2) {
    // 画面が高いと Works と About が同じスクロール位置になる
    if (window.scrollY < 2) section = location.hash || '#home';
    else if (location.hash === '#works' && worksTop >= header.offsetHeight - 2) section = '#works';
    else section = '#about';
  }
  if (currentSection === section) return;
  currentSection = section;
  for (const link of navigation) {
    if (link.hash === section) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('hashchange', updateNavigation);
window.addEventListener('resize', updateNavigation);
updateNavigation();
