const AdminApp = (() => {
  const ADMIN_PASSWORD = 'admin123';

  function login() {
    const pass = document.getElementById('loginPass')?.value;
    const error = document.getElementById('loginError');
    if (pass === ADMIN_PASSWORD) {
      localStorage.setItem('sapateria_admin', 'true');
      window.location.href = 'index.html';
    } else {
      if (error) {
        error.style.display = 'block';
        error.textContent = 'Contraseña incorrecta. Intente de nuevo.';
      }
    }
  }

  function checkAuth() {
    const isLoggedIn = localStorage.getItem('sapateria_admin') === 'true';
    if (!isLoggedIn && !window.location.href.includes('login.html')) {
      window.location.href = 'login.html';
    }
  }

  function logout() {
    localStorage.removeItem('sapateria_admin');
    window.location.href = 'login.html';
  }

  function showToast(message, type = 'success') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function renderDashboard() {
    const products = AppData.getProducts();
    const seasons = AppData.getSeasons();

    const totalProducts = products.length;
    const available = products.filter(p => p.status === 'disponible').length;
    const soldOut = products.filter(p => p.status === 'agotado').length;
    const featured = products.filter(p => p.featured).length;

    document.getElementById('statTotal').textContent = totalProducts;
    document.getElementById('statAvailable').textContent = available;
    document.getElementById('statSoldOut').textContent = soldOut;
    document.getElementById('statFeatured').textContent = featured;

    const seasonStats = document.getElementById('seasonStats');
    if (seasonStats) {
      seasonStats.innerHTML = seasons.map(s => {
        const count = products.filter(p => p.season === s.id || (s.id === 'todo')).length;
        const actualCount = s.id === 'todo' ? totalProducts : products.filter(p => p.season === s.id).length;
        const pct = totalProducts > 0 ? Math.round((actualCount / totalProducts) * 100) : 0;
        return `
          <div class="stat-card">
            <div class="value">${s.icon} ${actualCount}</div>
            <div class="label">${s.name}</div>
          </div>
        `;
      }).join('');
    }
  }

  function renderProductTable() {
    const tbody = document.getElementById('productTableBody');
    if (!tbody) return;
    const products = AppData.getProducts();

    tbody.innerHTML = products.map(p => {
      const mainImg = p.images && p.images[0] ? p.images[0] : '';
      const seasonData = AppData.getSeasons().find(s => s.id === p.season);
      const seasonIcon = seasonData ? seasonData.icon : '📅';
      return `
        <tr>
          <td><img class="table-img" src="${mainImg}" alt="" loading="lazy"></td>
          <td><strong>${p.name}</strong></td>
          <td>${p.code}</td>
          <td>₲ ${Number(p.price).toLocaleString('es-PY').replace(/,/g, '.')}</td>
          <td>${seasonIcon} ${seasonData ? seasonData.name : p.season}</td>
          <td>
            <span class="badge ${p.status === 'disponible' ? 'badge-success' : 'badge-danger'}">
              ${p.status === 'disponible' ? 'Disponible' : 'Agotado'}
            </span>
            ${p.featured ? '<span class="badge badge-primary">Destacado</span>' : ''}
          </td>
          <td>
            <div class="table-actions">
              <button class="btn btn-primary btn-sm" onclick="AdminApp.editProduct('${p.id}')">✎</button>
              <button class="btn btn-secondary btn-sm" onclick="AdminApp.duplicateProduct('${p.id}')">⧉</button>
              <button class="btn btn-danger btn-sm" onclick="AdminApp.deleteProduct('${p.id}')">✕</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function showProductForm(product = null) {
    const overlay = document.getElementById('productFormOverlay');
    const form = document.getElementById('productForm');
    const title = document.getElementById('formTitle');
    const seasons = AppData.getSeasons();

    if (product) {
      title.textContent = 'Editar Producto';
      document.getElementById('formId').value = product.id;
      document.getElementById('formName').value = product.name;
      document.getElementById('formCode').value = product.code;
      document.getElementById('formDesc').value = product.description;
      document.getElementById('formPrice').value = product.price;
      document.getElementById('formSeason').value = product.season;
      document.getElementById('formStatus').value = product.status;
      document.getElementById('formMaterial').value = product.material || '';
      document.getElementById('formFeatured').checked = product.featured;
      document.getElementById('formOrder').value = product.order;
      document.getElementById('formColors').value = product.colorNames ? product.colorNames.join(', ') : '';
      document.getElementById('formSizes').value = product.sizes ? product.sizes.join(', ') : '';
      document.getElementById('formImages').value = product.images ? product.images.join(', ') : '';
    } else {
      title.textContent = 'Nuevo Producto';
      form.reset();
      document.getElementById('formId').value = '';
      document.getElementById('formOrder').value = AppData.getProducts().length;
    }

    document.getElementById('formSeason').innerHTML = seasons.map(s =>
      `<option value="${s.id}" ${product && product.season === s.id ? 'selected' : ''}>${s.icon} ${s.name}</option>`
    ).join('');

    overlay.style.display = 'flex';
  }

  function saveProductForm() {
    const id = document.getElementById('formId').value;
    const data = {
      name: document.getElementById('formName').value.trim(),
      code: document.getElementById('formCode').value.trim(),
      description: document.getElementById('formDesc').value.trim(),
      price: parseInt(document.getElementById('formPrice').value) || 0,
      season: document.getElementById('formSeason').value,
      status: document.getElementById('formStatus').value,
      material: document.getElementById('formMaterial').value.trim(),
      featured: document.getElementById('formFeatured').checked,
      order: parseInt(document.getElementById('formOrder').value) || 0,
      colorNames: document.getElementById('formColors').value.split(',').map(s => s.trim()).filter(Boolean),
      sizes: document.getElementById('formSizes').value.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n)),
      images: document.getElementById('formImages').value.split(',').map(s => s.trim()).filter(Boolean)
    };

    if (!data.name || !data.code) {
      showToast('Nombre y código son obligatorios', 'error');
      return;
    }

    if (id) {
      AppData.updateProduct(id, data);
      showToast('Producto actualizado correctamente');
    } else {
      AppData.addProduct(data);
      showToast('Producto creado correctamente');
    }

    closeProductForm();
    renderProductTable();
  }

  function closeProductForm() {
    document.getElementById('productFormOverlay').style.display = 'none';
  }

  function editProduct(id) {
    const product = AppData.getProduct(id);
    if (product) showProductForm(product);
  }

  function deleteProduct(id) {
    if (!confirm('¿Está seguro de eliminar este producto?')) return;
    AppData.deleteProduct(id);
    renderProductTable();
    showToast('Producto eliminado');
  }

  function duplicateProduct(id) {
    AppData.duplicateProduct(id);
    renderProductTable();
    showToast('Producto duplicado');
  }

  function renderSeasons() {
    const list = document.getElementById('seasonsList');
    if (!list) return;
    const seasons = AppData.getSeasons();
    list.innerHTML = seasons.map((s, i) => `
      <div class="sortable-item" data-id="${s.id}">
        <span class="drag-handle">⠿</span>
        <span class="name"><span style="font-size:1.3rem">${s.icon}</span> ${s.name}</span>
        <div class="table-actions">
          <button class="btn btn-primary btn-sm" onclick="AdminApp.editSeason('${s.id}')">✎</button>
          <button class="btn btn-danger btn-sm" onclick="AdminApp.deleteSeason('${s.id}')">✕</button>
        </div>
      </div>
    `).join('');
  }

  function showSeasonForm(season = null) {
    const overlay = document.getElementById('seasonFormOverlay');
    if (season) {
      document.getElementById('seasonFormId').value = season.id;
      document.getElementById('seasonFormName').value = season.name;
      document.getElementById('seasonFormIcon').value = season.icon;
      document.getElementById('seasonFormOrder').value = season.order;
      document.getElementById('seasonFormTitle').textContent = 'Editar Temporada';
    } else {
      document.getElementById('seasonForm').reset();
      document.getElementById('seasonFormId').value = '';
      document.getElementById('seasonFormOrder').value = AppData.getSeasons().length;
      document.getElementById('seasonFormTitle').textContent = 'Nueva Temporada';
    }
    overlay.style.display = 'flex';
  }

  function saveSeasonForm() {
    const id = document.getElementById('seasonFormId').value;
    const name = document.getElementById('seasonFormName').value.trim();
    const icon = document.getElementById('seasonFormIcon').value.trim();
    const order = parseInt(document.getElementById('seasonFormOrder').value) || 0;

    if (!name || !icon) {
      showToast('Nombre e ícono son obligatorios', 'error');
      return;
    }

    let seasons = AppData.getSeasons();
    if (id) {
      const idx = seasons.findIndex(s => s.id === id);
      if (idx !== -1) {
        seasons[idx] = { ...seasons[idx], name, icon, order };
      }
    } else {
      const newId = 'season-' + Date.now();
      seasons.push({ id: newId, name, icon, order });
    }
    AppData.saveSeasons(seasons);
    document.getElementById('seasonFormOverlay').style.display = 'none';
    renderSeasons();
    showToast('Temporada guardada');
  }

  function editSeason(id) {
    const seasons = AppData.getSeasons();
    const season = seasons.find(s => s.id === id);
    if (season) showSeasonForm(season);
  }

  function deleteSeason(id) {
    if (id === 'todo' || id === 'primavera' || id === 'verano' || id === 'otono' || id === 'invierno') {
      showToast('No se puede eliminar una temporada por defecto', 'error');
      return;
    }
    if (!confirm('¿Eliminar esta temporada?')) return;
    let seasons = AppData.getSeasons();
    seasons = seasons.filter(s => s.id !== id);
    AppData.saveSeasons(seasons);
    renderSeasons();
    showToast('Temporada eliminada');
  }

  function loadSettings() {
    const config = AppData.getConfig();
    document.getElementById('setCompanyName').value = config.companyName || '';
    document.getElementById('setSlogan').value = config.slogan || '';
    document.getElementById('setWhatsapp').value = config.whatsapp || '';
    document.getElementById('setPhone').value = config.phone || '';
    document.getElementById('setEmail').value = config.email || '';
    document.getElementById('setAddress').value = config.address || '';
    document.getElementById('setInstagram').value = config.social?.instagram || '';
    document.getElementById('setFacebook').value = config.social?.facebook || '';
    document.getElementById('setHeroTitle').value = config.heroTitle || '';
    document.getElementById('setHeroSubtitle').value = config.heroSubtitle || '';
    document.getElementById('setHeroBadge').value = config.heroBadge || '';
    document.getElementById('setShowPrices').checked = config.showPrices !== false;
    document.getElementById('setPrimaryColor').value = config.siteColors?.primary || '#967d47';
  }

  function saveSettings() {
    const config = {
      companyName: document.getElementById('setCompanyName').value.trim(),
      slogan: document.getElementById('setSlogan').value.trim(),
      whatsapp: document.getElementById('setWhatsapp').value.trim(),
      phone: document.getElementById('setPhone').value.trim(),
      email: document.getElementById('setEmail').value.trim(),
      address: document.getElementById('setAddress').value.trim(),
      social: {
        instagram: document.getElementById('setInstagram').value.trim(),
        facebook: document.getElementById('setFacebook').value.trim(),
        whatsapp: document.getElementById('setWhatsapp').value.trim()
      },
      heroTitle: document.getElementById('setHeroTitle').value.trim(),
      heroSubtitle: document.getElementById('setHeroSubtitle').value.trim(),
      heroBadge: document.getElementById('setHeroBadge').value.trim(),
      showPrices: document.getElementById('setShowPrices').checked,
      siteColors: {
        primary: document.getElementById('setPrimaryColor').value || '#967d47',
        secondary: '#23180f'
      }
    };
    AppData.saveConfig(config);
    showToast('Configuración guardada correctamente');
  }

  function resetAllData() {
    if (!confirm('¿Está seguro? Esto eliminará todos los datos y restablecerá los valores de fábrica.')) return;
    if (!confirm('¿Realmente desea eliminar todos los datos personalizados?')) return;
    AppData.resetAll();
    showToast('Datos restablecidos');
    setTimeout(() => window.location.reload(), 1000);
  }

  function init() {
    checkAuth();

    const page = document.body.dataset.page;
    if (page === 'dashboard') renderDashboard();
    if (page === 'products') {
      renderProductTable();
      document.getElementById('newProductBtn')?.addEventListener('click', () => showProductForm());
    }
    if (page === 'seasons') renderSeasons();
    if (page === 'settings') loadSettings();
  }

  return {
    init, login, logout, checkAuth, showToast,
    renderDashboard, renderProductTable, renderSeasons,
    showProductForm, saveProductForm, closeProductForm,
    editProduct, deleteProduct, duplicateProduct,
    showSeasonForm, saveSeasonForm, editSeason, deleteSeason,
    loadSettings, saveSettings, resetAllData
  };
})();

document.addEventListener('DOMContentLoaded', () => AdminApp.init());
