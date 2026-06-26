const AppCatalog = (() => {
  let currentSeason = 'todo';
  let currentSearch = '';
  let currentFilter = 'all';

  function formatPrice(price) {
    return '₲ ' + Number(price).toLocaleString('es-PY').replace(/,/g, '.');
  }

  function getStatusLabel(status) {
    return status === 'disponible' ? 'Disponible' : 'Agotado';
  }

  function renderProducts(products) {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    if (!products.length) {
      grid.innerHTML = `
        <div class="no-products">
          <div class="icon">📦</div>
          <p>No se encontraron productos</p>
        </div>
      `;
      return;
    }

    const config = AppData.getConfig();
    const showPrices = config.showPrices;

    grid.innerHTML = products.map(product => {
      const mainImg = product.images && product.images[0] ? product.images[0] : '';
      const seasonData = AppData.getSeasons().find(s => s.id === product.season);
      const seasonIcon = seasonData ? seasonData.icon : '📅';

      return `
        <div class="product-card animate" data-id="${product.id}" onclick="AppCatalog.openDetail('${product.id}')">
          <div class="product-card-image">
            <img src="${mainImg}" alt="${product.name}" loading="lazy" class="lazy">
            <span class="product-badge ${product.status}">${getStatusLabel(product.status)}</span>
            ${product.featured ? '<span class="product-badge featured">Destacado</span>' : ''}
            <span class="product-badge season">${seasonIcon}</span>
          </div>
          <div class="product-card-body">
            <div class="product-card-code">${product.code}</div>
            <h3 class="product-card-name">${product.name}</h3>
            <p class="product-card-desc">${product.description}</p>
            <div class="product-card-footer">
              ${showPrices ? `<span class="product-card-price">${formatPrice(product.price)}</span>` : ''}
              <div class="product-card-colors">
                ${product.colors.slice(0, 4).map(c => `
                  <span class="color-dot" style="background: ${c}" title=""></span>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function filterProducts() {
    let products = AppData.getProducts();

    if (currentSeason && currentSeason !== 'todo') {
      products = products.filter(p => p.season === currentSeason);
    }

    if (currentSearch) {
      const search = currentSearch.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(search) ||
        p.code.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search)
      );
    }

    if (currentFilter === 'disponible') {
      products = products.filter(p => p.status === 'disponible');
    } else if (currentFilter === 'agotado') {
      products = products.filter(p => p.status === 'agotado');
    } else if (currentFilter === 'destacados') {
      products = products.filter(p => p.featured);
    } else if (currentFilter === 'price-asc') {
      products = [...products].sort((a, b) => a.price - b.price);
    } else if (currentFilter === 'price-desc') {
      products = [...products].sort((a, b) => b.price - a.price);
    }

    renderProducts(products);
  }

  function setSeason(seasonId) {
    currentSeason = seasonId;
    document.querySelectorAll('.season-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.season === seasonId);
    });
    filterProducts();
  }

  function setupFilters() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        currentSearch = e.target.value;
        filterProducts();
      });
    }

    const filterSelect = document.getElementById('filterSelect');
    if (filterSelect) {
      filterSelect.addEventListener('change', (e) => {
        currentFilter = e.target.value;
        filterProducts();
      });
    }

    document.querySelectorAll('.season-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        setSeason(btn.dataset.season);
      });
    });
  }

  function openDetail(productId) {
    const product = AppData.getProduct(productId);
    if (!product) return;

    const modal = document.getElementById('productModal');
    const overlay = document.getElementById('modalOverlay');
    if (!modal || !overlay) return;

    const config = AppData.getConfig();
    const showPrices = config.showPrices;
    const seasons = AppData.getSeasons();
    const seasonData = seasons.find(s => s.id === product.season);

    document.getElementById('modalCode').textContent = product.code;
    document.getElementById('modalName').textContent = product.name;
    document.getElementById('modalDesc').textContent = product.description;
    document.getElementById('modalMaterial').textContent = product.material || 'No especificado';
    document.getElementById('modalSeason').textContent = seasonData ? `${seasonData.icon} ${seasonData.name}` : product.season;

    if (showPrices) {
      document.getElementById('modalPrice').style.display = 'block';
      document.getElementById('modalPrice').textContent = formatPrice(product.price);
    } else {
      document.getElementById('modalPrice').style.display = 'none';
    }

    const statusEl = document.getElementById('modalStatus');
    if (product.status === 'disponible') {
      statusEl.textContent = '✓ Disponible';
      statusEl.style.color = 'var(--success)';
    } else {
      statusEl.textContent = '✗ Agotado';
      statusEl.style.color = 'var(--error)';
    }

    const mainImage = document.getElementById('modalMainImage');
    mainImage.src = product.images && product.images[0] ? product.images[0] : '';

    const thumbsContainer = document.getElementById('modalThumbs');
    if (product.images && product.images.length > 1) {
      thumbsContainer.innerHTML = product.images.map((img, i) =>
        `<img src="${img}" class="${i === 0 ? 'active' : ''}" onclick="AppCatalog.setModalImage(this, '${img}')" alt="">`
      ).join('');
      thumbsContainer.style.display = 'flex';
    } else {
      thumbsContainer.innerHTML = '';
      thumbsContainer.style.display = 'none';
    }

    const colorsContainer = document.getElementById('modalColors');
    colorsContainer.innerHTML = product.colors.map((color, i) =>
      `<span class="color-swatch" style="background: ${color}" data-color="${product.colorNames[i] || color}" onclick="AppCatalog.selectColor(this)"></span>`
    ).join('');

    const sizesContainer = document.getElementById('modalSizes');
    sizesContainer.innerHTML = product.sizes.map(size =>
      `<button class="size-btn" data-size="${size}" onclick="AppCatalog.selectSize(this)">${size}</button>`
    ).join('');

    document.getElementById('modalQty').textContent = '1';

    modal.dataset.productId = productId;

    const whatsappBtn = document.getElementById('modalWhatsappBtn');
    whatsappBtn.onclick = () => sendFromModal();

    const shareLink = document.getElementById('shareLink');
    if (shareLink) {
      shareLink.onclick = () => copyProductLink(product);
    }

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';

    setupZoom();
  }

  let selectedColor = null;
  let selectedSize = null;

  function selectColor(el) {
    document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('selected'));
    el.classList.add('selected');
    selectedColor = el.dataset.color;
  }

  function selectSize(el) {
    document.querySelectorAll('.size-btn').forEach(s => s.classList.remove('selected'));
    el.classList.add('selected');
    selectedSize = parseInt(el.dataset.size);
  }

  function changeQty(delta) {
    const el = document.getElementById('modalQty');
    let val = parseInt(el.textContent) || 1;
    val = Math.max(1, Math.min(99, val + delta));
    el.textContent = val;
  }

  function sendFromModal() {
    const productId = document.getElementById('productModal').dataset.productId;
    const product = AppData.getProduct(productId);
    if (!product) return;

    const qty = parseInt(document.getElementById('modalQty').textContent) || 1;

    const colorName = selectedColor || product.colorNames[0];
    const size = selectedSize || product.sizes[0];

    AppWhatsApp.openProduct(product, colorName, size, qty);
  }

  function setModalImage(el, src) {
    document.getElementById('modalMainImage').src = src;
    document.querySelectorAll('#modalThumbs img').forEach(img => img.classList.remove('active'));
    el.classList.add('active');
  }

  function closeDetail() {
    const overlay = document.getElementById('modalOverlay');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
    selectedColor = null;
    selectedSize = null;
  }

  function setupZoom() {
    const img = document.getElementById('modalMainImage');
    img.onclick = function () {
      this.classList.toggle('zoomed');
    };
  }

  function copyProductLink(product) {
    const url = `${window.location.origin}${window.location.pathname}?producto=${product.id}`;
    navigator.clipboard.writeText(url).then(() => {
      const btn = document.getElementById('shareLink');
      if (btn) {
        btn.textContent = '✓ Copiado';
        setTimeout(() => { btn.innerHTML = '🔗 Compartir'; }, 2000);
      }
    });
  }

  function renderSeasonButtons() {
    const grid = document.getElementById('seasonsGrid');
    if (!grid) return;
    const seasons = AppData.getSeasons();
    grid.innerHTML = seasons.map(s => `
      <button class="season-btn animate" data-season="${s.id}">
        <span class="icon">${s.icon}</span>
        ${s.name}
      </button>
    `).join('');
  }

  function init() {
    renderSeasonButtons();
    setupFilters();
    setSeason('todo');

    document.getElementById('modalOverlay').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeDetail();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDetail();
    });
  }

  return {
    init,
    openDetail,
    closeDetail,
    selectColor,
    selectSize,
    changeQty,
    setModalImage,
    filterProducts,
    setSeason
  };
})();
