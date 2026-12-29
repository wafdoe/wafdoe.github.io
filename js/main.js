const projects = document.querySelectorAll('.projects article');
const filters = document.querySelectorAll('.filters button');
const dialog = document.querySelector('dialog');

for (const filter of filters) {
  filter.addEventListener('click', () => {
    for (const button of filters) {
      button.setAttribute('aria-pressed', button === filter);
    }
    const category = filter.dataset.filter;
    for (const project of projects) {
      project.hidden = category !== 'all' && project.dataset.category !== category;
    }
  });
}

for (const project of projects) {
  project.querySelector('button')?.addEventListener('click', () => {
    dialog.querySelector('img').src = project.querySelector('img').src;
    dialog.querySelector('.category').replaceWith(project.querySelector('.category').cloneNode(true));
    dialog.querySelector('h3').textContent = project.querySelector('h3').textContent;
    dialog.querySelector('.description').textContent = project.querySelector('p[hidden]').textContent;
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
