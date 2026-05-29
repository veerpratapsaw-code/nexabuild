/* ═══════════════════════════════════════════════════════════
   NexaBuild — State Management (Cart + Wishlist)
   ═══════════════════════════════════════════════════════════ */

const Store = {
  _listeners: {},
  _cart: [],
  _wishlist: [],

  init() {
    // Load from localStorage
    try {
      const savedCart = localStorage.getItem('nexabuild_cart');
      const savedWishlist = localStorage.getItem('nexabuild_wishlist');
      if (savedCart) this._cart = JSON.parse(savedCart);
      if (savedWishlist) this._wishlist = JSON.parse(savedWishlist);
    } catch (e) {
      console.warn('Failed to load store from localStorage:', e);
    }
  },

  // ─── Event System ───
  on(event, callback) {
    if (!this._listeners[event]) this._listeners[event] = [];
    this._listeners[event].push(callback);
  },

  emit(event, data) {
    if (this._listeners[event]) {
      this._listeners[event].forEach(cb => cb(data));
    }
  },

  _save() {
    try {
      localStorage.setItem('nexabuild_cart', JSON.stringify(this._cart));
      localStorage.setItem('nexabuild_wishlist', JSON.stringify(this._wishlist));
    } catch (e) {
      console.warn('Failed to save store:', e);
    }
  },

  // ─── Cart Methods ───
  getCart() {
    return this._cart;
  },

  getCartCount() {
    return this._cart.reduce((sum, item) => sum + item.quantity, 0);
  },

  getCartSubtotal() {
    return this._cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  },

  getCartTax() {
    return this.getCartSubtotal() * 0.08;
  },

  getCartShipping() {
    const subtotal = this.getCartSubtotal();
    return subtotal >= 99 ? 0 : 9.99;
  },

  getCartTotal() {
    return this.getCartSubtotal() + this.getCartTax() + this.getCartShipping();
  },

  addToCart(product, quantity = 1) {
    const existing = this._cart.find(item => item.id === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this._cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
        quantity
      });
    }
    this._save();
    this.emit('cart:updated', this._cart);
    this.emit('cart:added', product);
  },

  removeFromCart(productId) {
    this._cart = this._cart.filter(item => item.id !== productId);
    this._save();
    this.emit('cart:updated', this._cart);
  },

  updateQuantity(productId, quantity) {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }
    const item = this._cart.find(item => item.id === productId);
    if (item) {
      item.quantity = quantity;
      this._save();
      this.emit('cart:updated', this._cart);
    }
  },

  clearCart() {
    this._cart = [];
    this._save();
    this.emit('cart:updated', this._cart);
  },

  isInCart(productId) {
    return this._cart.some(item => item.id === productId);
  },

  // ─── Wishlist Methods ───
  getWishlist() {
    return this._wishlist;
  },

  getWishlistCount() {
    return this._wishlist.length;
  },

  toggleWishlist(product) {
    const index = this._wishlist.findIndex(item => item.id === product.id);
    if (index >= 0) {
      this._wishlist.splice(index, 1);
      this.emit('wishlist:removed', product);
    } else {
      this._wishlist.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category
      });
      this.emit('wishlist:added', product);
    }
    this._save();
    this.emit('wishlist:updated', this._wishlist);
  },

  isInWishlist(productId) {
    return this._wishlist.some(item => item.id === productId);
  }
};
