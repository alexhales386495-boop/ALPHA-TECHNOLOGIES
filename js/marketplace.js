const STORAGE_KEY = 'alpha_marketplace_local_submissions_v1';

const searchInput = document.getElementById('searchInput');
const productGrid = document.getElementById('productGrid');
const filters = [...document.querySelectorAll('.filter')];
const ownerTabs = [...document.querySelectorAll('.owner-tab')];
const resultCount = document.getElementById('resultCount');
const emptyState = document.getElementById('emptyState');

let selectedCategory = 'all';
let selectedOwner = 'all';
let products = [];

function readApprovedSubmissions() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(data)
      ? data.filter(item => item && item.status === 'approved')
      : [];
  } catch (error) {
    return [];
  }
}

function categoryKey(value) {
  const category = String(value || '').toLowerCase().trim();
  if (category === 'apps') return 'apps';
  if (category === 'games') return 'games';
  if (category === 'ai tools' || category === 'ai') return 'ai';
  if (category === 'software') return 'software';
  return 'other';
}

function makeElement(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value !== undefined) element.textContent = value;
  return element;
}

function addApprovedProducts() {
  productGrid.querySelectorAll('[data-submission-id]').forEach(card => card.remove());

  const approved = readApprovedSubmissions();

  approved.forEach(item => {
    const card = makeElement('article', 'product-card');
    card.dataset.submissionId = String(item.id || '');
    card.dataset.category = categoryKey(item.category);
    card.dataset.owner = 'independent';
    card.dataset.search = [
      item.product, item.category, item.developer, item.description
    ].join(' ').toLowerCase();

    const art = makeElement('div', 'product-art art-dev');
    art.append(
      makeElement('span', '', '◇'),
      makeElement('small', '', 'APPROVED COMMUNITY PRODUCT')
    );

    const info = makeElement('div', 'product-info');
    info.append(
      makeElement('span', 'product-type',
        String(item.category || 'OTHER').toUpperCase() + ' · COMMUNITY'),
      makeElement('h3', '', item.product || 'Unnamed product'),
      makeElement('p', '', item.description || 'No description provided.'),
      makeElement('span', 'product-status', 'APPROVED · COMMUNITY')
    );

    card.append(art, info);
    productGrid.appendChild(card);
  });
}

function updateProducts() {
  const term = searchInput.value.trim().toLowerCase();
  products = [...productGrid.querySelectorAll('.product-card')];

  let visible = 0;

  products.forEach(product => {
    const categoryMatch =
      selectedCategory === 'all' ||
      product.dataset.category === selectedCategory;

    const ownerMatch =
      selectedOwner === 'all' ||
      product.dataset.owner === selectedOwner;

    const searchMatch =
      ((product.dataset.search || '') + ' ' + product.innerText)
        .toLowerCase().includes(term);

    const show = categoryMatch && ownerMatch && searchMatch;
    product.hidden = !show;
    if (show) visible++;
  });

  resultCount.textContent = visible + ' PRODUCTS';
  emptyState.hidden = visible !== 0;
}

filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  selectedCategory = button.dataset.category;
  updateProducts();
}));

ownerTabs.forEach(button => button.addEventListener('click', () => {
  ownerTabs.forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  selectedOwner = button.dataset.owner;
  updateProducts();
}));

searchInput.addEventListener('input', updateProducts);

/* Product detail window */
const overlay = document.createElement('div');
overlay.className = 'product-detail-overlay';
overlay.innerHTML = `
  <section class="product-detail" role="dialog" aria-modal="true" aria-labelledby="detailTitle">
    <button class="detail-close" aria-label="Close">×</button>
    <div class="detail-label">ALPHA MARKETPLACE / PRODUCT DETAILS</div>
    <h2 class="detail-title" id="detailTitle"></h2>
    <p class="detail-description"></p>
    <div class="detail-row"><small>CATEGORY</small><strong id="detailCategory"></strong></div>
    <div class="detail-row"><small>CREATOR</small><strong id="detailCreator"></strong></div>
    <div class="detail-row"><small>OWNERSHIP</small><strong id="detailOwnership"></strong></div>
    <div class="detail-row"><small>CURRENT STATUS</small><strong id="detailStatus"></strong></div>
    <p class="detail-note">This listing does not guarantee a download or purchase. Check the creator's product link for availability.</p>
    <a class="detail-product-link" target="_blank" rel="noopener noreferrer" hidden>OPEN PRODUCT LINK ↗</a>
  </section>`;
document.body.appendChild(overlay);

const closeButton = overlay.querySelector('.detail-close');

function closeDetails() {
  overlay.classList.remove('open');
}

function openDetails(card) {
  const title = card.querySelector('h3')?.textContent.trim() || 'Product';
  const description = card.querySelector('.product-info p')?.textContent.trim() || 'No description available.';
  const category = card.querySelector('.product-type')?.textContent.trim() || 'Not specified';
  const status = card.querySelector('.product-status')?.textContent.trim() || 'Not specified';
  const independent = card.dataset.owner === 'independent';

  overlay.querySelector('#detailTitle').textContent = title;
  overlay.querySelector('.detail-description').textContent = description;
  overlay.querySelector('#detailCategory').textContent = category;
  overlay.querySelector('#detailCreator').textContent =
    independent ? 'Independent developer' : 'ALPHA TECHNOLOGIES';
  overlay.querySelector('#detailOwnership').textContent =
    independent ? 'Developer retains ownership unless agreed otherwise' : 'Listed as an ALPHA project';
  overlay.querySelector('#detailStatus').textContent = status;

  const link = overlay.querySelector('.detail-product-link');
  const item = independent
    ? readApprovedSubmissions().find(x => String(x.id) === card.dataset.submissionId)
    : null;

  if (item && item.link) {
    try {
      const url = new URL(item.link);
      if (url.protocol === 'https:' || url.protocol === 'http:') {
        link.href = url.href;
        link.hidden = false;
      } else {
        link.hidden = true;
        link.removeAttribute('href');
      }
    } catch (error) {
      link.hidden = true;
      link.removeAttribute('href');
    }
  } else {
    link.hidden = true;
    link.removeAttribute('href');
  }

  overlay.classList.add('open');
  closeButton.focus();
}

productGrid.addEventListener('click', event => {
  const card = event.target.closest('.product-card');
  if (card && !card.hidden) openDetails(card);
});

productGrid.addEventListener('keydown', event => {
  const card = event.target.closest('.product-card');
  if (card && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    openDetails(card);
  }
});

function prepareCards() {
  products = [...productGrid.querySelectorAll('.product-card')];
  products.forEach(card => {
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute(
      'aria-label',
      'View ' + (card.querySelector('h3')?.textContent || 'product') + ' details'
    );
  });
}

closeButton.addEventListener('click', closeDetails);
overlay.addEventListener('click', event => {
  if (event.target === overlay) closeDetails();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeDetails();
});

function refreshMarketplace() {
  addApprovedProducts();
  prepareCards();
  updateProducts();
}

window.addEventListener('storage', refreshMarketplace);
window.addEventListener('focus', refreshMarketplace);

refreshMarketplace();
