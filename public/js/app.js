/* ═══════════════════════════════════════════════════════════
   NexaBuild — Main Application Controller
   SPA Router, Event Handling, Page Rendering
   ═══════════════════════════════════════════════════════════ */

const App = {
  currentPage: null,
  currentFilters: {},
  currentProduct: null,
  modalQty: 1,
  productsCache: {},
  categoriesCache: null,
  statsCache: null,

  // ─── Initialization ───
  async init() {
    Store.init();
    this.bindEvents();
    this.updateCartUI();
    this.updateWishlistUI();

    // Listen to store events
    Store.on('cart:updated', () => this.updateCartUI());
    Store.on('cart:added', (product) => {
      this.showToast('success', 'Added to Cart', `${product.name} has been added.`);
    });
    Store.on('wishlist:updated', () => this.updateWishlistUI());
    Store.on('wishlist:added', (product) => {
      this.showToast('info', 'Added to Wishlist', `${product.name} saved.`);
    });
    Store.on('wishlist:removed', (product) => {
      this.showToast('info', 'Removed from Wishlist', `${product.name} removed.`);
    });

    // Handle initial route
    await this.handleRoute();

    // Handle scroll
    this.handleScroll();
  },

  // ─── Event Binding ───
  bindEvents() {
    // Hash-based routing
    window.addEventListener('hashchange', () => this.handleRoute());

    // Navbar scroll effect
    window.addEventListener('scroll', Utils.throttle(() => this.handleScroll(), 50));

    // Search
    const searchToggle = document.getElementById('search-toggle');
    const searchClose = document.getElementById('search-close');
    const searchInput = document.getElementById('search-input');

    searchToggle?.addEventListener('click', () => this.toggleSearch(true));
    searchClose?.addEventListener('click', () => this.toggleSearch(false));
    searchInput?.addEventListener('input', Utils.debounce((e) => this.handleSearch(e.target.value), 300));
    searchInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.value.trim()) {
        this.navigateTo(`/products?q=${encodeURIComponent(e.target.value.trim())}`);
        this.toggleSearch(false);
      }
      if (e.key === 'Escape') this.toggleSearch(false);
    });

    // Cart sidebar
    document.getElementById('cart-toggle')?.addEventListener('click', () => this.toggleCart(true));
    document.getElementById('cart-close')?.addEventListener('click', () => this.toggleCart(false));
    document.getElementById('cart-overlay')?.addEventListener('click', () => this.toggleCart(false));

    // Checkout
    document.getElementById('btn-checkout')?.addEventListener('click', () => this.handleCheckout());
    document.getElementById('checkout-close-btn')?.addEventListener('click', () => this.closeCheckout());
    document.getElementById('checkout-modal-overlay')?.addEventListener('click', () => this.closeCheckout());

    // Product modal
    document.getElementById('product-modal-overlay')?.addEventListener('click', () => this.closeProductModal());

    // Mobile menu
    document.getElementById('mobile-menu-toggle')?.addEventListener('click', () => this.toggleMobileMenu());

    // Newsletter
    document.getElementById('newsletter-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('newsletter-input');
      if (input?.value) {
        this.showToast('success', 'Subscribed!', `We'll send updates to ${input.value}`);
        input.value = '';
      }
    });

    // Close modals with escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeProductModal();
        this.toggleCart(false);
        this.toggleSearch(false);
        this.closeCheckout();
      }
    });

    // Close mobile menu on link click
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', () => {
        this.toggleMobileMenu(false);
      });
    });
  },

  // ─── Routing ───
  async handleRoute() {
    const hash = window.location.hash.slice(1) || '/';
    const [path, queryString] = hash.split('?');
    const params = new URLSearchParams(queryString || '');

    // Update active nav link
    document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
      const linkPage = link.dataset.page;
      const isActive = (path === '/' && linkPage === 'home') ||
                       (path.startsWith('/products') && linkPage === 'products') ||
                       (path.startsWith('/categories') && linkPage === 'categories') ||
                       (path.startsWith('/deals') && linkPage === 'deals');
      link.classList.toggle('active', isActive);
    });

    // Show loading state
    const app = document.getElementById('app');
    if (this.currentPage !== path) {
      app.innerHTML = Components.LoadingState();
      app.classList.add('page-enter');
    }

    try {
      // Route to page
      switch (true) {
        case path === '/':
          await this.renderHomePage();
          break;
        case path === '/products':
          this.currentFilters = {
            category: params.get('category') || '',
            brand: params.get('brand') || '',
            sort: params.get('sort') || '',
            page: parseInt(params.get('page')) || 1,
            q: params.get('q') || '',
            minPrice: params.get('minPrice') || '',
            maxPrice: params.get('maxPrice') || ''
          };
          await this.renderProductsPage();
          break;
        case path === '/categories':
          await this.renderCategoriesPage();
          break;
        case path === '/deals':
          await this.renderDealsPage();
          break;
        default:
          await this.renderHomePage();
      }
    } catch (error) {
      console.error('Route error:', error);
      app.innerHTML = `
        <div class="products-page">
          <div class="container">
            <div class="empty-state">
              <h3>Something went wrong</h3>
              <p>Please try refreshing the page.</p>
              <button class="btn btn-primary" onclick="location.reload()">Refresh</button>
            </div>
          </div>
        </div>
      `;
    }

    this.currentPage = path;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Re-init scroll reveal after page render
    setTimeout(() => {
      Utils.initScrollReveal();
      app.classList.remove('page-enter');
    }, 50);
  },

  // ─── Page Renderers ───
  async renderHomePage() {
    const [featured, categories, deals, stats] = await Promise.all([
      API.getFeatured(),
      this.getCategories(),
      API.getDeals(),
      this.getStats()
    ]);

    const app = document.getElementById('app');
    app.innerHTML = Components.HomePage(featured, categories, deals, stats);
  },

  async renderProductsPage() {
    const params = { ...this.currentFilters, limit: 12 };
    const data = await API.getProducts(params);

    const app = document.getElementById('app');
    app.innerHTML = Components.ProductsPage(data, this.currentFilters);
  },

  async renderCategoriesPage() {
    const categories = await this.getCategories();
    const app = document.getElementById('app');
    app.innerHTML = Components.CategoriesPage(categories);
  },

  async renderDealsPage() {
    const deals = await API.getDeals();
    const app = document.getElementById('app');
    app.innerHTML = Components.DealsPage(deals);
  },

  // ─── Cache helpers ───
  async getCategories() {
    if (!this.categoriesCache) {
      this.categoriesCache = await API.getCategories();
    }
    return this.categoriesCache;
  },

  async getStats() {
    if (!this.statsCache) {
      this.statsCache = await API.getStats();
    }
    return this.statsCache;
  },

  // ─── Navigation ───
  navigateTo(path) {
    window.location.hash = path;
  },

  // ─── Search ───
  toggleSearch(show) {
    const searchBar = document.getElementById('search-bar');
    const searchInput = document.getElementById('search-input');
    const suggestions = document.getElementById('search-suggestions');

    if (show) {
      searchBar?.classList.add('active');
      searchInput?.focus();
    } else {
      searchBar?.classList.remove('active');
      suggestions?.classList.remove('active');
      if (searchInput) searchInput.value = '';
    }
  },

  async handleSearch(query) {
    const suggestions = document.getElementById('search-suggestions');
    if (!query || query.length < 2) {
      suggestions?.classList.remove('active');
      return;
    }

    try {
      const data = await API.searchProducts(query);
      if (data.suggestions && data.suggestions.length > 0) {
        suggestions.innerHTML = data.suggestions.map(item => `
          <div class="search-suggestion-item" onclick="App.openProductModal(${item.id}); App.toggleSearch(false);">
            <img src="${item.image}" alt="${item.name}">
            <div class="search-suggestion-info">
              <div class="search-suggestion-name">${item.name}</div>
              <div class="search-suggestion-price">${Utils.formatPrice(item.price)}</div>
            </div>
          </div>
        `).join('');

        if (data.totalResults > 5) {
          suggestions.innerHTML += `
            <div class="search-suggestion-item" onclick="App.navigateTo('/products?q=${encodeURIComponent(query)}'); App.toggleSearch(false);" style="justify-content: center; color: var(--accent-cyan); font-weight: 600; font-size: var(--text-sm);">
              View all ${data.totalResults} results →
            </div>
          `;
        }

        suggestions.classList.add('active');
      } else {
        suggestions.innerHTML = `
          <div class="search-suggestion-item" style="justify-content: center; color: var(--text-muted);">
            No results found for "${query}"
          </div>
        `;
        suggestions.classList.add('active');
      }
    } catch (e) {
      console.error('Search error:', e);
    }
  },

  // ─── Filters ───
  setFilter(key, value) {
    this.currentFilters[key] = value;
    this.currentFilters.page = 1; // Reset to page 1
    this._updateUrlFromFilters();
  },

  setPriceFilter() {
    const min = document.getElementById('min-price')?.value;
    const max = document.getElementById('max-price')?.value;
    this.currentFilters.minPrice = min || '';
    this.currentFilters.maxPrice = max || '';
    this.currentFilters.page = 1;
    this._updateUrlFromFilters();
  },

  clearPriceFilter() {
    this.currentFilters.minPrice = '';
    this.currentFilters.maxPrice = '';
    this.currentFilters.page = 1;
    this._updateUrlFromFilters();
  },

  clearFilters() {
    this.currentFilters = { page: 1 };
    this._updateUrlFromFilters();
  },

  handleSort(value) {
    this.currentFilters.sort = value;
    this.currentFilters.page = 1;
    this._updateUrlFromFilters();
  },

  goToPage(page) {
    this.currentFilters.page = page;
    this._updateUrlFromFilters();
  },

  toggleFilters() {
    const sidebar = document.getElementById('filters-sidebar');
    sidebar?.classList.toggle('active');
  },

  _updateUrlFromFilters() {
    const params = new URLSearchParams();
    Object.entries(this.currentFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    const query = params.toString();
    window.location.hash = `/products${query ? '?' + query : ''}`;
  },

  // ─── Cart ───
  toggleCart(show) {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');

    if (show) {
      sidebar?.classList.add('active');
      overlay?.classList.add('active');
      document.body.classList.add('no-scroll');
    } else {
      sidebar?.classList.remove('active');
      overlay?.classList.remove('active');
      document.body.classList.remove('no-scroll');
    }
  },

  updateCartUI() {
    const count = Store.getCartCount();
    const cartCount = document.getElementById('cart-count');
    const cartItems = document.getElementById('cart-items');
    const cartEmpty = document.getElementById('cart-empty');
    const cartSubtotal = document.getElementById('cart-subtotal');
    const cartTax = document.getElementById('cart-tax');
    const cartShipping = document.getElementById('cart-shipping');
    const cartTotal = document.getElementById('cart-total');
    const cartFooter = document.getElementById('cart-footer');

    // Update badge
    if (cartCount) {
      cartCount.textContent = count;
      cartCount.setAttribute('data-count', count);
      cartCount.classList.remove('bump');
      void cartCount.offsetWidth; // Reflow trick
      cartCount.classList.add('bump');
    }

    // Update cart items
    const cart = Store.getCart();
    if (cartItems) {
      if (cart.length === 0) {
        cartItems.innerHTML = `
          <div class="cart-empty">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            <p>Your cart is empty</p>
            <span>Start adding some amazing components!</span>
          </div>
        `;
      } else {
        cartItems.innerHTML = cart.map(item => Components.CartItem(item)).join('');
      }
    }

    // Update totals
    if (cartSubtotal) cartSubtotal.textContent = Utils.formatPrice(Store.getCartSubtotal());
    if (cartTax) cartTax.textContent = Utils.formatPrice(Store.getCartTax());
    if (cartShipping) {
      const shipping = Store.getCartShipping();
      cartShipping.textContent = shipping === 0 ? 'Free' : Utils.formatPrice(shipping);
    }
    if (cartTotal) cartTotal.textContent = Utils.formatPrice(Store.getCartTotal());

    // Show/hide footer
    if (cartFooter) {
      cartFooter.style.display = cart.length > 0 ? 'block' : 'none';
    }
  },

  updateWishlistUI() {
    const count = Store.getWishlistCount();
    const wishlistCount = document.getElementById('wishlist-count');
    if (wishlistCount) {
      wishlistCount.textContent = count;
      wishlistCount.setAttribute('data-count', count);
    }
  },

  async quickAddToCart(productId) {
    try {
      const product = await API.getProduct(productId);
      if (product && product.inStock) {
        Store.addToCart(product);
      }
    } catch (e) {
      this.showToast('error', 'Error', 'Failed to add product to cart.');
    }
  },

  async toggleWishlist(productId) {
    try {
      const product = await API.getProduct(productId);
      if (product) {
        Store.toggleWishlist(product);
        // Update wishlist button visuals
        const btn = document.querySelector(`[data-wishlist-btn="${productId}"]`);
        if (btn) {
          const isNow = Store.isInWishlist(productId);
          btn.classList.toggle('wishlisted', isNow);
          const svg = btn.querySelector('svg');
          if (svg) svg.setAttribute('fill', isNow ? 'currentColor' : 'none');
        }
      }
    } catch (e) {
      console.error('Wishlist error:', e);
    }
  },

  // ─── Product Modal ───
  async openProductModal(productId) {
    try {
      const product = await API.getProduct(productId);
      this.currentProduct = product;
      this.modalQty = 1;

      const modal = document.getElementById('product-modal');
      const overlay = document.getElementById('product-modal-overlay');
      const content = document.getElementById('modal-content');

      if (content) content.innerHTML = Components.ProductModalContent(product);
      modal?.classList.add('active');
      overlay?.classList.add('active');
      document.body.classList.add('no-scroll');
    } catch (e) {
      this.showToast('error', 'Error', 'Failed to load product details.');
    }
  },

  closeProductModal() {
    const modal = document.getElementById('product-modal');
    const overlay = document.getElementById('product-modal-overlay');
    modal?.classList.remove('active');
    overlay?.classList.remove('active');
    document.body.classList.remove('no-scroll');
    this.currentProduct = null;
  },

  updateModalQty(delta) {
    this.modalQty = Math.max(1, this.modalQty + delta);
    const el = document.getElementById('modal-qty-value');
    if (el) el.textContent = this.modalQty;
  },

  addModalToCart() {
    if (this.currentProduct && this.currentProduct.inStock) {
      Store.addToCart(this.currentProduct, this.modalQty);
      this.closeProductModal();
    }
  },

  // ─── Checkout ───
  handleCheckout() {
    const cart = Store.getCart();
    if (cart.length === 0) return;

    const orderId = Utils.generateOrderId();
    document.getElementById('order-number').textContent = orderId;

    const checkoutModal = document.getElementById('checkout-modal');
    const checkoutOverlay = document.getElementById('checkout-modal-overlay');
    checkoutModal?.classList.add('active');
    checkoutOverlay?.classList.add('active');

    this.toggleCart(false);
    Store.clearCart();
  },

  closeCheckout() {
    const checkoutModal = document.getElementById('checkout-modal');
    const checkoutOverlay = document.getElementById('checkout-modal-overlay');
    checkoutModal?.classList.remove('active');
    checkoutOverlay?.classList.remove('active');
    document.body.classList.remove('no-scroll');
  },

  // ─── Mobile Menu ───
  toggleMobileMenu(force) {
    const toggle = document.getElementById('mobile-menu-toggle');
    const nav = document.getElementById('mobile-nav');
    const isActive = force !== undefined ? !force : toggle?.classList.contains('active');

    if (isActive) {
      toggle?.classList.remove('active');
      nav?.classList.remove('active');
    } else {
      toggle?.classList.add('active');
      nav?.classList.add('active');
    }
  },

  // ─── Scroll Handling ───
  handleScroll() {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }
  },

  // ─── Toast Notifications ───
  showToast(type, title, message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toastHTML = Components.Toast(type, title, message);
    container.insertAdjacentHTML('beforeend', toastHTML);

    const toast = container.lastElementChild;

    // Auto-remove after 3 seconds
    setTimeout(() => {
      if (toast && toast.parentElement) {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
      }
    }, 3000);
  }
};

// ─── Boot ───
document.addEventListener('DOMContentLoaded', () => App.init());
