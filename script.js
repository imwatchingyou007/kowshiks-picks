'use strict';

const root = document.documentElement;
const byId = id => document.getElementById(id);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function persist(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Theme and saved items still work for this page visit.
  }
}

const themeToggle = byId('themeToggle');
function applyTheme(theme) {
  root.dataset.theme = theme;
  const next = theme === 'light' ? 'dark' : 'light';
  themeToggle.setAttribute('aria-label', 'Switch to ' + next + ' mode');
}
applyTheme(root.dataset.theme);
themeToggle.addEventListener('click', () => {
  applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
  persist('theme', root.dataset.theme);
});

// Navigation
const menu = byId('menu');
const nav = byId('nav');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  toggleMenu(open);
  if (open) nav.querySelector('a').focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.bar')) toggleMenu(false);
});
window.matchMedia('(max-width: 940px)').addEventListener('change', () => toggleMenu(false));

const header = nav.closest('header');
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => byId(link.hash.slice(1)));
let currentLink;
function updateNavigation() {
  const offset = header.offsetHeight + 75;
  const atEnd = Math.ceil(scrollY + innerHeight) >= root.scrollHeight;
  const index = atEnd ? links.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= offset);
  const active = links[Math.max(0, index)];
  if (currentLink === active) return;
  currentLink?.removeAttribute('aria-current');
  active.setAttribute('aria-current', 'location');
  currentLink = active;
}
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);

// Index the static HTML once so product links are also usable without JavaScript.
const catalog = byId('top-picks');
const results = byId('results');
const search = byId('search');
const sort = byId('sort');
const filters = [...document.querySelectorAll('[data-filter]')];
const activeFilters = new Set();
const savedButton = byId('saved');
const queryRow = document.querySelector('.active-query');
const empty = document.querySelector('.empty');
let savedOnly = false;

function normalise(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}
const products = [...results.querySelectorAll('.product')].map(card => {
  const name = card.querySelector('h3').textContent;
  const categories = card.dataset.categories.split('|');
  const keywords = normalise([name, ...categories, card.dataset.tags,
    card.querySelector('.category').textContent, card.querySelector('.badge').textContent].join(' '));
  return {
    card, name, categories, keywords, compactKeywords: keywords.replaceAll(' ', ''),
    id: card.id,
    price: Number(card.querySelector('data').value),
    rating: Number(card.querySelector('.rating').textContent)
  };
});

function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem('kp-saved') || '[]');
    return new Set(products.filter(product => Array.isArray(ids) && ids.includes(product.id)).map(product => product.id));
  } catch {
    return new Set();
  }
}
let saved = readSaved();
function updateBookmarks() {
  byId('saved-count').textContent = saved.size;
  savedButton.setAttribute('aria-label', 'Saved picks (' + saved.size + ')');
  for (const { card, name, id } of products) {
    const button = card.querySelector('.save');
    button.setAttribute('aria-pressed', String(saved.has(id)));
    button.setAttribute('aria-label', saved.has(id) ? 'Remove ' + name + ' from saved picks' : 'Save ' + name);
  }
}
const orders = {
  rating: (a, b) => b.rating - a.rating,
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price
};

function filterCatalog() {
  const term = search.value.trim();
  const words = normalise(term).split(' ');
  const matches = products.filter(product =>
    (!savedOnly || saved.has(product.id)) &&
    (!activeFilters.size || product.categories.some(category => activeFilters.has(category))) &&
    words.every(word => product.keywords.includes(word) || product.compactKeywords.includes(word))
  );
  for (const product of products) {
    const card = product.card;
    const hidden = !matches.includes(product);
    if (card.hidden === hidden) continue;
    card.hidden = hidden;
    if (!hidden && !reducedMotion.matches) {
      card.animate([{ opacity: .4, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], 180);
    }
  }
  filters.forEach(button => {
    const category = button.dataset.filter;
    button.setAttribute('aria-pressed', String(category ? activeFilters.has(category) : !activeFilters.size));
  });
  savedButton.setAttribute('aria-pressed', String(savedOnly));
  byId('catalog-title').textContent = savedOnly ? 'Saved Picks' : 'Top Picks';
  byId('count').textContent = matches.length + (matches.length === 1 ? ' product' : ' products');
  byId('explore').querySelector('span').textContent = term ? 'See results (' + matches.length + ')' : 'Explore Top Picks';
  byId('clear-search').hidden = search.value.length === 0;
  document.querySelector('kbd').hidden = !byId('clear-search').hidden;
  const context = [];
  if (savedOnly) context.push('Saved on this device');
  if (term) context.push('Results for “' + term + '”');
  if (activeFilters.has('Earbuds')) context.push('An over-ear alternative to earbuds');
  if (activeFilters.has('Fitness')) context.push('For streaming workouts at home');
  queryRow.hidden = context.length === 0;
  queryRow.querySelector('span').textContent = context.join(' · ');
  empty.hidden = matches.length > 0;
  const noSaves = savedOnly && !saved.size;
  empty.querySelector('h3').textContent = noSaves ? 'No saved picks yet' : 'No matching picks';
  empty.querySelector('p').textContent = noSaves ? 'Use the bookmark on a product to save it here.' : 'Try a different search or remove a filter.';
  updateNavigation();
}

function showCatalog() {
  catalog.focus({ preventScroll: true });
  catalog.scrollIntoView({ block: 'start' });
}

function resetCatalog(onlySaved = false) {
  search.value = '';
  savedOnly = onlySaved;
  activeFilters.clear();
  byId('categories').scrollLeft = 0;
  filterCatalog();
}

filters.forEach(button => {
  button.addEventListener('click', () => {
    const category = button.dataset.filter;
    if (!category) activeFilters.clear();
    else if (activeFilters.has(category)) activeFilters.delete(category);
    else activeFilters.add(category);
    filterCatalog();
    button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
});

sort.addEventListener('change', () => {
  const ordered = sort.value === 'featured' ? products : [...products].sort(orders[sort.value]);
  results.replaceChildren(...ordered.map(product => product.card));
});
search.addEventListener('input', filterCatalog);
byId('clear-search').addEventListener('click', () => {
  search.value = '';
  filterCatalog();
  search.focus();
});
byId('finder').addEventListener('submit', event => {
  event.preventDefault();
  showCatalog();
});
savedButton.addEventListener('click', () => {
  resetCatalog(!savedOnly);
  showCatalog();
});
document.querySelectorAll('[data-reset]').forEach(button => {
  button.addEventListener('click', () => {
    resetCatalog();
    showCatalog();
  });
});
document.querySelector('a[href="#top-picks"]').addEventListener('click', () => resetCatalog());

results.addEventListener('click', event => {
  const button = event.target.closest('.save');
  if (!button) return;
  const id = button.closest('.product').id;
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  persist('kp-saved', JSON.stringify([...saved]));
  updateBookmarks();
  if (savedOnly) {
    filterCatalog();
    (results.querySelector('.product:not([hidden]) .save') || empty.querySelector('button')).focus();
  }
});
window.addEventListener('storage', event => {
  if (event.key === 'kp-saved') {
    saved = readSaved();
    updateBookmarks();
    filterCatalog();
  }
});
updateBookmarks();
filterCatalog();

// Native dialog keeps focus inside and restores it to the original trigger on close.
const preview = byId('preview');
const inner = preview.querySelector('.dialog-inner');
const closeButton = preview.querySelector('.close');

function showPreview(article) {
  const isGuide = article.classList.contains('guide');
  const image = article.querySelector('img').cloneNode();
  image.loading = 'eager';
  image.sizes = '700px';
  const copy = document.createElement('div');
  copy.className = 'reading';
  const title = document.createElement('h2');
  title.id = 'dialog-title';
  title.textContent = article.querySelector('h3').textContent;
  const label = article.querySelector(isGuide ? '.category' : '.meta').cloneNode(true);
  copy.append(label, title, article.querySelector('template').content.cloneNode(true));
  preview.classList.toggle('article', isGuide);
  if (isGuide) {
    inner.replaceChildren(image, copy);
  } else {
    const gallery = document.createElement('div');
    gallery.className = 'dialog-image';
    gallery.style.backgroundColor = getComputedStyle(article.querySelector('.photo')).backgroundColor;
    gallery.append(image);
    const purchase = document.createElement('div');
    purchase.className = 'purchase';
    purchase.append(article.querySelector('.price').cloneNode(true), article.querySelector('.amazon').cloneNode(true));
    inner.replaceChildren(gallery, copy, purchase);
  }
  if (!preview.open) preview.showModal();
  inner.scrollTop = 0;
  closeButton.focus({ preventScroll: true });
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-view], [data-guide]');
  if (trigger) showPreview(byId(trigger.dataset.view || trigger.dataset.guide));
});
closeButton.addEventListener('click', () => preview.close());
preview.addEventListener('click', event => {
  if (event.target !== preview) return;
  const rect = preview.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) preview.close();
});
document.addEventListener('keydown', event => {
  if (preview.open) return;
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
  if (event.key === '/' && !event.altKey && !event.ctrlKey && !event.metaKey &&
      !event.target.closest('input,textarea,select,[contenteditable]')) {
    event.preventDefault();
    search.focus();
    search.select();
  }
});

// Animate only the elements entering the viewport. Content is visible by default.
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      reveal.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.product, .guide, .split, .newsletter').forEach(element => reveal.observe(element));
}
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.product .amazon').forEach(link => {
    link.addEventListener('pointermove', event => {
      if (reducedMotion.matches) return;
      const box = link.getBoundingClientRect();
      link.style.setProperty('--mx', ((event.clientX - box.left) / box.width - .5) * 7 + 'px');
      link.style.setProperty('--my', ((event.clientY - box.top) / box.height - .5) * 5 + 'px');
    });
    link.addEventListener('pointerleave', () => {
      link.style.removeProperty('--mx');
      link.style.removeProperty('--my');
    });
  });
}

// Send signup requests to the existing inbox for manual enrollment.
const contact = byId('contact-form');
const newsletter = byId('newsletterForm');
const publicKey = 'Zxep3rg4dFIATCWa0';
const service = 'service_1zj6hhg';
const template = 'template_m8q6mpb';

for (const form of [contact, newsletter]) {
  const submit = form.querySelector('[type="submit"]');
  const status = form.querySelector('.feedback');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const blank = [...form.elements].find(field => field.required && !field.value.trim());
    if (blank) {
      blank.focus();
      status.textContent = 'Please fill in the required fields.';
      return;
    }
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Sending…';
    try {
      window.emailjs.init({ publicKey });
      if (form === contact) {
        await window.emailjs.sendForm(service, template, form);
        status.textContent = 'Message sent. Thanks for getting in touch!';
      } else {
        const address = newsletter.elements.email.value.trim();
        await window.emailjs.send(service, template, {
          from_name: 'Newsletter reader',
          reply_to: address,
          subject: 'Kowshik’s Picks newsletter signup',
          message: 'Please subscribe ' + address + ' to the Kowshik’s Picks newsletter.'
        });
        status.textContent = 'Thanks! Your signup request was sent to Kowshik.';
      }
      form.reset();
    } catch {
      status.textContent = 'Couldn’t send your ' + (form === contact ? 'message' : 'signup request') + '. Please try again later.';
    } finally {
      submit.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });
  submit.disabled = false;
}

// Use the same verdicts as Quick View. Spending limits are not seller offers.
const canonical = document.querySelector('link[rel="canonical"]').href;
const schema = document.createElement('script');
schema.type = 'application/ld+json';
schema.textContent = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Kowshik’s Picks',
  itemListElement: products.map(({ card, id, name }, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    item: {
      '@type': 'Product',
      name,
      url: canonical + '#' + id,
      image: new URL('assets/products/' + id + '-900.webp', canonical).href,
      description: card.querySelector('.hook').textContent,
      review: {
        '@type': 'Review',
        author: { '@type': 'Person', name: 'Kowshik Mukkara' },
        reviewBody: card.querySelector('template').content.querySelector('.verdict').textContent
      }
    }
  }))
});
document.head.append(schema);
