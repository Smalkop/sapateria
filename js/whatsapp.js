const AppWhatsApp = (() => {
  function getWhatsAppNumber() {
    const config = AppData.getConfig();
    return config.whatsapp || '595981000000';
  }

  function buildProductMessage(product, color, size, quantity) {
    const lines = [
      'Hola. 👋',
      '',
      'Estoy interesado en el siguiente modelo.',
      '',
      `*Modelo:* ${product.name}`,
      `*Código:* ${product.code}`,
      color ? `*Color:* ${color}` : '',
      size ? `*Talle:* ${size}` : '',
      quantity ? `*Cantidad:* ${quantity}` : '',
      '',
      'Quisiera recibir más información.',
      '',
      'Quedo atento a su respuesta. ¡Gracias! 🙌'
    ];
    return lines.filter(l => l !== '').join('\n');
  }

  function buildCatalogMessage() {
    const lines = [
      'Hola. 👋',
      '',
      'Quisiera solicitar el catálogo completo de calzados.',
      '',
      'Por favor, envíenme la lista de precios y productos disponibles.',
      '',
      '¡Gracias! 🙌'
    ];
    return lines.join('\n');
  }

  function encodeMessage(text) {
    return encodeURIComponent(text);
  }

  function openWhatsApp(message) {
    const number = getWhatsAppNumber();
    const url = `https://wa.me/${number}?text=${encodeMessage(message)}`;
    window.open(url, '_blank');
  }

  function openWhatsAppProduct(product, color, size, quantity) {
    const msg = buildProductMessage(product, color, size, quantity);
    openWhatsApp(msg);
  }

  function openWhatsAppCatalog() {
    const msg = buildCatalogMessage();
    openWhatsApp(msg);
  }

  return {
    openProduct(product, color, size, quantity) {
      openWhatsAppProduct(product, color, size, quantity);
    },
    openCatalog() {
      openWhatsAppCatalog();
    },
    getNumber() {
      return getWhatsAppNumber();
    }
  };
})();
