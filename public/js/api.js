/* ═══════════════════════════════════════════════════════════
   NexaBuild — API Service Layer
   ═══════════════════════════════════════════════════════════ */

const API = {
  BASE: '/api',

  async request(endpoint, params = {}) {
    const url = new URL(endpoint, window.location.origin);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value);
      }
    });

    try {
      const response = await fetch(url.toString());
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  },

  async getProducts(params = {}) {
    return this.request(`${this.BASE}/products`, params);
  },

  async getProduct(id) {
    return this.request(`${this.BASE}/products/${id}`);
  },

  async getFeatured() {
    return this.request(`${this.BASE}/products/featured`);
  },

  async getDeals() {
    return this.request(`${this.BASE}/products/deals`);
  },

  async getCategories() {
    return this.request(`${this.BASE}/categories`);
  },

  async searchProducts(query) {
    return this.request(`${this.BASE}/products/search`, { q: query });
  },

  async getStats() {
    return this.request(`${this.BASE}/stats`);
  }
};
