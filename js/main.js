document.addEventListener('DOMContentLoaded', () => {
  AppDarkMode.init();
  AppCatalog.init();
  setupMobileMenu();
  setupWhatsAppFloat();
  setupScrollAnimations();
  setupLazyLoading();
  setupHeroCatalogButton();
  updateFooter();
});

function setupMobileMenu() {
  const btn = document.getElementById('mobileMenuBtn');
  const nav = document.getElementById('headerNav');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      nav.classList.toggle('open');
    });
    document.querySelectorAll('#headerNav a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
      });
    });
  }
}

function setupWhatsAppFloat() {
  const btn = document.getElementById('whatsappFloatBtn');
  if (btn) {
    btn.addEventListener('click', () => {
      AppWhatsApp.openCatalog();
    });
  }
}

function setupScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.animate').forEach(el => observer.observe(el));
}

function setupLazyLoading() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.classList.add('loaded');
        observer.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });

  document.querySelectorAll('.lazy').forEach(img => observer.observe(img));
}

function setupHeroCatalogButton() {
  const btn = document.getElementById('heroCatalogBtn');
  if (btn) {
    btn.addEventListener('click', () => {
      document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
    });
  }
}

function updateFooter() {
  const yearEl = document.getElementById('footerYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}
