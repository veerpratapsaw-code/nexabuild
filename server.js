const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Load products data
let products = [];
try {
  const data = fs.readFileSync(path.join(__dirname, 'data', 'products.json'), 'utf8');
  products = JSON.parse(data);
  console.log(`✓ Loaded ${products.length} products`);
} catch (err) {
  console.error('✗ Failed to load products:', err.message);
}

// ─── API Routes ───────────────────────────────────────────────

// GET /api/products — List products with filtering, sorting, pagination
app.get('/api/products', (req, res) => {
  let result = [...products];

  // Category filter
  if (req.query.category) {
    result = result.filter(p => p.category === req.query.category);
  }

  // Brand filter
  if (req.query.brand) {
    const brands = req.query.brand.split(',');
    result = result.filter(p => brands.includes(p.brand));
  }

  // Price range
  if (req.query.minPrice) {
    result = result.filter(p => p.price >= parseFloat(req.query.minPrice));
  }
  if (req.query.maxPrice) {
    result = result.filter(p => p.price <= parseFloat(req.query.maxPrice));
  }

  // In-stock filter
  if (req.query.inStock === 'true') {
    result = result.filter(p => p.inStock);
  }

  // Search
  if (req.query.q) {
    const q = req.query.q.toLowerCase().trim();
    result = result.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  }

  // Sorting
  switch (req.query.sort) {
    case 'price-asc':
      result.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      result.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      result.sort((a, b) => b.rating - a.rating);
      break;
    case 'name-asc':
      result.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'name-desc':
      result.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case 'newest':
      result.sort((a, b) => b.id - a.id);
      break;
    default:
      // Featured items first by default
      result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  }

  // Pagination
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 12));
  const totalItems = result.length;
  const totalPages = Math.ceil(totalItems / limit);
  const startIndex = (page - 1) * limit;
  const paginatedResult = result.slice(startIndex, startIndex + limit);

  // Get available brands for filters
  const allInCategory = req.query.category
    ? products.filter(p => p.category === req.query.category)
    : products;
  const availableBrands = [...new Set(allInCategory.map(p => p.brand))].sort();

  res.json({
    products: paginatedResult,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1
    },
    filters: {
      brands: availableBrands
    }
  });
});

// GET /api/products/featured — Featured products for homepage
app.get('/api/products/featured', (req, res) => {
  const featured = products.filter(p => p.featured);
  res.json(featured.slice(0, 8));
});

// GET /api/products/deals — Products with discounts
app.get('/api/products/deals', (req, res) => {
  const deals = products.filter(p => p.originalPrice && p.originalPrice > p.price);
  deals.sort((a, b) => {
    const discountA = ((a.originalPrice - a.price) / a.originalPrice) * 100;
    const discountB = ((b.originalPrice - b.price) / b.originalPrice) * 100;
    return discountB - discountA;
  });
  res.json(deals.slice(0, 8));
});

// GET /api/categories — List all categories
app.get('/api/categories', (req, res) => {
  const categoryMap = {};
  products.forEach(p => {
    if (!categoryMap[p.category]) {
      categoryMap[p.category] = {
        slug: p.category,
        name: p.categoryName || p.category.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
        count: 0,
        image: `/images/products/${p.category}.png`
      };
    }
    categoryMap[p.category].count++;
  });

  const categories = Object.values(categoryMap);
  categories.sort((a, b) => b.count - a.count);
  res.json(categories);
});

// GET /api/products/search — Search with suggestions
app.get('/api/products/search', (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  if (!q || q.length < 2) {
    return res.json({ suggestions: [], results: [] });
  }

  const matches = products.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.brand.toLowerCase().includes(q)
  );

  const suggestions = matches.slice(0, 5).map(p => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    image: p.image
  }));

  res.json({
    suggestions,
    totalResults: matches.length
  });
});

// GET /api/products/:id — Single product detail
app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  // Get related products (same category, different product)
  const related = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  res.json({ ...product, relatedProducts: related });
});

// GET /api/stats — Store statistics
app.get('/api/stats', (req, res) => {
  const totalProducts = products.length;
  const totalBrands = new Set(products.map(p => p.brand)).size;
  const totalCategories = new Set(products.map(p => p.category)).size;
  const avgRating = (products.reduce((sum, p) => sum + p.rating, 0) / totalProducts).toFixed(1);

  res.json({
    totalProducts,
    totalBrands,
    totalCategories,
    avgRating,
    freeShipping: 'Orders over $99',
    support: '24/7'
  });
});

// SPA fallback — serve index.html for all non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── Start Server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║                                          ║
  ║   🚀 NexaBuild Server Running            ║
  ║   → http://localhost:${PORT}               ║
  ║   → ${products.length} products loaded            ║
  ║                                          ║
  ╚══════════════════════════════════════════╝
  `);
});
