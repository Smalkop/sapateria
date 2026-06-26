const AppData = (() => {
  const STORAGE_KEYS = {
    products: 'sapateria_products',
    seasons: 'sapateria_seasons',
    config: 'sapateria_config',
    orders: 'sapateria_orders',
    theme: 'sapateria_theme'
  };

  const DEFAULT_CONFIG = {
    companyName: 'D&G Calzados',
    slogan: 'Calzados personalizados para revendedores',
    logo: 'imagenes/logo.jpg',
    phone: '+595981000000',
    whatsapp: '595981000000',
    email: 'info@dgcalzados.com',
    address: 'Asunción, Paraguay',
    social: {
      instagram: '#',
      facebook: '#',
      whatsapp: '595981000000'
    },
    siteColors: {
      primary: '#967d47',
      secondary: '#23180f'
    },
    showPrices: true,
    heroTitle: 'Calzados Artesanales',
    heroSubtitle: 'Fabricación propia con calidad premium para revendedores y tiendas',
    heroBadge: 'Fabricante Directo'
  };

  const DEFAULT_SEASONS = [
    { id: 'todo', name: 'Todo el año', icon: '📅', order: 0 },
    { id: 'primavera', name: 'Primavera', icon: '🌸', order: 1 },
    { id: 'verano', name: 'Verano', icon: '☀️', order: 2 },
    { id: 'otono', name: 'Otoño', icon: '🍂', order: 3 },
    { id: 'invierno', name: 'Invierno', icon: '❄️', order: 4 }
  ];

  const DEFAULT_PRODUCTS = [
    {
      id: 'prod-1',
      name: 'Oxford Premium',
      code: 'DG-1001',
      description: 'Zapato clásico Oxford fabricado en cuero genuino. Ideal para eventos formales y uso diario. Plantilla acolchada y suela antideslizante.',
      price: 380000,
      season: 'otono',
      colors: ['#1a1a1a', '#3c2415', '#8b4513'],
      colorNames: ['Negro', 'Marrón Oscuro', 'Cuero Claro'],
      sizes: [36, 37, 38, 39, 40, 41, 42, 43],
      material: 'Cuero Genuino',
      status: 'disponible',
      images: ['imagenes/producto1.jpeg'],
      order: 0,
      featured: true,
      related: ['prod-2']
    },
    {
      id: 'prod-2',
      name: 'Bota Artesanal',
      code: 'DG-1002',
      description: 'Bota artesanal de caña alta con cuero vacuno. Forro interior de algodón, suela de goma resistente ideal para uso rudo.',
      price: 450000,
      season: 'invierno',
      colors: ['#3c2415', '#1a1a1a', '#8b4513'],
      colorNames: ['Marrón', 'Negro', 'Cuero'],
      sizes: [37, 38, 39, 40, 41, 42, 43, 44],
      material: 'Cuero Vacuno',
      status: 'disponible',
      images: ['imagenes/producto2.jpeg'],
      order: 1,
      featured: true,
      related: ['prod-1', 'prod-3']
    },
    {
      id: 'prod-3',
      name: 'Mocasín Ejecutivo',
      code: 'DG-1003',
      description: 'Mocasín ejecutivo de cuero suave con hebilla decorativa. Perfecto para el día a día en oficina, combinando estilo y comodidad.',
      price: 350000,
      season: 'primavera',
      colors: ['#1a1a1a', '#3c2415', '#d4a574'],
      colorNames: ['Negro', 'Marrón', 'Tabaco'],
      sizes: [36, 37, 38, 39, 40, 41, 42],
      material: 'Cuero Suave',
      status: 'disponible',
      images: ['imagenes/producto3.jpeg'],
      order: 2,
      featured: false,
      related: ['prod-1']
    },
    {
      id: 'prod-4',
      name: 'Zapato Deportivo Urbano',
      code: 'DG-1004',
      description: 'Zapato deportivo urbano con diseño moderno y ligero. Suela de goma liviana, plantilla ortopédica y refuerzos laterales.',
      price: 320000,
      season: 'verano',
      colors: ['#ffffff', '#1a1a1a', '#2c3e50'],
      colorNames: ['Blanco', 'Negro', 'Azul Marino'],
      sizes: [36, 37, 38, 39, 40, 41, 42, 43],
      material: 'Lona y Goma',
      status: 'disponible',
      images: ['imagenes/producto4.jpeg'],
      order: 3,
      featured: true,
      related: ['prod-2']
    }
  ];

  function load(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      if (data) return JSON.parse(data);
    } catch (e) { console.warn('Load error:', key, e); }
    return fallback;
  }

  function save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (e) { console.warn('Save error:', key, e); return false; }
  }

  function generateId() {
    return 'prod-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6);
  }

  return {
    getConfig() {
      return load(STORAGE_KEYS.config, { ...DEFAULT_CONFIG });
    },
    saveConfig(data) {
      return save(STORAGE_KEYS.config, data);
    },
    getDefaultConfig() {
      return { ...DEFAULT_CONFIG };
    },

    getSeasons() {
      return load(STORAGE_KEYS.seasons, DEFAULT_SEASONS.map(s => ({ ...s })));
    },
    saveSeasons(data) {
      save(STORAGE_KEYS.seasons, data);
    },
    getDefaultSeasons() {
      return DEFAULT_SEASONS.map(s => ({ ...s }));
    },

    getProducts() {
      return load(STORAGE_KEYS.products, DEFAULT_PRODUCTS.map(p => ({ ...p })));
    },
    saveProducts(data) {
      save(STORAGE_KEYS.products, data);
    },
    getDefaultProducts() {
      return DEFAULT_PRODUCTS.map(p => ({ ...p }));
    },

    getProduct(id) {
      return this.getProducts().find(p => p.id === id) || null;
    },

    addProduct(product) {
      const products = this.getProducts();
      const newProduct = {
        ...product,
        id: generateId(),
        order: products.length
      };
      products.push(newProduct);
      this.saveProducts(products);
      return newProduct;
    },

    updateProduct(id, updates) {
      const products = this.getProducts();
      const idx = products.findIndex(p => p.id === id);
      if (idx === -1) return null;
      products[idx] = { ...products[idx], ...updates };
      this.saveProducts(products);
      return products[idx];
    },

    deleteProduct(id) {
      let products = this.getProducts();
      products = products.filter(p => p.id !== id);
      this.saveProducts(products);
    },

    duplicateProduct(id) {
      const original = this.getProduct(id);
      if (!original) return null;
      const copy = {
        ...original,
        id: generateId(),
        name: original.name + ' (Copia)',
        code: original.code + '-C',
        order: this.getProducts().length
      };
      const products = this.getProducts();
      products.push(copy);
      this.saveProducts(products);
      return copy;
    },

    getProductsBySeason(seasonId) {
      if (!seasonId || seasonId === 'todo') return this.getProducts();
      return this.getProducts().filter(p => p.season === seasonId);
    },

    getFeaturedProducts() {
      return this.getProducts().filter(p => p.featured);
    },

    getProductsByStatus(status) {
      return this.getProducts().filter(p => p.status === status);
    },

    resetAll() {
      save(STORAGE_KEYS.products, DEFAULT_PRODUCTS.map(p => ({ ...p })));
      save(STORAGE_KEYS.seasons, DEFAULT_SEASONS.map(s => ({ ...s })));
      save(STORAGE_KEYS.config, { ...DEFAULT_CONFIG });
    }
  };
})();
