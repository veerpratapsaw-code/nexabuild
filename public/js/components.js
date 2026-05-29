/* ═══════════════════════════════════════════════════════════
   NexaBuild — UI Component Factories
   Returns HTML strings for rendering
   ═══════════════════════════════════════════════════════════ */

const Components = {

  // ─── Product Card ───
  ProductCard(product) {
    const discount = Utils.getDiscountPercent(product.originalPrice, product.price);
    const badgeClass = Utils.getBadgeClass(product.badge);
    const isWishlisted = Store.isInWishlist(product.id);

    return `
      <div class="product-card reveal" data-product-id="${product.id}" onclick="App.openProductModal(${product.id})">
        <div class="product-card-image">
          ${product.badge ? `<span class="product-card-badge ${badgeClass}">${product.badge}</span>` : ''}
          ${!product.inStock ? `
            <div class="out-of-stock-overlay">
              <span class="out-of-stock-label">Out of Stock</span>
            </div>
          ` : ''}
          <img src="${product.image}" alt="${product.name}" loading="lazy">
          <div class="product-card-actions">
            <button class="product-card-action-btn ${isWishlisted ? 'wishlisted' : ''}" onclick="event.stopPropagation(); App.toggleWishlist(${product.id})" aria-label="Add to wishlist" data-wishlist-btn="${product.id}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="${isWishlisted ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            </button>
            ${product.inStock ? `
              <button class="product-card-action-btn" onclick="event.stopPropagation(); App.quickAddToCart(${product.id})" aria-label="Add to cart">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              </button>
            ` : ''}
          </div>
        </div>
        <div class="product-card-body">
          <span class="product-card-category">${Utils.getCategoryDisplayName(product.category)}</span>
          <h3 class="product-card-name">${product.name}</h3>
          <div class="product-card-rating">
            <div class="stars">${Utils.generateStars(product.rating)}</div>
            <span class="rating-count">(${Utils.formatNumber(product.reviews)})</span>
          </div>
          <div class="product-card-price">
            <span class="price-current">${Utils.formatPrice(product.price)}</span>
            ${product.originalPrice ? `<span class="price-original">${Utils.formatPrice(product.originalPrice)}</span>` : ''}
            ${discount > 0 ? `<span class="price-discount">-${discount}%</span>` : ''}
          </div>
        </div>
      </div>
    `;
  },

  // ─── Category Card ───
  CategoryCard(category) {
    return `
      <div class="category-card reveal" onclick="App.navigateTo('/products?category=${category.slug}')">
        <div class="category-card-image">
          <img src="${category.image}" alt="${category.name}" loading="lazy">
        </div>
        <h3 class="category-card-name">${category.name}</h3>
        <span class="category-card-count">${category.count} Products</span>
      </div>
    `;
  },

  // ─── Cart Item ───
  CartItem(item) {
    return `
      <div class="cart-item" data-cart-item="${item.id}">
        <div class="cart-item-image">
          <img src="${item.image}" alt="${item.name}">
        </div>
        <div class="cart-item-details">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${Utils.formatPrice(item.price)}</div>
          <div class="cart-item-controls">
            <button class="cart-qty-btn" onclick="Store.updateQuantity(${item.id}, ${item.quantity - 1})">−</button>
            <span class="cart-item-qty">${item.quantity}</span>
            <button class="cart-qty-btn" onclick="Store.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="Store.removeFromCart(${item.id})" aria-label="Remove">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
    `;
  },

  // ─── Toast Notification ───
  Toast(type, title, message) {
    const icons = {
      success: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      error: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>'
    };

    return `
      <div class="toast toast-${type}">
        <div class="toast-icon">${icons[type] || icons.info}</div>
        <div class="toast-body">
          <div class="toast-title">${title}</div>
          ${message ? `<div class="toast-message">${message}</div>` : ''}
        </div>
        <button class="toast-close" onclick="this.closest('.toast').remove()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
    `;
  },

  // ─── Home Page ───
  HomePage(featured, categories, deals, stats) {
    return `
      <!-- Hero -->
      <section class="hero" id="hero">
        <div class="hero-bg">
          <div class="hero-glow-orb"></div>
          <div class="hero-glow-orb"></div>
          <div class="hero-glow-orb"></div>
        </div>
        <div class="container hero-content">
          <div class="hero-badge">
            <span class="hero-badge-dot"></span>
            New Components Dropping Weekly
          </div>
          <h1>Build Your<br><span class="gradient-text">Dream Machine</span></h1>
          <p class="hero-subtitle">Premium PC components from top brands. From cutting-edge GPUs to lightning-fast SSDs — everything you need to build the ultimate setup.</p>
          <div class="hero-actions">
            <a href="#/products" class="btn btn-primary btn-lg" onclick="App.navigateTo('/products')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              Shop Now
            </a>
            <a href="#/categories" class="btn btn-secondary btn-lg" onclick="App.navigateTo('/categories')">
              Browse Categories
            </a>
          </div>
          <div class="hero-stats">
            <div class="hero-stat">
              <div class="hero-stat-value">${stats.totalProducts || 104}+</div>
              <div class="hero-stat-label">Products</div>
            </div>
            <div class="hero-stat">
              <div class="hero-stat-value">${stats.totalBrands || 30}+</div>
              <div class="hero-stat-label">Top Brands</div>
            </div>
            <div class="hero-stat">
              <div class="hero-stat-value">${stats.avgRating || '4.7'}</div>
              <div class="hero-stat-label">Avg Rating</div>
            </div>
            <div class="hero-stat">
              <div class="hero-stat-value">Free</div>
              <div class="hero-stat-label">Shipping $99+</div>
            </div>
          </div>
        </div>
        <div class="hero-visual">
          <div class="hero-glow-orb"></div>
          <div class="hero-glow-orb"></div>
          <div class="hero-glow-orb"></div>
        </div>
      </section>

      <!-- Featured Products -->
      <section class="section featured-section" id="featured-products">
        <div class="container">
          <div class="section-header reveal">
            <span class="section-label">🔥 Hot Right Now</span>
            <h2 class="section-title">Featured <span class="gradient-text">Components</span></h2>
            <p class="section-subtitle">Hand-picked top performers loved by builders worldwide</p>
          </div>
          <div class="featured-scroll stagger-children">
            ${featured.map(p => this.ProductCard(p)).join('')}
          </div>
        </div>
      </section>

      <!-- Categories -->
      <section class="section" id="categories-section">
        <div class="container">
          <div class="section-header reveal">
            <span class="section-label">📦 Shop by Category</span>
            <h2 class="section-title">Browse <span class="gradient-text">Categories</span></h2>
            <p class="section-subtitle">Find exactly what you need for your next build</p>
          </div>
          <div class="categories-grid stagger-children">
            ${categories.map(c => this.CategoryCard(c)).join('')}
          </div>
        </div>
      </section>

      <!-- Deals -->
      ${deals.length > 0 ? `
        <section class="section" id="deals-section">
          <div class="container">
            <div class="deals-banner reveal">
              <h2><span class="gradient-text">🏷️ Hot Deals</span></h2>
              <p>Save big on these limited-time offers</p>
            </div>
            <div class="featured-scroll stagger-children">
              ${deals.map(p => this.ProductCard(p)).join('')}
            </div>
          </div>
        </section>
      ` : ''}

      <!-- Stats -->
      <section class="section">
        <div class="container">
          <div class="stats-bar stagger-children">
            <div class="stat-card">
              <div class="stat-icon">🚀</div>
              <div class="stat-value">${stats.totalProducts || 104}+</div>
              <div class="stat-label">Products Available</div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">🏢</div>
              <div class="stat-value">${stats.totalBrands || 30}+</div>
              <div class="stat-label">Trusted Brands</div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">⭐</div>
              <div class="stat-value">${stats.avgRating || '4.7'}</div>
              <div class="stat-label">Average Rating</div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">🚚</div>
              <div class="stat-value">Free</div>
              <div class="stat-label">Shipping on $99+</div>
            </div>
          </div>
        </div>
      </section>
    `;
  },

  // ─── Products Page ───
  ProductsPage(data, currentFilters = {}) {
    const { products, pagination, filters } = data;

    return `
      <div class="products-page">
        <div class="container">
          <div class="section-header reveal" style="margin-bottom: var(--space-8);">
            <span class="section-label">🛒 Shop</span>
            <h2 class="section-title">
              ${currentFilters.category ? `<span class="gradient-text">${Utils.getCategoryDisplayName(currentFilters.category)}</span>` : 'All <span class="gradient-text">Products</span>'}
            </h2>
          </div>

          <div class="products-toolbar">
            <div class="products-toolbar-left">
              <button class="filter-toggle-btn" onclick="App.toggleFilters()">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/></svg>
                Filters
              </button>
              <span class="products-result-count">
                Showing <strong>${products.length}</strong> of <strong>${pagination.totalItems}</strong> products
              </span>
              ${this._renderActiveFilters(currentFilters)}
            </div>
            <div class="products-toolbar-right">
              <select class="sort-select" id="sort-select" onchange="App.handleSort(this.value)">
                <option value="" ${!currentFilters.sort ? 'selected' : ''}>Sort: Featured</option>
                <option value="price-asc" ${currentFilters.sort === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
                <option value="price-desc" ${currentFilters.sort === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
                <option value="rating" ${currentFilters.sort === 'rating' ? 'selected' : ''}>Highest Rated</option>
                <option value="name-asc" ${currentFilters.sort === 'name-asc' ? 'selected' : ''}>Name: A-Z</option>
                <option value="newest" ${currentFilters.sort === 'newest' ? 'selected' : ''}>Newest First</option>
              </select>
            </div>
          </div>

          <div class="products-layout">
            <!-- Filters Sidebar -->
            <aside class="filters-sidebar" id="filters-sidebar">
              <div class="filter-group">
                <h4 class="filter-group-title">Category</h4>
                <div class="filter-chips" id="category-filters">
                  <button class="filter-chip ${!currentFilters.category ? 'active' : ''}" onclick="App.setFilter('category', '')">All</button>
                  ${this._getCategoryChips(currentFilters.category)}
                </div>
              </div>
              <div class="filter-group">
                <h4 class="filter-group-title">Brand</h4>
                <div class="filter-chips" id="brand-filters">
                  ${(filters?.brands || []).map(brand => `
                    <button class="filter-chip ${currentFilters.brand === brand ? 'active' : ''}" onclick="App.setFilter('brand', '${brand}')">${brand}</button>
                  `).join('')}
                </div>
              </div>
              <div class="filter-group">
                <h4 class="filter-group-title">Price Range</h4>
                <div class="price-range-inputs">
                  <input type="number" class="price-input" id="min-price" placeholder="Min" value="${currentFilters.minPrice || ''}" onchange="App.setPriceFilter()">
                  <span class="price-range-sep">—</span>
                  <input type="number" class="price-input" id="max-price" placeholder="Max" value="${currentFilters.maxPrice || ''}" onchange="App.setPriceFilter()">
                </div>
              </div>
              <button class="filter-clear" onclick="App.clearFilters()">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                Clear All Filters
              </button>
            </aside>

            <!-- Products Grid -->
            <div class="products-grid" id="products-grid">
              ${products.length > 0
                ? products.map(p => this.ProductCard(p)).join('')
                : `<div class="empty-state">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                    <h3>No products found</h3>
                    <p>Try adjusting your filters or search terms</p>
                  </div>`
              }
            </div>
          </div>

          ${pagination.totalPages > 1 ? this._renderPagination(pagination, currentFilters) : ''}
        </div>
      </div>
    `;
  },

  // ─── Categories Page ───
  CategoriesPage(categories) {
    return `
      <div class="categories-page">
        <div class="container">
          <div class="section-header reveal">
            <span class="section-label">📦 Categories</span>
            <h2 class="section-title">Browse All <span class="gradient-text">Categories</span></h2>
            <p class="section-subtitle">Find exactly what you need for your next build</p>
          </div>
          <div class="categories-grid stagger-children">
            ${categories.map(c => this.CategoryCard(c)).join('')}
          </div>
        </div>
      </div>
    `;
  },

  // ─── Deals Page ───
  DealsPage(deals) {
    return `
      <div class="products-page">
        <div class="container">
          <div class="section-header reveal">
            <span class="section-label">🏷️ Deals</span>
            <h2 class="section-title">Today's <span class="gradient-text">Best Deals</span></h2>
            <p class="section-subtitle">Save big on premium components — limited time offers</p>
          </div>
          <div class="deals-banner reveal">
            <h2><span class="gradient-text">Up to 20% Off Select Items</span></h2>
            <p>Free shipping on all orders over $99</p>
          </div>
          <div class="products-grid stagger-children">
            ${deals.map(p => this.ProductCard(p)).join('')}
          </div>
        </div>
      </div>
    `;
  },

  // ─── Product Modal Content ───
  ProductModalContent(product) {
    const discount = Utils.getDiscountPercent(product.originalPrice, product.price);
    const specsRows = Object.entries(product.specs || {}).map(
      ([key, value]) => `<tr><td>${key}</td><td>${value}</td></tr>`
    ).join('');

    return `
      <button class="modal-close" onclick="App.closeProductModal()">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
      </button>
      <div class="modal-product-layout">
        <div class="modal-product-image">
          <img src="${product.image}" alt="${product.name}">
        </div>
        <div class="modal-product-info">
          <span class="modal-product-category">${Utils.getCategoryDisplayName(product.category)}</span>
          <h2 class="modal-product-name">${product.name}</h2>
          <div class="product-card-rating">
            <div class="stars">${Utils.generateStars(product.rating)}</div>
            <span class="rating-count">${product.rating} (${Utils.formatNumber(product.reviews)} reviews)</span>
          </div>
          <div class="modal-product-price-row">
            <span class="price-current" style="font-size: var(--text-3xl);">${Utils.formatPrice(product.price)}</span>
            ${product.originalPrice ? `<span class="price-original" style="font-size: var(--text-lg);">${Utils.formatPrice(product.originalPrice)}</span>` : ''}
            ${discount > 0 ? `<span class="price-discount">-${discount}%</span>` : ''}
          </div>
          <p class="modal-product-description">${product.description || ''}</p>
          <div class="stock-indicator ${product.inStock ? 'stock-in' : 'stock-out'}">
            <span class="stock-dot"></span>
            ${product.inStock ? 'In Stock — Ready to ship' : 'Out of Stock'}
          </div>
          ${specsRows ? `
            <table class="modal-specs-table">
              ${specsRows}
            </table>
          ` : ''}
          ${product.inStock ? `
            <div class="modal-actions">
              <div class="modal-qty">
                <button onclick="App.updateModalQty(-1)">−</button>
                <span id="modal-qty-value">1</span>
                <button onclick="App.updateModalQty(1)">+</button>
              </div>
              <button class="btn btn-primary btn-lg" style="flex:1" onclick="App.addModalToCart()">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                Add to Cart
              </button>
              <button class="btn btn-secondary btn-icon" onclick="App.toggleWishlist(${product.id})" aria-label="Add to wishlist">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="${Store.isInWishlist(product.id) ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
              </button>
            </div>
          ` : `
            <button class="btn btn-secondary btn-lg" disabled style="width:100%; opacity:0.5;">
              Out of Stock
            </button>
          `}
        </div>
      </div>
      ${product.relatedProducts && product.relatedProducts.length > 0 ? `
        <div class="modal-related">
          <h3>Related Products</h3>
          <div class="modal-related-grid">
            ${product.relatedProducts.map(p => `
              <div class="mini-product-card" onclick="App.openProductModal(${p.id})">
                <div class="mini-product-card-image">
                  <img src="${p.image}" alt="${p.name}" loading="lazy">
                </div>
                <div class="mini-product-card-body">
                  <div class="mini-product-card-name">${p.name}</div>
                  <div class="mini-product-card-price">${Utils.formatPrice(p.price)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;
  },

  // ─── Loading State ───
  LoadingState() {
    return `
      <div class="products-page">
        <div class="container">
          <div class="section-header" style="margin-bottom: var(--space-8);">
            <div class="skeleton skeleton-text" style="width: 120px; height: 24px; margin: 0 auto var(--space-4);"></div>
            <div class="skeleton skeleton-title" style="width: 300px; height: 36px; margin: 0 auto;"></div>
          </div>
          <div class="products-grid">
            ${Utils.createSkeletonCards(8)}
          </div>
        </div>
      </div>
    `;
  },

  // ─── Private helpers ───
  _getCategoryChips(activeCategory) {
    const categories = [
      'graphics-cards', 'processors', 'memory', 'motherboards', 'storage',
      'power-supplies', 'cases', 'coolers', 'monitors', 'peripherals'
    ];
    return categories.map(cat => `
      <button class="filter-chip ${activeCategory === cat ? 'active' : ''}" onclick="App.setFilter('category', '${cat}')">${Utils.getCategoryDisplayName(cat)}</button>
    `).join('');
  },

  _renderActiveFilters(filters) {
    const tags = [];
    if (filters.category) {
      tags.push(`<span class="active-filter-tag" onclick="App.setFilter('category', '')">${Utils.getCategoryDisplayName(filters.category)} <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></span>`);
    }
    if (filters.brand) {
      tags.push(`<span class="active-filter-tag" onclick="App.setFilter('brand', '')">${filters.brand} <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></span>`);
    }
    if (filters.minPrice || filters.maxPrice) {
      const label = `$${filters.minPrice || '0'} — $${filters.maxPrice || '∞'}`;
      tags.push(`<span class="active-filter-tag" onclick="App.clearPriceFilter()">${label} <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></span>`);
    }
    if (tags.length === 0) return '';
    return `<div class="active-filters">${tags.join('')}</div>`;
  },

  _renderPagination(pagination, filters) {
    const { page, totalPages } = pagination;
    let buttons = '';

    // Previous button
    buttons += `<button class="pagination-btn" ${page <= 1 ? 'disabled' : ''} onclick="App.goToPage(${page - 1})">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
    </button>`;

    // Page numbers
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }

    if (start > 1) {
      buttons += `<button class="pagination-btn" onclick="App.goToPage(1)">1</button>`;
      if (start > 2) buttons += `<span class="pagination-ellipsis">…</span>`;
    }

    for (let i = start; i <= end; i++) {
      buttons += `<button class="pagination-btn ${i === page ? 'active' : ''}" onclick="App.goToPage(${i})">${i}</button>`;
    }

    if (end < totalPages) {
      if (end < totalPages - 1) buttons += `<span class="pagination-ellipsis">…</span>`;
      buttons += `<button class="pagination-btn" onclick="App.goToPage(${totalPages})">${totalPages}</button>`;
    }

    // Next button
    buttons += `<button class="pagination-btn" ${page >= totalPages ? 'disabled' : ''} onclick="App.goToPage(${page + 1})">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
    </button>`;

    return `<div class="pagination">${buttons}</div>`;
  }
};
